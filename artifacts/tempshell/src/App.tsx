import { useState } from "react";
import Logo from "./Logo";
import { useTestmail } from "./useTestmail";
import type { TestmailMessage } from "./useTestmail";

type Tab = "inbox" | "privacy" | "history" | "settings";

function timeAgo(ts: number) {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function getInitials(from: string) {
  const name = from.replace(/<.*>/, "").trim();
  const parts = name.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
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
          <div>
            <h2 className="text-lg font-semibold">{email.subject || "(No subject)"}</h2>
            <p className="text-sm mt-1" style={{ color: "var(--on-surface-variant)" }}>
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
            className="text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: email.html }}
          />
        ) : (
          <pre className="text-sm whitespace-pre-wrap leading-relaxed">{email.text || "(Empty email)"}</pre>
        )}
      </div>
    </main>
  );
}

function InboxTab() {
  const { emails, address, loading, error, refresh, generateNew, apiConfigured } = useTestmail();
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<TestmailMessage | null>(null);

  const unreadCount = emails.filter((e) => !readIds.has(e.id)).length;

  function copyAddress() {
    navigator.clipboard.writeText(address).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function openEmail(email: TestmailMessage) {
    setReadIds((prev) => new Set([...prev, email.id]));
    setSelectedEmail(email);
  }

  if (selectedEmail) {
    return <EmailDetail email={selectedEmail} onBack={() => setSelectedEmail(null)} />;
  }

  return (
    <main className="pt-24 pb-32 px-4 max-w-[1120px] mx-auto space-y-6 md:space-y-10">
      {/* Hero Card */}
      <section className="w-full">
        <div className="glass-card rounded-lg p-8 md:p-12 shadow-[0_8px_32px_rgba(37,99,235,0.05)] text-center space-y-3">
          <p style={{ color: "var(--on-surface-variant)", letterSpacing: "0.15em" }} className="text-xs font-semibold uppercase tracking-widest">
            Your Temporary Address
          </p>
          <h1 className="text-xl md:text-3xl font-bold break-all" style={{ color: "var(--primary-container)", letterSpacing: "0.03em" }}>
            {address}
          </h1>
          {!apiConfigured && (
            <p className="text-xs px-4 py-2 rounded-lg inline-block" style={{ backgroundColor: "var(--error-container)", color: "var(--on-error-container)" }}>
              API key not configured — showing demo mode
            </p>
          )}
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
              onClick={refresh}
              disabled={loading}
              className="flex items-center gap-2 glass-card px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50"
              style={{ color: "var(--primary)" }}
            >
              <span className={`material-symbols-outlined text-[18px] ${loading ? "animate-spin" : ""}`}>refresh</span>
              {loading ? "Checking..." : "Refresh"}
            </button>
            <button
              onClick={generateNew}
              className="flex items-center gap-2 glass-card px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95"
              style={{ color: "var(--on-surface-variant)" }}
            >
              <span className="material-symbols-outlined text-[18px]">shuffle</span>
              New Address
            </button>
          </div>
          {error && (
            <p className="text-xs mt-2" style={{ color: "var(--error)" }}>Error: {error}</p>
          )}
        </div>
      </section>

      {/* Premium Banner */}
      <section>
        <div
          className="relative overflow-hidden rounded-lg p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6"
          style={{ backgroundColor: "var(--primary-container)" }}
        >
          <div className="relative z-10 space-y-1 text-center md:text-left">
            <h2 className="text-xl font-semibold">Go Pro with Custom Domains</h2>
            <p className="text-sm opacity-90">Keep your addresses forever and use your own domain name.</p>
          </div>
          <button className="relative z-10 bg-white px-8 py-2.5 rounded-full text-sm font-semibold hover:bg-blue-50 active:scale-95 transition-all duration-200" style={{ color: "var(--primary-container)" }}>
            Upgrade Now
          </button>
          <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl" style={{ backgroundColor: "rgba(126,212,253,0.2)" }} />
          <div className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full blur-2xl bg-white/10" />
        </div>
      </section>

      {/* Inbox */}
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

        {loading && emails.length === 0 && (
          <div className="glass-card rounded-lg p-10 text-center space-y-3">
            <span className="material-symbols-outlined text-4xl animate-spin" style={{ color: "var(--outline)" }}>progress_activity</span>
            <p className="text-sm" style={{ color: "var(--on-surface-variant)" }}>Checking inbox...</p>
          </div>
        )}

        {!loading && emails.length === 0 && (
          <div className="glass-card rounded-lg p-10 text-center space-y-3">
            <span className="material-symbols-outlined text-5xl" style={{ color: "var(--outline)" }}>mark_email_unread</span>
            <p className="font-semibold">No emails yet</p>
            <p className="text-sm" style={{ color: "var(--on-surface-variant)" }}>
              Send an email to <span className="font-mono font-medium break-all">{address}</span> and it will appear here.
            </p>
          </div>
        )}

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
                      {email.from.replace(/<.*>/, "").trim() || email.from}
                    </span>
                    <span className="text-xs flex-shrink-0 ml-2" style={{ color: "var(--on-surface-variant)" }}>{timeAgo(email.timestamp)}</span>
                  </div>
                  <p className="text-sm font-semibold truncate" style={{ color: isUnread ? "var(--primary)" : "var(--on-surface)" }}>
                    {email.subject || "(No subject)"}
                  </p>
                  <p className="text-xs truncate" style={{ color: "var(--on-surface-variant)" }}>{email.text?.slice(0, 100)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: "security", title: "Secure Layer", desc: "End-to-end encrypted temporary storage for all incoming mail." },
          { icon: "speed", title: "Real-time Sync", desc: "Inbox auto-refreshes every 15 seconds via testmail.app." },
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

function PrivacyTab() {
  return (
    <main className="pt-24 pb-32 px-4 max-w-[1120px] mx-auto space-y-6">
      <h2 className="text-2xl font-semibold">Privacy</h2>
      <div className="glass-card rounded-lg p-6 space-y-4">
        {[
          { icon: "shield", label: "No logs stored", desc: "We never log your email activity or store metadata." },
          { icon: "vpn_lock", label: "Anonymous by default", desc: "No registration required. No personal data collected." },
          { icon: "lock", label: "Encrypted transit", desc: "All communication is TLS-encrypted end-to-end." },
          { icon: "delete_sweep", label: "Auto-delete", desc: "All emails are permanently deleted after session expires." },
        ].map((item) => (
          <div key={item.label} className="flex items-start gap-4 py-3 border-b last:border-0" style={{ borderColor: "var(--outline-variant)" }}>
            <span className="material-symbols-outlined mt-0.5" style={{ color: "var(--primary)" }}>{item.icon}</span>
            <div>
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="text-xs mt-1" style={{ color: "var(--on-surface-variant)" }}>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

function HistoryTab() {
  return (
    <main className="pt-24 pb-32 px-4 max-w-[1120px] mx-auto space-y-6">
      <h2 className="text-2xl font-semibold">History</h2>
      <div className="glass-card rounded-lg p-8 text-center space-y-3">
        <span className="material-symbols-outlined text-5xl" style={{ color: "var(--outline)" }}>history</span>
        <p className="font-semibold">No past sessions</p>
        <p className="text-sm" style={{ color: "var(--on-surface-variant)" }}>Previous temporary addresses will appear here. Upgrade to Pro to save your history.</p>
        <button className="mt-2 px-6 py-2 rounded-full text-sm font-semibold text-white premium-glow" style={{ backgroundColor: "var(--primary-container)" }}>
          Upgrade to Pro
        </button>
      </div>
    </main>
  );
}

function SettingsTab() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [notifications, setNotifications] = useState(false);

  return (
    <main className="pt-24 pb-32 px-4 max-w-[1120px] mx-auto space-y-6">
      <h2 className="text-2xl font-semibold">Settings</h2>
      <div className="glass-card rounded-lg p-6 space-y-4">
        {[
          { label: "Auto-refresh inbox", desc: "Automatically check for new emails every 15 seconds.", value: autoRefresh, toggle: setAutoRefresh },
          { label: "Push notifications", desc: "Get notified when a new email arrives.", value: notifications, toggle: setNotifications },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: "var(--outline-variant)" }}>
            <div>
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--on-surface-variant)" }}>{item.desc}</p>
            </div>
            <button
              onClick={() => item.toggle(!item.value)}
              className="relative w-12 h-6 rounded-full transition-colors duration-200"
              style={{ backgroundColor: item.value ? "var(--primary-container)" : "var(--outline-variant)" }}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${item.value ? "translate-x-7" : "translate-x-1"}`} />
            </button>
          </div>
        ))}
        <div className="pt-4">
          <button className="text-sm font-semibold" style={{ color: "var(--error)" }}>Delete all data</button>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("inbox");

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
        <div className="flex items-center gap-2.5">
          <Logo size={32} />
          <span className="text-lg font-bold tracking-tight" style={{ color: "var(--primary)" }}>TempShell</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="material-symbols-outlined p-2 rounded-full hover:bg-blue-50 transition-colors active:scale-95 duration-200" style={{ color: "var(--on-surface-variant)" }}>
            visibility_off
          </button>
          <button className="material-symbols-outlined p-2 rounded-full hover:bg-blue-50 transition-colors active:scale-95 duration-200" style={{ color: "var(--primary)" }}>
            account_circle
          </button>
        </div>
      </header>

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
    </div>
  );
}
