import { useState, useEffect, useRef } from "react";
import Logo from "./Logo";
import { useTestmail } from "./useTestmail";
import type { TestmailMessage, TestmailError } from "./useTestmail";
import { toast, ToastContainer } from "./Toast";
import { ErrorBoundary } from "./ErrorBoundary";

type Tab = "inbox" | "privacy" | "history" | "settings";

function timeAgo(ts: number) {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function getInitials(from: string) {
  const name = from.replace(/<.*>/g, "").trim();
  const parts = name.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "??";
}

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-cyan-100 text-cyan-700",
  "bg-indigo-100 text-indigo-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
];

function avatarColor(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

// ── Error Banner ──────────────────────────────────────────────────────────────
function ErrorBanner({
  error,
  onRetry,
  onDismiss,
}: {
  error: TestmailError;
  onRetry: () => void;
  onDismiss: () => void;
}) {
  const icon =
    error.kind === "network"
      ? "wifi_off"
      : error.kind === "unauthorized"
      ? "key_off"
      : error.kind === "rate_limit"
      ? "hourglass"
      : "error";

  return (
    <div
      className="flex items-start gap-3 px-4 py-3 rounded-lg text-sm"
      style={{ backgroundColor: "var(--error-container)", color: "var(--on-error-container)" }}
    >
      <span className="material-symbols-outlined text-[20px] flex-shrink-0 mt-0.5">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="font-semibold">{friendlyErrorTitle(error.kind)}</p>
        <p className="text-xs mt-0.5 opacity-80">{error.message}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {error.retryable && (
          <button
            onClick={onRetry}
            className="text-xs font-semibold underline"
            style={{ color: "var(--on-error-container)" }}
          >
            Retry
          </button>
        )}
        <button onClick={onDismiss} className="material-symbols-outlined text-[18px] opacity-60 hover:opacity-100">
          close
        </button>
      </div>
    </div>
  );
}

function friendlyErrorTitle(kind: TestmailError["kind"]): string {
  switch (kind) {
    case "no_api_key": return "API Key Missing";
    case "no_namespace": return "Namespace Missing";
    case "unauthorized": return "Invalid API Key";
    case "rate_limit": return "Rate Limited";
    case "server_error": return "Server Error";
    case "network": return "No Connection";
    case "parse": return "Bad Response";
    default: return "Error";
  }
}

// ── Offline Bar ───────────────────────────────────────────────────────────────
function OfflineBar() {
  return (
    <div
      className="fixed top-16 left-0 w-full z-40 flex items-center justify-center gap-2 py-2 text-xs font-semibold text-white"
      style={{ backgroundColor: "#737686" }}
    >
      <span className="material-symbols-outlined text-[16px]">wifi_off</span>
      You are offline — inbox is paused
    </div>
  );
}

// ── Email Detail ──────────────────────────────────────────────────────────────
function EmailDetail({ email, onBack }: { email: TestmailMessage; onBack: () => void }) {
  return (
    <main className="pt-20 pb-32 px-4 max-w-[1120px] mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm font-semibold mb-4 hover:underline"
        style={{ color: "var(--primary)" }}
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Back to Inbox
      </button>
      <div className="glass-card rounded-lg p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold break-words">{email.subject || "(No subject)"}</h2>
            <p className="text-sm mt-1 break-all" style={{ color: "var(--on-surface-variant)" }}>
              From: <span className="font-medium">{email.from}</span>
            </p>
          </div>
          <span className="text-xs flex-shrink-0 mt-1" style={{ color: "var(--on-surface-variant)" }}>
            {timeAgo(email.timestamp)}
          </span>
        </div>
        <hr style={{ borderColor: "var(--outline-variant)" }} />
        {email.html ? (
          <div
            className="text-sm leading-relaxed overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: email.html }}
          />
        ) : (
          <pre className="text-sm whitespace-pre-wrap leading-relaxed break-words">
            {email.text || "(Empty email)"}
          </pre>
        )}
      </div>
    </main>
  );
}

// ── Inbox Tab ─────────────────────────────────────────────────────────────────
function InboxTab() {
  const {
    emails,
    address,
    loading,
    error,
    lastUpdated,
    isOnline,
    refresh,
    generateNew,
    clearError,
    apiConfigured,
  } = useTestmail();

  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const [showAddressFallback, setShowAddressFallback] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<TestmailMessage | null>(null);
  const prevCountRef = useRef(0);

  const unreadCount = emails.filter((e) => !readIds.has(e.id)).length;

  // Notify on new emails (when count increases after first load)
  useEffect(() => {
    if (emails.length > prevCountRef.current && prevCountRef.current !== 0) {
      const diff = emails.length - prevCountRef.current;
      toast(`${diff} new email${diff > 1 ? "s" : ""} arrived!`, "success");
    }
    prevCountRef.current = emails.length;
  }, [emails.length]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      toast("Address copied to clipboard!", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available — show manual select fallback
      setShowAddressFallback(true);
      toast("Couldn't access clipboard — select manually below.", "error");
    }
  }

  function openEmail(email: TestmailMessage) {
    setReadIds((prev) => new Set([...prev, email.id]));
    setSelectedEmail(email);
  }

  function handleRefresh() {
    if (!isOnline) {
      toast("You're offline. Connect to the internet first.", "error");
      return;
    }
    refresh();
  }

  function handleGenerateNew() {
    generateNew();
    toast("New address generated!", "info");
  }

  if (selectedEmail) {
    return <EmailDetail email={selectedEmail} onBack={() => setSelectedEmail(null)} />;
  }

  const showLoading = loading && emails.length === 0 && !error;
  const showEmpty = !loading && emails.length === 0 && !error;
  const showErrorState = !loading && emails.length === 0 && error && !error.retryable;

  return (
    <main className="pt-24 pb-32 px-4 max-w-[1120px] mx-auto space-y-5 md:space-y-8">
      {/* Hero Card */}
      <section className="w-full">
        <div className="glass-card rounded-lg p-8 md:p-12 shadow-[0_8px_32px_rgba(37,99,235,0.05)] text-center space-y-3">
          <p style={{ color: "var(--on-surface-variant)", letterSpacing: "0.15em" }} className="text-xs font-semibold uppercase tracking-widest">
            Your Temporary Address
          </p>
          <h1 className="text-xl md:text-3xl font-bold break-all" style={{ color: "var(--primary-container)", letterSpacing: "0.03em" }}>
            {address}
          </h1>

          {/* Clipboard fallback */}
          {showAddressFallback && (
            <div className="mt-2">
              <input
                readOnly
                value={address}
                onFocus={(e) => e.target.select()}
                className="w-full text-xs font-mono text-center border rounded-lg px-3 py-2 bg-white outline-none"
                style={{ borderColor: "var(--outline-variant)", color: "var(--on-surface)" }}
              />
              <p className="text-xs mt-1" style={{ color: "var(--on-surface-variant)" }}>
                Tap to select, then copy manually
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-wrap justify-center items-center gap-3 pt-4">
            <button
              onClick={copyAddress}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-200 active:scale-95 hover:brightness-110 premium-glow"
              style={{ backgroundColor: "var(--primary-container)" }}
            >
              <span className="material-symbols-outlined text-[18px]">{copied ? "check" : "content_copy"}</span>
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              onClick={handleRefresh}
              disabled={loading || !isOnline}
              className="flex items-center gap-2 glass-card px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ color: "var(--primary)" }}
            >
              <span className={`material-symbols-outlined text-[18px] ${loading ? "animate-spin" : ""}`}>refresh</span>
              {loading ? "Checking..." : "Refresh"}
            </button>
            <button
              onClick={handleGenerateNew}
              className="flex items-center gap-2 glass-card px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95"
              style={{ color: "var(--on-surface-variant)" }}
            >
              <span className="material-symbols-outlined text-[18px]">shuffle</span>
              New
            </button>
          </div>

          {/* Last updated */}
          {lastUpdated && (
            <p className="text-xs mt-1" style={{ color: "var(--on-surface-variant)" }}>
              Last checked: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
      </section>

      {/* Error banner (retryable errors shown inline, not blocking) */}
      {error && (error.retryable || error.kind === "no_api_key" || error.kind === "no_namespace") && (
        <ErrorBanner error={error} onRetry={handleRefresh} onDismiss={clearError} />
      )}

      {/* Premium Banner */}
      <section>
        <div
          className="relative overflow-hidden rounded-lg p-6 text-white flex flex-col md:flex-row items-center justify-between gap-4"
          style={{ backgroundColor: "var(--primary-container)" }}
        >
          <div className="relative z-10 space-y-1 text-center md:text-left">
            <h2 className="text-lg font-semibold">Go Pro with Custom Domains</h2>
            <p className="text-sm opacity-90">Keep your addresses forever and use your own domain.</p>
          </div>
          <button className="relative z-10 bg-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-blue-50 active:scale-95 transition-all duration-200" style={{ color: "var(--primary-container)" }}>
            Upgrade Now
          </button>
          <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl" style={{ backgroundColor: "rgba(126,212,253,0.2)" }} />
          <div className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full blur-2xl bg-white/10" />
        </div>
      </section>

      {/* Inbox section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            Inbox
            {unreadCount > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: "rgba(0,74,198,0.1)", color: "var(--primary)" }}>
                {unreadCount}
              </span>
            )}
          </h3>
          {emails.length > 0 && (
            <button
              onClick={() => setReadIds(new Set(emails.map((e) => e.id)))}
              className="text-sm font-semibold hover:underline"
              style={{ color: "var(--primary)" }}
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* Loading skeleton */}
        {showLoading && (
          <div className="glass-card rounded-lg p-10 text-center space-y-3">
            <span className="material-symbols-outlined text-4xl animate-spin" style={{ color: "var(--outline)" }}>
              progress_activity
            </span>
            <p className="text-sm" style={{ color: "var(--on-surface-variant)" }}>Checking inbox…</p>
          </div>
        )}

        {/* Fatal error (e.g. bad API key) */}
        {showErrorState && (
          <div className="glass-card rounded-lg p-10 text-center space-y-3">
            <span className="material-symbols-outlined text-5xl" style={{ color: "var(--error)" }}>
              {error!.kind === "unauthorized" ? "key_off" : "error"}
            </span>
            <p className="font-semibold">{friendlyErrorTitle(error!.kind)}</p>
            <p className="text-sm" style={{ color: "var(--on-surface-variant)" }}>{error!.message}</p>
          </div>
        )}

        {/* Empty state */}
        {showEmpty && !error && apiConfigured && (
          <div className="glass-card rounded-lg p-10 text-center">
            <p className="font-semibold">No emails yet</p>
          </div>
        )}

        {/* Emails list */}
        {emails.length > 0 && (
          <div className="space-y-3">
            {emails.map((email) => {
              const isUnread = !readIds.has(email.id);
              const initials = getInitials(email.from);
              const color = avatarColor(email.from);
              return (
                <div
                  key={email.id}
                  onClick={() => openEmail(email)}
                  className="glass-card hover:bg-white/90 p-4 rounded-lg transition-all duration-300 cursor-pointer flex items-center gap-4"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && openEmail(email)}
                >
                  <div className="relative flex-shrink-0">
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm border border-blue-100 ${color}`}>
                      {initials}
                    </div>
                    {isUnread && (
                      <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white" style={{ backgroundColor: "var(--primary-container)" }} />
                    )}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-start">
                      <span className="text-sm font-semibold truncate" style={{ color: "var(--on-surface)" }}>
                        {email.from.replace(/<.*>/g, "").trim() || email.from}
                      </span>
                      <span className="text-xs flex-shrink-0 ml-2" style={{ color: "var(--on-surface-variant)" }}>
                        {timeAgo(email.timestamp)}
                      </span>
                    </div>
                    <p
                      className="text-sm font-semibold truncate"
                      style={{ color: isUnread ? "var(--primary)" : "var(--on-surface)" }}
                    >
                      {email.subject || "(No subject)"}
                    </p>
                    <p className="text-xs truncate" style={{ color: "var(--on-surface-variant)" }}>
                      {email.text?.slice(0, 100) || ""}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Feature cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: "security", title: "Secure Layer", desc: "All mail is stored temporarily and never logged." },
          { icon: "speed", title: "Real-time Sync", desc: "Inbox auto-refreshes every 15 seconds." },
          { icon: "auto_delete", title: "Auto Wipe", desc: "Generate a new address anytime for complete privacy." },
        ].map((item) => (
          <div key={item.title} className="glass-card rounded-lg p-6 space-y-2">
            <span className="material-symbols-outlined" style={{ color: "var(--primary)" }}>{item.icon}</span>
            <h4 className="text-sm font-semibold">{item.title}</h4>
            <p className="text-xs" style={{ color: "var(--on-surface-variant)" }}>{item.desc}</p>
          </div>
        ))}
      </section>
    </main>
  );
}

// ── Privacy Tab ───────────────────────────────────────────────────────────────
function PrivacyTab() {
  return (
    <main className="pt-24 pb-32 px-4 max-w-[1120px] mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Privacy Policy</h2>
        <p className="text-sm mt-1" style={{ color: "var(--on-surface-variant)" }}>Last updated: May 2026</p>
      </div>

      <div className="glass-card rounded-lg p-6 space-y-5">
        <div>
          <p className="text-base font-semibold mb-1" style={{ color: "var(--primary)" }}>No Registration Required</p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--on-surface-variant)" }}>
            TempShell does not ask for your name, email, phone number, or any personal information. You can use the service completely anonymously without creating an account.
          </p>
        </div>
        <div className="border-t" style={{ borderColor: "var(--outline-variant)" }} />

        <div>
          <p className="text-base font-semibold mb-1" style={{ color: "var(--primary)" }}>No Activity Logs</p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--on-surface-variant)" }}>
            We do not log, track, or store your email activity, browsing behaviour, or session metadata. Every session is treated as completely fresh with no record of past usage.
          </p>
        </div>
        <div className="border-t" style={{ borderColor: "var(--outline-variant)" }} />

        <div>
          <p className="text-base font-semibold mb-1" style={{ color: "var(--primary)" }}>Encrypted in Transit</p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--on-surface-variant)" }}>
            All data between your browser and our servers is encrypted using TLS (HTTPS). Email content fetched from testmail.app is never cached on our end.
          </p>
        </div>
        <div className="border-t" style={{ borderColor: "var(--outline-variant)" }} />

        <div>
          <p className="text-base font-semibold mb-1" style={{ color: "var(--primary)" }}>Automatic Email Expiry</p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--on-surface-variant)" }}>
            Temporary addresses and their received emails are automatically discarded when your session ends. Nothing is retained beyond your active use of the address.
          </p>
        </div>
        <div className="border-t" style={{ borderColor: "var(--outline-variant)" }} />

        <div>
          <p className="text-base font-semibold mb-1" style={{ color: "var(--primary)" }}>Third-Party Service</p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--on-surface-variant)" }}>
            Email delivery is powered by <span className="font-medium">testmail.app</span>. Emails sent to your temporary address pass through their infrastructure. Please review testmail.app's own privacy policy for details on their data handling.
          </p>
        </div>
      </div>

      <div className="glass-card rounded-lg p-5">
        <p className="text-sm" style={{ color: "var(--on-surface-variant)" }}>
          Questions about privacy? Reach out via the Settings tab. We are committed to keeping TempShell simple, anonymous, and private.
        </p>
      </div>
    </main>
  );
}

// ── History Tab ───────────────────────────────────────────────────────────────
function HistoryTab() {
  return (
    <main className="pt-24 pb-32 px-4 max-w-[1120px] mx-auto space-y-6">
      <h2 className="text-2xl font-semibold">History</h2>
      <div className="glass-card rounded-lg p-8 text-center space-y-3">
        <span className="material-symbols-outlined text-5xl" style={{ color: "var(--outline)" }}>history</span>
        <p className="font-semibold">No past sessions</p>
        <p className="text-sm" style={{ color: "var(--on-surface-variant)" }}>
          Previous temporary addresses will appear here. Upgrade to Pro to save your history.
        </p>
        <button className="mt-2 px-6 py-2 rounded-full text-sm font-semibold text-white premium-glow" style={{ backgroundColor: "var(--primary-container)" }}>
          Upgrade to Pro
        </button>
      </div>
    </main>
  );
}

// ── Settings Tab ──────────────────────────────────────────────────────────────
function SettingsTab() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [notifications, setNotifications] = useState(false);

  function handleDeleteData() {
    try {
      localStorage.clear();
      toast("All local data deleted.", "success");
    } catch {
      toast("Could not clear data — storage may be restricted.", "error");
    }
  }

  function handleToggle(key: string, val: boolean, setter: (v: boolean) => void) {
    setter(val);
    toast(`${key} ${val ? "enabled" : "disabled"}.`, "info");
  }

  return (
    <main className="pt-24 pb-32 px-4 max-w-[1120px] mx-auto space-y-6">
      <h2 className="text-2xl font-semibold">Settings</h2>
      <div className="glass-card rounded-lg p-6 space-y-4">
        {[
          {
            label: "Auto-refresh inbox",
            desc: "Check for new emails every 15 seconds.",
            value: autoRefresh,
            setter: setAutoRefresh,
          },
          {
            label: "Push notifications",
            desc: "Get notified when a new email arrives.",
            value: notifications,
            setter: setNotifications,
          },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: "var(--outline-variant)" }}>
            <div>
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--on-surface-variant)" }}>{item.desc}</p>
            </div>
            <button
              onClick={() => handleToggle(item.label, !item.value, item.setter)}
              className="relative w-12 h-6 rounded-full transition-colors duration-200"
              style={{ backgroundColor: item.value ? "var(--primary-container)" : "var(--outline-variant)" }}
              aria-label={`${item.label} ${item.value ? "on" : "off"}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${item.value ? "translate-x-7" : "translate-x-1"}`} />
            </button>
          </div>
        ))}
        <div className="pt-2">
          <button
            onClick={handleDeleteData}
            className="text-sm font-semibold hover:underline"
            style={{ color: "var(--error)" }}
          >
            Delete all local data
          </button>
          <p className="text-xs mt-1" style={{ color: "var(--on-surface-variant)" }}>
            Clears saved address tag and preferences from this device.
          </p>
        </div>
      </div>
    </main>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>("inbox");
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const tabs: { id: Tab; icon: string; label: string }[] = [
    { id: "inbox", icon: "inbox", label: "Inbox" },
    { id: "privacy", icon: "shield", label: "Privacy" },
    { id: "history", icon: "history", label: "History" },
    { id: "settings", icon: "settings", label: "Settings" },
  ];

  return (
    <div className="mesh-gradient min-h-screen" style={{ color: "var(--on-surface)" }}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      {/* Header */}
      <header
        className="fixed top-0 w-full z-50 flex items-center justify-between px-4 md:px-12 h-16"
        style={{ background: "rgba(255,255,255,0.7)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(37,99,235,0.1)" }}
      >
        <span className="text-2xl font-bold tracking-tight">
          <span style={{ color: "#1e3a8a" }}>temp</span><span style={{ color: "#2563eb" }}>shell</span>
        </span>
        <div className="flex items-center gap-2">
          {!isOnline && (
            <span className="material-symbols-outlined text-[20px]" style={{ color: "var(--outline)" }} title="Offline">
              wifi_off
            </span>
          )}
          <button className="material-symbols-outlined p-2 rounded-full hover:bg-blue-50 transition-colors active:scale-95 duration-200" style={{ color: "var(--on-surface-variant)" }}>
            visibility_off
          </button>
          <button className="material-symbols-outlined p-2 rounded-full hover:bg-blue-50 transition-colors active:scale-95 duration-200" style={{ color: "var(--primary)" }}>
            account_circle
          </button>
        </div>
      </header>

      {!isOnline && <OfflineBar />}

      {activeTab === "inbox" && <InboxTab />}
      {activeTab === "privacy" && <PrivacyTab />}
      {activeTab === "history" && <HistoryTab />}
      {activeTab === "settings" && <SettingsTab />}

      {/* Bottom Nav */}
      <nav
        className="fixed bottom-0 left-0 w-full h-20 z-50 flex justify-around items-center px-4 pb-1"
        style={{ background: "rgba(255,255,255,0.85)", backdropFilter: "blur(24px)", borderTop: "1px solid rgba(37,99,235,0.05)", boxShadow: "0 -10px 40px rgba(37,99,235,0.08)" }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex flex-col items-center justify-center gap-0.5 px-4 py-1 rounded-full transition-all duration-300 active:scale-90"
            style={{
              color: activeTab === tab.id ? "var(--primary)" : "rgba(67,70,85,0.6)",
              backgroundColor: activeTab === tab.id ? "rgba(126,212,253,0.3)" : "transparent",
            }}
          >
            <span
              className="material-symbols-outlined text-2xl"
              style={{ fontVariationSettings: activeTab === tab.id ? "'FILL' 1" : "'FILL' 0" }}
            >
              {tab.icon}
            </span>
            <span className="text-xs font-semibold">{tab.label}</span>
          </button>
        ))}
      </nav>

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
