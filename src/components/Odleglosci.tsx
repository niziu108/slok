'use client';

import { useState } from 'react';
import Image from 'next/image';

const PUNKTY = [
  { dist: '25 m', label: 'Zalew Słok', img: '/zalew.webp' },
  { dist: '50 m', label: 'Korty tenisowe', img: '/tenis.webp' },
  { dist: '1 km', label: 'Ścieżki rowerowe', img: '/rowery1.webp' },
  { dist: '11 km', label: 'Centrum Bełchatowa', img: '/belchatow1.webp' },
  { dist: '12 km', label: 'Góra Kamieńsk', img: '/kamiensk.webp' },
  { dist: '18 km', label: 'Solpark Kleszczów', img: '/aquapark.webp' },
];

/** Oś odległości: najedź na punkt, a linia dojedzie do niego i pokaże zdjęcie. */
export default function Odleglosci() {
  const [aktywny, setAktywny] = useState(0);
  const N = PUNKTY.length;
  const srodek = (i: number) => ((i + 0.5) / N) * 100;

  return (
    <div className="kontener mt-16 md:mt-24">
      <h3 className="naglowek-m md:text-center">Odległość od Osady Słok</h3>

      {/* Komputer */}
      <div className="mt-12 hidden md:block">
        <div className="grid grid-cols-6">
          {PUNKTY.map((p, i) => (
            <button
              key={p.label}
              onMouseEnter={() => setAktywny(i)}
              onFocus={() => setAktywny(i)}
              onClick={() => setAktywny(i)}
              aria-pressed={i === aktywny}
              className={`px-1 pb-5 text-center transition-opacity duration-300 ${i === aktywny ? '' : 'opacity-70 hover:opacity-100'}`}
            >
              <span className={`block text-3xl font-semibold tabular-nums tracking-tight transition-colors lg:text-4xl ${i === aktywny ? 'text-kora' : ''}`}>{p.dist}</span>
              <span className="mt-1.5 block text-[15px]">{p.label}</span>
            </button>
          ))}
        </div>
        <div className="relative h-1.5 rounded-full bg-sosna/15">
          <div className="absolute inset-y-0 left-0 rounded-full bg-kora transition-[width] duration-700 ease-[cubic-bezier(.22,1,.36,1)]" style={{ width: `${srodek(aktywny)}%` }} />
          {PUNKTY.map((p, i) => (
            <span key={p.label} className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-mgla transition-colors duration-500 ${i <= aktywny ? 'bg-kora' : 'bg-igla'}`} style={{ left: `${srodek(i)}%` }} />
          ))}
        </div>
        <div className="relative mt-8 h-[min(30vw,400px)]">
          {PUNKTY.map((p, i) => (
            <div
              key={p.label}
              aria-hidden={i !== aktywny}
              className={`absolute inset-y-0 w-[46%] overflow-hidden rounded-3xl transition-[opacity,transform] duration-500 ${i === aktywny ? 'opacity-100' : 'translate-y-3 opacity-0'}`}
              style={{ left: `clamp(0%, ${srodek(i) - 23}%, 54%)` }}
            >
              <Image src={p.img} alt={`${p.label}, ${p.dist} od Osady Słok`} fill sizes="640px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>

      {/* Telefon */}
      <div className="bez-paska -mx-[clamp(20px,4vw,56px)] mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain px-[clamp(20px,4vw,56px)] [scroll-padding-inline:clamp(20px,4vw,56px)] md:hidden">
        {PUNKTY.map((p, i) => (
          <figure key={p.label} className="w-[82%] shrink-0 snap-start">
            <figcaption>
              <span className="block text-4xl font-semibold tabular-nums tracking-tight">{p.dist}</span>
              <span className="mt-1 block text-igla">{p.label}</span>
            </figcaption>
            <div className="my-4 h-1.5 rounded-full bg-sosna/15">
              <div className="h-full rounded-full bg-kora" style={{ width: `${((i + 1) / N) * 100}%` }} />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image src={p.img} alt={`${p.label}, ${p.dist} od Osady Słok`} fill sizes="82vw" className="object-cover" />
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}
