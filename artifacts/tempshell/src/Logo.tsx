export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <img
      src="/logo2.png"
      alt="TempShell"
      width={size}
      height={size}
      style={{ objectFit: "contain", display: "block" }}
    />
  );
}
