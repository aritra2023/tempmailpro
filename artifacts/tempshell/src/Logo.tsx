export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="40" height="40" rx="9" fill="#2563EB" />
      <rect x="8" y="12" width="24" height="17" rx="3" fill="white" fillOpacity="0.18" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M8 15.5L19.2 22.3C19.7 22.6 20.3 22.6 20.8 22.3L32 15.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="30" cy="11" r="5" fill="#60A5FA" />
      <path d="M30 8.5V11.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="30" cy="13.5" r="0.9" fill="white" />
    </svg>
  );
}
