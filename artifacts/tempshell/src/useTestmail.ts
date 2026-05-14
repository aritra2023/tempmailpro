import { useState, useEffect, useCallback, useRef } from "react";

const API_KEY = import.meta.env.VITE_TESTMAIL_API_KEY as string | undefined;
const NAMESPACE = import.meta.env.VITE_TESTMAIL_NAMESPACE as string | undefined;

export interface TestmailMessage {
  id: string;
  from: string;
  subject: string;
  text: string;
  html: string;
  timestamp: number;
  tag: string;
}

export type ErrorKind =
  | "no_api_key"
  | "no_namespace"
  | "unauthorized"
  | "rate_limit"
  | "server_error"
  | "network"
  | "parse"
  | "unknown";

export interface TestmailError {
  kind: ErrorKind;
  message: string;
  retryable: boolean;
}

export interface UseTestmailReturn {
  emails: TestmailMessage[];
  address: string;
  tag: string;
  loading: boolean;
  error: TestmailError | null;
  lastUpdated: Date | null;
  isOnline: boolean;
  refresh: () => void;
  generateNew: () => void;
  clearError: () => void;
  apiConfigured: boolean;
}

function randomTag() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 8 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

function safeLocalStorageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalStorageSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore quota or security errors
  }
}

function classifyError(status?: number, message?: string): TestmailError {
  if (status === 401 || status === 403) {
    return {
      kind: "unauthorized",
      message: "API key invalid or unauthorized. Check your VITE_TESTMAIL_API_KEY.",
      retryable: false,
    };
  }
  if (status === 429) {
    return {
      kind: "rate_limit",
      message: "Too many requests. Please wait a moment before refreshing.",
      retryable: true,
    };
  }
  if (status && status >= 500) {
    return {
      kind: "server_error",
      message: "testmail.app server error. They may be down — try again shortly.",
      retryable: true,
    };
  }
  if (
    message?.toLowerCase().includes("failed to fetch") ||
    message?.toLowerCase().includes("networkerror") ||
    message?.toLowerCase().includes("network request failed")
  ) {
    return {
      kind: "network",
      message: "No internet connection. Check your network and try again.",
      retryable: true,
    };
  }
  return {
    kind: "unknown",
    message: message || "Something went wrong. Please try again.",
    retryable: true,
  };
}

const RETRY_DELAYS = [3000, 6000, 15000]; // ms — give up after 3 attempts for background errors

export function useTestmail(): UseTestmailReturn {
  const missingKey = !API_KEY;
  const missingNs = !NAMESPACE;
  const apiConfigured = !missingKey && !missingNs;

  const [tag, setTag] = useState<string>(
    () => safeLocalStorageGet("tempshell_tag") || randomTag()
  );
  const [emails, setEmails] = useState<TestmailMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<TestmailError | null>(() => {
    if (missingKey)
      return { kind: "no_api_key", message: "VITE_TESTMAIL_API_KEY is not set.", retryable: false };
    if (missingNs)
      return { kind: "no_namespace", message: "VITE_TESTMAIL_NAMESPACE is not set.", retryable: false };
    return null;
  });
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryCountRef = useRef(0);

  // Online / offline detection
  useEffect(() => {
    const setOnline = () => setIsOnline(true);
    const setOffline = () => {
      setIsOnline(false);
      setError({ kind: "network", message: "No internet connection.", retryable: true });
    };
    window.addEventListener("online", setOnline);
    window.addEventListener("offline", setOffline);
    return () => {
      window.removeEventListener("online", setOnline);
      window.removeEventListener("offline", setOffline);
    };
  }, []);

  useEffect(() => {
    safeLocalStorageSet("tempshell_tag", tag);
  }, [tag]);

  const fetchEmails = useCallback(
    async (isManual = false) => {
      if (!apiConfigured) return;
      if (!navigator.onLine) {
        setError({ kind: "network", message: "No internet connection.", retryable: true });
        return;
      }

      if (isManual) {
        retryCountRef.current = 0;
        if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      }

      setLoading(true);
      if (isManual) setError(null);

      try {
        const url = `https://api.testmail.app/api/json?apikey=${API_KEY}&namespace=${NAMESPACE}&tag=${tag}&livequery=true`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

        let res: Response;
        try {
          res = await fetch(url, { signal: controller.signal });
        } catch (fetchErr) {
          clearTimeout(timeoutId);
          if ((fetchErr as Error).name === "AbortError") {
            throw Object.assign(new Error("Request timed out after 10s."), { kind: "network" });
          }
          throw fetchErr;
        }
        clearTimeout(timeoutId);

        if (!res.ok) {
          const classified = classifyError(res.status);
          setError(classified);
          // Only retry for retryable errors, and not too many times
          if (classified.retryable && retryCountRef.current < RETRY_DELAYS.length) {
            const delay = RETRY_DELAYS[retryCountRef.current];
            retryCountRef.current += 1;
            retryTimerRef.current = setTimeout(() => fetchEmails(false), delay);
          }
          return;
        }

        let data: { result: string; emails?: TestmailMessage[]; message?: string };
        try {
          data = await res.json();
        } catch {
          setError({ kind: "parse", message: "Received invalid response from API.", retryable: true });
          return;
        }

        if (data.result === "success") {
          setEmails(
            (data.emails ?? []).sort(
              (a, b) => b.timestamp - a.timestamp
            )
          );
          setError(null);
          setLastUpdated(new Date());
          retryCountRef.current = 0;
        } else {
          const classified = classifyError(undefined, data.message);
          setError(classified);
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(classifyError(undefined, msg));
      } finally {
        setLoading(false);
      }
    },
    [tag, apiConfigured]
  );

  // Initial fetch + 15s polling
  useEffect(() => {
    fetchEmails(true);
    const interval = setInterval(() => fetchEmails(false), 15000);
    return () => {
      clearInterval(interval);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
  }, [fetchEmails]);

  function generateNew() {
    setTag(randomTag());
    setEmails([]);
    setError(null);
    setLastUpdated(null);
    retryCountRef.current = 0;
  }

  return {
    emails,
    address: apiConfigured
      ? `${NAMESPACE}.${tag}@inbox.testmail.app`
      : "configure-api-key@inbox.testmail.app",
    tag,
    loading,
    error,
    lastUpdated,
    isOnline,
    refresh: () => fetchEmails(true),
    generateNew,
    clearError: () => setError(null),
    apiConfigured,
  };
}
