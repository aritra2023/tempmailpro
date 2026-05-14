import { useState, useEffect, useCallback } from "react";

const API_KEY = import.meta.env.VITE_TESTMAIL_API_KEY as string;
const NAMESPACE = import.meta.env.VITE_TESTMAIL_NAMESPACE as string;

export interface TestmailMessage {
  id: string;
  from: string;
  subject: string;
  text: string;
  html: string;
  timestamp: number;
  tag: string;
}

export interface UseTestmailReturn {
  emails: TestmailMessage[];
  address: string;
  tag: string;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  generateNew: () => void;
  apiConfigured: boolean;
}

function randomTag() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export function useTestmail(): UseTestmailReturn {
  const apiConfigured = Boolean(API_KEY && NAMESPACE);

  const [tag, setTag] = useState<string>(() => {
    return localStorage.getItem("tempshell_tag") || randomTag();
  });
  const [emails, setEmails] = useState<TestmailMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const address = apiConfigured ? `${NAMESPACE}.${tag}@inbox.testmail.app` : "alpha.nebula_92@tmpsh.io";

  useEffect(() => {
    localStorage.setItem("tempshell_tag", tag);
  }, [tag]);

  const fetchEmails = useCallback(async () => {
    if (!apiConfigured) return;
    setLoading(true);
    setError(null);
    try {
      const url = `https://api.testmail.app/api/json?apikey=${API_KEY}&namespace=${NAMESPACE}&tag=${tag}&livequery=true`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();
      if (data.result === "success") {
        setEmails(
          (data.emails || []).sort(
            (a: TestmailMessage, b: TestmailMessage) => b.timestamp - a.timestamp
          )
        );
      } else {
        throw new Error(data.message || "Failed to fetch emails");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [tag, apiConfigured]);

  useEffect(() => {
    fetchEmails();
    const interval = setInterval(fetchEmails, 15000);
    return () => clearInterval(interval);
  }, [fetchEmails]);

  function generateNew() {
    setTag(randomTag());
    setEmails([]);
  }

  return {
    emails,
    address,
    tag,
    loading,
    error,
    refresh: fetchEmails,
    generateNew,
    apiConfigured,
  };
}
