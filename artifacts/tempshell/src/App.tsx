import { useState, useEffect } from "react";

const emails = [
  {
    id: 1,
    name: "Sarah from ProductDesign",
    avatar: null,
    initials: "SP",
    avatarColor: "bg-blue-100 text-blue-700",
    subject: "Welcome to the future of privacy",
    preview: "Hey there! We're excited to have you on board with our new temporary...",
    time: "2m ago",
    unread: true,
  },
  {
    id: 2,
    name: "Lucid Dreams Co.",
    avatar: null,
    initials: "LD",
    avatarColor: "bg-cyan-100 text-cyan-700",
    subject: "Your subscription confirmation",
    preview: "Thank you for choosing Lucid Dreams for your creative journey. Please verify...",
    time: "15m ago",
    unread: false,
  },
  {
    id: 3,
    name: "David Wilson",
    avatar: null,
    initials: "DW",
    avatarColor: "bg-indigo-100 text-indigo-700",
    subject: "Access to shared files",
    preview: "David has shared 'Project_Alpha_Final.pdf' with you via secure cloud...",
    time: "1h ago",
    unread: false,
  },
];

type Tab = "inbox" | "privacy" | "history" | "settings";

function useCountdown(totalSeconds: number) {
  const [seconds, setSeconds] = useState(totalSeconds);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, []);
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function InboxTab() {
  const [unreadIds, setUnreadIds] = useState(new Set(emails.filter((e) => e.unread).map((e) => e.id)));
  const [copied, setCopied] = useState(false);
  const address = "alpha.nebula_92@tmpsh.io";
  const countdown = useCountdown(44 * 60 + 12);
  const progress = ((44 * 60 + 12 - (parseInt(countdown.split(":")[0]) * 60 + parseInt(countdown.split(":")[1]))) / (60 * 60)) * 100;

  function copyAddress() {
    navigator.clipboard.writeText(address).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function markAllRead() {
    setUnreadIds(new Set());
  }

  return (
    <main className="pt-24 pb-32 px-4 max-w-[1120px] mx-auto space-y-6 md:space-y-12">
      {/* Hero Card */}
      <section className="w-full">
        <div className="glass-card rounded-lg p-8 md:p-12 shadow-[0_8px_32px_rgba(37,99,235,0.05)] text-center space-y-3">
          <p style={{ color: "var(--on-surface-variant)", letterSpacing: "0.15em" }} className="text-xs font-semibold uppercase tracking-widest">
            Your Temporary Address
          </p>
          <h1 className="text-2xl md:text-4xl font-bold break-all" style={{ color: "var(--primary-container)", letterSpacing: "0.05em" }}>
            {address}
          </h1>
          <div className="flex flex-wrap justify-center items-center gap-4 pt-4">
            <button
              onClick={copyAddress}
              className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white transition-all duration-200 active:scale-95 hover:brightness-110 premium-glow"
              style={{ backgroundColor: "var(--primary-container)" }}
            >
              <span className="material-symbols-outlined text-[20px]">{copied ? "check" : "content_copy"}</span>
              {copied ? "Copied!" : "Copy Address"}
            </button>
            <button
              className="flex items-center gap-2 glass-card px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95"
              style={{ color: "var(--primary)" }}
            >
              <span className="material-symbols-outlined text-[20px]">refresh</span>
              Refresh
            </button>
            <button
              className="flex items-center gap-2 glass-card px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 active:scale-95"
              style={{ color: "var(--on-surface-variant)" }}
            >
              <span className="material-symbols-outlined text-[20px]">edit</span>
              Edit
            </button>
          </div>
          <div className="pt-6 flex justify-center items-center gap-2">
            <div className="h-2 w-32 rounded-full overflow-hidden" style={{ backgroundColor: "var(--surface-variant)" }}>
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${75 - progress}%`, backgroundColor: "var(--primary-container)" }}
              />
            </div>
            <span className="text-xs font-medium" style={{ color: "var(--on-surface-variant)" }}>
              Expires in {countdown}
            </span>
          </div>
        </div>
      </section>

      {/* Premium Banner */}
      <section>
        <div
          className="relative overflow-hidden rounded-lg p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6"
          style={{ backgroundColor: "var(--primary-container)" }}
        >
          <div className="relative z-10 space-y-2 text-center md:text-left">
            <h2 className="text-2xl font-semibold">Go Pro with Custom Domains</h2>
            <p className="text-base opacity-90">Keep your addresses forever and use your own domain name.</p>
          </div>
          <button className="relative z-10 bg-white px-8 py-3 rounded-full text-sm font-semibold hover:bg-blue-50 active:scale-95 transition-all duration-200" style={{ color: "var(--primary-container)" }}>
            Upgrade Now
          </button>
          <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl" style={{ backgroundColor: "rgba(126, 212, 253, 0.2)" }} />
          <div className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full blur-2xl bg-white/10" />
        </div>
      </section>

      {/* Inbox */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-semibold flex items-center gap-2">
            Inbox
            <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: "rgba(0,74,198,0.1)", color: "var(--primary)" }}>
              {unreadIds.size}
            </span>
          </h3>
          <button
            onClick={markAllRead}
            className="text-sm font-semibold hover:underline transition-all"
            style={{ color: "var(--primary)" }}
          >
            Mark all as read
          </button>
        </div>

        <div className="space-y-3">
          {emails.map((email) => (
            <div
              key={email.id}
              onClick={() => setUnreadIds((prev) => { const n = new Set(prev); n.delete(email.id); return n; })}
              className="glass-card hover:bg-white/90 p-4 rounded-lg transition-all duration-300 cursor-pointer flex items-center gap-4"
            >
              <div className="relative flex-shrink-0">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm border border-blue-100 ${email.avatarColor}`}>
                  {email.initials}
                </div>
                {unreadIds.has(email.id) && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white" style={{ backgroundColor: "var(--primary-container)" }} />
                )}
              </div>
              <div className="flex-grow min-w-0">
                <div className="flex justify-between items-start">
                  <span className="text-sm font-semibold truncate" style={{ color: "var(--on-surface)" }}>{email.name}</span>
                  <span className="text-xs flex-shrink-0 ml-2" style={{ color: "var(--on-surface-variant)" }}>{email.time}</span>
                </div>
                <p className={`text-sm font-semibold truncate ${unreadIds.has(email.id) ? "" : ""}`} style={{ color: unreadIds.has(email.id) ? "var(--primary)" : "var(--on-surface)" }}>
                  {email.subject}
                </p>
                <p className="text-xs truncate" style={{ color: "var(--on-surface-variant)" }}>{email.preview}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: "security", title: "Secure Layer", desc: "End-to-end encrypted temporary storage for all incoming mail." },
          { icon: "speed", title: "Real-time Sync", desc: "Instant notifications as soon as an email hits your temporary inbox." },
          { icon: "auto_delete", title: "Auto Wipe", desc: "Complete data deletion upon session expiry for ultimate privacy." },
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
          { label: "Auto-refresh inbox", desc: "Automatically check for new emails every 30 seconds.", value: autoRefresh, toggle: setAutoRefresh },
          { label: "Push notifications", desc: "Get notified when a new email arrives.", value: notifications, toggle: setNotifications },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: "var(--outline-variant)" }}>
            <div>
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--on-surface-variant)" }}>{item.desc}</p>
            </div>
            <button
              onClick={() => item.toggle(!item.value)}
              className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${item.value ? "" : ""}`}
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
      {/* Google Fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

      {/* Header */}
      <header
        className="fixed top-0 w-full z-50 flex items-center justify-between px-4 md:px-12 h-16"
        style={{ background: "rgba(255,255,255,0.7)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(37,99,235,0.1)" }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tighter" style={{ color: "var(--primary)" }}>TempShell</span>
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

      {/* Page content */}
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
