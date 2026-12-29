'use client';

import { useState } from 'react';
import Link from 'next/link';

type Punkt = { tytul: string; akapity: string[]; link: { href: string; label: string } };

const PUNKTY: Punkt[] = [
  {
    tytul: 'Działki budowlane',
    akapity: [
      'Na sprzedaż działki budowlane o zróżnicowanych powierzchniach.',
      'To doskonała propozycja zarówno dla inwestorów poszukujących gruntu z potencjałem wzrostu wartości, jak i dla osób planujących budowę własnego domu w spokojnym otoczeniu.',
      'Zakup kilku działek jednocześnie pozwala zrealizować większy projekt, natomiast pojedyncze parcele świetnie sprawdzą się pod zabudowę jednorodzinną.',
    ],
    link: { href: '/dzialki/budowlane', label: 'Zobacz działki budowlane' },
  },
  {
    tytul: 'Działki usługowe',
    akapity: [
      'Na sprzedaż działki usługowe i budowlano-usługowe, największa ma 6432 m².',
      'Teren o dużym potencjale inwestycyjnym. Sprawdzi się zarówno dla drobnych przedsięwzięć komercyjnych (sklep, punkt usługowy, niewielkie biuro), jak i dla większego projektu, np. nowoczesnej, kompaktowej galerii handlowej lub kompleksu usługowego.',
      'Zróżnicowane metraże pozwalają dopasować skalę inwestycji do potrzeb.',
    ],
    link: { href: '/dzialki/uslugowe', label: 'Zobacz działki usługowe' },
  },
  {
    tytul: 'Działka rekreacyjna',
    akapity: [
      'Działka rekreacyjno-usługowa o powierzchni 9796 m², położona w sercu Słoku.',
      'Jej metraż daje szerokie możliwości zagospodarowania: od zabudowy rekreacyjnej, przez obiekty turystyczne, aż po projekt o charakterze inwestycyjnym.',
      'Położenie w sąsiedztwie lasów i terenów zielonych wyróżnia działkę w długiej perspektywie.',
    ],
    link: { href: '/dzialki/2138-123', label: 'Zobacz działkę rekreacyjną' },
  },
  {
    tytul: 'Ośrodek nad wodą',
    akapity: ['Działający ośrodek wypoczynkowy na działce 7748 m²: cztery domy, 47 miejsc noclegowych i kamperowisko, z wyjściem nad zalew.'],
    link: { href: '/osrodek', label: 'Zobacz ośrodek' },
  },
];

export default function DlaInwestora() {
  const [otwarty, setOtwarty] = useState<number | null>(null);
  const pien = "url('/pien.webp') center / contain no-repeat";

  return (
    <section id="dlainwestora" className="bg-dzien py-20 md:py-28">
      <div className="kontener max-w-6xl">
        <span aria-hidden className="block h-24 w-24 bg-kora md:h-28 md:w-28" style={{ WebkitMask: pien, mask: pien }} />
        <h2 className="naglowek-l mt-5">Dla inwestora</h2>

        <div className="mt-10 border-b border-sosna/20 md:mt-14">
          {PUNKTY.map((p, i) => {
            const open = otwarty === i;
            return (
              <div key={p.tytul} className="border-t border-sosna/20">
                <h3>
                  <button
                    onClick={() => setOtwarty(open ? null : i)}
                    aria-expanded={open}
                    aria-controls={`inwestor-${i}`}
                    className="font-evalinor grid w-full grid-cols-[3.2rem_1fr_auto] items-center gap-3 py-6 text-left text-[clamp(1.6rem,4.6vw,3.6rem)] uppercase leading-none transition-colors hover:text-kora md:grid-cols-[16.666%_1fr_auto] md:gap-4 md:py-8"
                  >
                    <span className="text-kora">0{i + 1}.</span>
                    <span>{p.tytul}</span>
                    <svg viewBox="0 0 24 24" className={`h-8 w-8 shrink-0 transition-transform duration-300 md:h-10 md:w-10 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                </h3>
                <div id={`inwestor-${i}`} inert={!open} className={`grid transition-[grid-template-rows,opacity] duration-300 ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <div className="max-w-[78ch] space-y-4 pb-9 text-lg md:ml-[calc(16.666%+1rem)]">
                      {p.akapity.map((a) => (
                        <p key={a}>{a}</p>
                      ))}
                      <Link href={p.link.href} className="link inline-block font-medium">{p.link.label}</Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
