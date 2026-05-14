import { useEffect, useState } from "react";

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

let _setToasts: React.Dispatch<React.SetStateAction<ToastMessage[]>> | null = null;
let _id = 0;

export function toast(message: string, type: ToastType = "info") {
  if (_setToasts) {
    const id = ++_id;
    _setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      _setToasts?.((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }
}

const ICONS: Record<ToastType, string> = {
  success: "check_circle",
  error: "error",
  info: "info",
};

const COLORS: Record<ToastType, { bg: string; text: string; icon: string }> = {
  success: { bg: "#dcfce7", text: "#15803d", icon: "#16a34a" },
  error: { bg: "#fee2e2", text: "#b91c1c", icon: "#dc2626" },
  info: { bg: "#dbeafe", text: "#1d4ed8", icon: "#2563eb" },
};

function ToastItem({ item, onDismiss }: { item: ToastMessage; onDismiss: () => void }) {
  const [visible, setVisible] = useState(false);
  const c = COLORS[item.type];

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium transition-all duration-300 cursor-pointer"
      style={{
        backgroundColor: c.bg,
        color: c.text,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        minWidth: 260,
        maxWidth: 340,
      }}
      onClick={onDismiss}
    >
      <span className="material-symbols-outlined text-[20px] flex-shrink-0" style={{ color: c.icon }}>
        {ICONS[item.type]}
      </span>
      <span className="flex-1">{item.message}</span>
      <span className="material-symbols-outlined text-[16px] opacity-50">close</span>
    </div>
  );
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    _setToasts = setToasts;
    return () => { _setToasts = null; };
  }, []);

  return (
    <div className="fixed bottom-24 left-0 right-0 flex flex-col items-center gap-2 z-[100] pointer-events-none px-4">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem
            item={t}
            onDismiss={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
          />
        </div>
      ))}
    </div>
  );
}
