import Image from 'next/image';

/** Mapa odległości w słojach drzewa (motyw pieńka ze starej strony).
 *  Miasta leżą w prawdziwych kierunkach od Osady, a promień rośnie z drogą
 *  (skala pierwiastkowa, żeby Bełchatów i Lublin zmieściły się razem). */
type Uklad = { w: number; h: number; r: number; pion: number; pismo: number };
// Na telefonie pieniek jest wyższy i ma większe pismo, a dwa najdalsze miasta odpadają, bo podpisy się nakładały.
const SZEROKI: Uklad = { w: 1200, h: 940, r: 560, pion: 0.8, pismo: 21 };
const TELEFON: Uklad = { w: 620, h: 760, r: 296, pion: 1.2, pismo: 23 };

// [nazwa, km drogą, azymut w stopniach, strona podpisu]
const MIASTA: [string, number, number, 'l' | 'p'][] = [
  ['Bełchatów', 11, 1, 'p'],
  ['Góra Kamieńsk', 12, 125, 'p'],
  ['Kleszczów', 18, 210, 'l'],
  ['Łódź', 66, 8, 'p'],
  ['Częstochowa', 67, 197, 'l'],
  ['Kielce', 114, 116, 'p'],
  ['Radom', 143, 83, 'l'],
  ['Katowice', 146, 191, 'p'],
  ['Warszawa', 180, 46, 'p'],
  ['Wrocław', 189, 264, 'p'],
  ['Lublin', 275, 90, 'l'],
];

function sloj(u: Uklad, r: number, k: number) {
  const CX = u.w / 2;
  const CY = u.h / 2;
  const N = 40;
  const pkt: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const w = 1 + 0.02 * Math.sin(3 * a + 0.5) + 0.014 * Math.sin(5 * a + 1.7 + k * 0.03) + 0.008 * Math.sin(9 * a + k * 0.12);
    pkt.push([CX + Math.cos(a) * r * w, CY + Math.sin(a) * r * w * u.pion]);
  }
  // Gładka krzywa: wierzchołki są punktami kontrolnymi, a środki odcinków leżą na linii.
  const f = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const srodek = (i: number) => f((pkt[i % N][0] + pkt[(i + 1) % N][0]) / 2, (pkt[i % N][1] + pkt[(i + 1) % N][1]) / 2);
  return `M${srodek(N - 1)}${pkt.map((p, i) => `Q${f(...p)} ${srodek(i)}`).join('')}Z`;
}

const SLOJE = [22, 46, 66, 92, 113, 142, 170, 192, 224, 250, 284, 309, 342, 372, 398, 432, 462, 497, 528, 562];

const BLISKO = [
  { dist: '25 m', label: 'Zalew Słok', img: '/slok-zalew-z-drona.webp', duze: true },
  { dist: '50 m', label: 'Korty tenisowe', img: '/tenis.webp' },
  { dist: '1 km', label: 'Ścieżki rowerowe', img: '/rowery1.webp' },
  { dist: '11 km', label: 'Centrum Bełchatowa', img: '/belchatow1.webp' },
  { dist: '12 km', label: 'Góra Kamieńsk, narty i rowery', img: '/kamiensk.webp' },
  { dist: '18 km', label: 'Solpark Kleszczów', img: '/aquapark.webp' },
];

function Pieniek({ u, className }: { u: Uklad; className: string }) {
  const cx = u.w / 2;
  const cy = u.h / 2;
  return (
    <svg
      viewBox={`0 0 ${u.w} ${u.h}`}
      className={className}
      role="img"
      aria-label={`Odległości drogowe od Osady Słok: ${MIASTA.map(([n, km]) => `${n} ${km} km`).join(', ')}`}
    >
      <g className="sloje" style={{ transformOrigin: `${cx}px ${cy}px` }} fill="none" stroke="#12302a">
        {SLOJE.map((r, i) => (
          <path key={r} d={sloj(u, (r / 560) * u.r, i)} strokeWidth={i % 3 === 0 ? 2.2 : 1} opacity={0.42 - i * 0.012} />
        ))}
      </g>
      {MIASTA.filter(([n]) => u === SZEROKI || (n !== 'Lublin' && n !== 'Wrocław')).map(([n, km, az, strona]) => {
        const a = (az * Math.PI) / 180;
        const r = u.r * Math.sqrt(km / 300);
        const dx = strona === 'p' ? 14 : -14;
        return (
          <g
            key={n}
            transform={`translate(${(cx + Math.sin(a) * r).toFixed(1)} ${(cy - Math.cos(a) * r * u.pion).toFixed(1)})`}
            textAnchor={strona === 'p' ? 'start' : 'end'}
            fontFamily="var(--font-instrument)"
            stroke="#edf2f0"
            strokeWidth="7"
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            <circle r="6" fill="#12302a" strokeWidth="4" />
            <text x={dx} y="0" fontSize={u.pismo} fontWeight="600" fill="#12302a">{n}</text>
            <text x={dx} y={u.pismo + 2} fontSize={u.pismo - 3} fill="#4a625a">{km} km</text>
          </g>
        );
      })}
      <g transform={`translate(${cx} ${cy})`}>
        <circle r="13" fill="#b4541f" stroke="#edf2f0" strokeWidth="4" />
        <text x="-24" y="10" textAnchor="end" fontFamily="var(--font-evalinor)" fontSize={u.pismo + 9} fill="#b4541f" stroke="#edf2f0" strokeWidth="8" paintOrder="stroke">OSADA SŁOK</text>
      </g>
    </svg>
  );
}

export default function Lokalizacja() {
  return (
    <section id="lokalizacja" className="overflow-x-clip py-20 md:py-32">
      <div className="kontener grid items-end gap-6 md:grid-cols-2">
        <h2 className="naglowek-l">Cisza w środku Polski</h2>
        <div className="md:justify-self-end">
          <p className="max-w-[46ch] text-lg">
            Autostrada A1 i trasa S8 są blisko, a do Łodzi i Częstochowy jest niecałe 70 km. Każdy słój to kolejne
            kilometry od Osady.
          </p>
          <a href="https://maps.app.goo.gl/YiyM6zSnFL8oXnab6" target="_blank" rel="noopener noreferrer" className="link mt-4 inline-block font-medium">
            Wyznacz trasę w Mapach Google
          </a>
        </div>
      </div>

      <div className="mx-auto mt-6 max-w-[1360px] md:mt-0">
        <Pieniek u={SZEROKI} className="hidden w-full md:block" />
        <Pieniek u={TELEFON} className="w-full md:hidden" />
      </div>

      <div className="kontener mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-16 md:grid-cols-4 md:gap-x-6">
        {BLISKO.map((b) => (
          <figure key={b.label} className={b.duze ? 'col-span-2 md:row-span-2 md:flex md:flex-col' : ''}>
            <div className={`relative overflow-hidden rounded-2xl ${b.duze ? 'aspect-[16/10] md:aspect-auto md:flex-1' : 'aspect-[4/3]'}`}>
              <Image src={b.img} alt={`${b.label}, ${b.dist} od działek w Słoku`} fill sizes={b.duze ? '(max-width: 768px) 100vw, 660px' : '(max-width: 768px) 50vw, 320px'} className="object-cover" />
            </div>
            <figcaption className="mt-3 leading-snug">
              <span className="block text-2xl font-semibold tabular-nums tracking-tight">{b.dist}</span>
              <span className="text-igla">{b.label}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
