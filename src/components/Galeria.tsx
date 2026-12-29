'use client';

import { useRef } from 'react';
import Image from 'next/image';

export type Kadr = { src: string; alt: string; podpis?: string };

/** Pasek zdjęć na natywnym przewijaniu: działa palcem, kółkiem, klawiaturą i strzałkami. */
export default function Galeria({ tytul, kadry }: { tytul: string; kadry: Kadr[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const przesun = (k: 1 | -1) => ref.current?.scrollBy({ left: k * ref.current.clientWidth * 0.7, behavior: 'smooth' });

  return (
    <section id="galeria" className="bg-swit py-20 md:py-28">
      <div className="kontener flex items-end justify-between gap-6">
        <h2 className="naglowek-l">{tytul}</h2>
        <div className="hidden gap-2 md:flex">
          {([-1, 1] as const).map((k) => (
            <button key={k} onClick={() => przesun(k)} aria-label={k < 0 ? 'Poprzednie zdjęcia' : 'Następne zdjęcia'} className="grid h-14 w-14 place-items-center rounded-full border-[1.5px] border-sosna transition-colors hover:bg-sosna hover:text-white">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={k < 0 ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6'} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label={tytul}
        className="bez-paska mt-10 flex snap-x snap-proximity gap-4 overflow-x-auto px-[max(clamp(20px,4vw,56px),calc((100vw-1360px)/2+48px))] [scroll-padding-inline:max(clamp(20px,4vw,56px),calc((100vw-1360px)/2+48px))] md:mt-14 md:gap-6"
      >
        {kadry.map((k) => (
          <figure key={k.src} className="shrink-0 snap-start">
            <div className="relative h-[62vw] max-h-[620px] w-[82vw] max-w-[930px] overflow-hidden rounded-2xl md:h-[44vw] md:w-[66vw]">
              <Image src={k.src} alt={k.alt} fill sizes="(max-width: 768px) 82vw, 930px" className="object-cover" />
            </div>
            {k.podpis && <figcaption className="mt-3 text-[15px] text-igla">{k.podpis}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}
