import KSZTALTY from '@/data/mapa-dzialek.json';

/** Wycinek mapy osady z podświetloną jedną działką. */
export default function MiniMapa({ id, numer }: { id: string; numer: string }) {
  const k = KSZTALTY.find((x) => x.id === id);
  if (!k) return null;
  const W = 150;
  const H = 100;
  const x = Math.min(508 - W, Math.max(0, k.c[0] - W / 2));
  const y = Math.min(285.75 - H, Math.max(0, k.c[1] - H * 0.42));
  return (
    <svg viewBox={`${x} ${y} ${W} ${H}`} className="w-full rounded-3xl" role="img" aria-label={`Położenie działki ${numer} na mapie Osady Słok`}>
      <image href="/mapa-osady-2026.webp" width="508" height="285.75" preserveAspectRatio="none" />
      {KSZTALTY.map((s) => (
        <polygon key={s.id} points={s.p} fill="none" stroke="#fff" strokeWidth=".3" opacity=".6" />
      ))}
      <polygon points={k.p} fill="#b4541f" fillOpacity=".82" stroke="#fff" strokeWidth=".9" />
    </svg>
  );
}
