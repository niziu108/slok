'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

export type Kadr = { src: string; alt: string; podpis?: string };

/** Małe kafle do przejrzenia jednym rzutem oka, kliknięcie otwiera pełny ekran.
 *  3 zdjęcia: równy rząd. 6 zdjęć: jedno duże i pięć mniejszych. */
export default function Galeria({ tytul, opis, kadry }: { tytul: string; opis?: string; kadry: Kadr[] }) {
  const [nr, setNr] = useState<number | null>(null);
  const okno = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const mozaika = kadry.length > 3;

  useEffect(() => {
    const d = okno.current;
    if (!d) return;
    if (nr !== null && !d.open) d.showModal();
    if (nr === null && d.open) d.close();
  }, [nr]);

  const krok = (k: number) => setNr((n) => (n === null ? n : (n + k + kadry.length) % kadry.length));

  return (
    <section id="galeria" className="bg-swit py-20 md:py-24">
      <div className="kontener">
        <div className="grid items-end gap-4 md:grid-cols-[3fr_2fr]">
          <h2 className="naglowek-l">{tytul}</h2>
          {opis && <p className="max-w-[46ch] text-lg md:justify-self-end">{opis}</p>}
        </div>

        <div className={`mt-10 grid grid-cols-2 gap-3 md:mt-12 md:grid-cols-3 md:gap-4 ${mozaika ? 'md:auto-rows-[clamp(180px,19vw,270px)]' : ''}`}>
          {kadry.map((k, i) => {
            const szeroki = i === 0 || (mozaika && i === kadry.length - 1);
            return (
              <button
                key={k.src}
                onClick={() => setNr(i)}
                aria-label={`Powiększ: ${k.alt}`}
                className={`group relative block cursor-zoom-in overflow-hidden rounded-2xl ${szeroki ? 'col-span-2 aspect-[3/2]' : 'aspect-square'} ${
                  mozaika ? `md:aspect-auto ${i === 0 ? 'md:row-span-2' : 'md:col-span-1'}` : 'md:col-span-1 md:aspect-[4/3]'
                }`}
              >
                <Image src={k.src} alt={k.alt} fill sizes={mozaika && i === 0 ? '(max-width: 768px) 100vw, 850px' : szeroki ? '(max-width: 768px) 100vw, 440px' : '(max-width: 768px) 50vw, 440px'} className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                {k.podpis && (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a1c18]/75 to-transparent px-4 pb-3 pt-10 text-left text-[14px] font-medium leading-snug text-white md:text-[15px]">{k.podpis}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <dialog
        ref={okno}
        onClose={() => setNr(null)}
        aria-label={tytul}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') krok(1);
          if (e.key === 'ArrowLeft') krok(-1);
        }}
        onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={(e) => {
          const s = start.current;
          start.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) krok(dx < 0 ? 1 : -1);
        }}
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none touch-pan-y select-none bg-[#0a1c18] text-white"
      >
        {nr !== null && (
          <>
            <Image key={kadry[nr].src} src={kadry[nr].src} alt={kadry[nr].alt} fill sizes="100vw" quality={85} draggable={false} className="object-contain" />
            <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a1c18]/85 to-transparent px-24 pb-7 pt-14 text-center tabular-nums">
              {kadry[nr].podpis} <span className="text-white/70">{nr + 1}/{kadry.length}</span>
            </p>
            {([-1, 1] as const).map((k) => (
              <button key={k} onClick={() => krok(k)} aria-label={k < 0 ? 'Poprzednie zdjęcie' : 'Następne zdjęcie'} className={`absolute bottom-4 grid h-13 w-13 place-items-center rounded-full bg-white text-sosna shadow-lg hover:bg-luna md:bottom-auto md:top-1/2 md:-translate-y-1/2 ${k < 0 ? 'left-4 md:left-7' : 'right-4 md:right-7'}`}>
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={k < 0 ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6'} />
                </svg>
              </button>
            ))}
            <button onClick={() => setNr(null)} aria-label="Zamknij zdjęcie" className="absolute right-4 top-4 grid h-13 w-13 place-items-center rounded-full bg-white text-3xl leading-none text-sosna shadow-lg hover:bg-luna md:right-7 md:top-7">×</button>
          </>
        )}
      </dialog>
    </section>
  );
}
