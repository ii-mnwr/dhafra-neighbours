import QRCode from "qrcode";

// A real, scannable QR code drawn as one SVG path. Black on white; never mirrored.
export function Qr({ text, size, label }: { text: string; size: number; label?: string }) {
  if (!text) return <svg width={size} height={size} aria-hidden="true" />;
  const q = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.modules.get(x, y)) d += `M${x} ${y}h1v1h-1z`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" role="img" aria-label={label ?? "QR code"}>
      <path d={d} fill="#111111" />
    </svg>
  );
}
