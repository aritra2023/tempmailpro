export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <img
      src="/logo.png"
      alt="TempShell Logo"
      width={size}
      height={size}
      style={{ borderRadius: 8, display: "block" }}
    />
  );
}
