export default function Logo() {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="32" rx="8" fill="#2563EB"/>
        <path d="M6 10.5C6 9.67 6.67 9 7.5 9H24.5C25.33 9 26 9.67 26 10.5V21.5C26 22.33 25.33 23 24.5 23H7.5C6.67 23 6 22.33 6 21.5V10.5Z" fill="white" fillOpacity="0.15"/>
        <path d="M6 11L16 17L26 11" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        <rect x="6" y="9" width="20" height="14" rx="1.5" stroke="white" strokeWidth="1.5"/>
        <circle cx="23" cy="9" r="4" fill="#60A5FA" stroke="#2563EB" strokeWidth="1"/>
        <path d="M23 7.5V9.5M22 8.5H24" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
      <span className="text-[1.15rem] font-extrabold tracking-tight leading-none">
        <span style={{ color: "#1e3a8a" }}>Temp</span><span style={{ color: "#2563eb" }}>Shell</span>
      </span>
    </div>
  );
}
