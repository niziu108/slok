/** Znak Osady (drzewo nad wodą) w kolorze tekstu, w którym stoi. */
export default function Znak({ className = '' }: { className?: string }) {
  const maska = "url('/herologo.webp') center / 122% no-repeat";
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{ WebkitMask: maska, mask: maska }}
    />
  );
}
