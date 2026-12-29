'use client';

import Link from 'next/link';
import Znak from '@/components/Znak';
import { revokeConsent } from '@/lib/cookieConsent';

const KOLUMNY = [
  {
    tytul: 'Działki',
    linki: [
      ['Mapa działek', '/wyszukiwarka'],
      ['Działki na sprzedaż Bełchatów', '/dzialki'],
      ['Działki budowlane', '/dzialki/budowlane'],
      ['Działki z usługami', '/dzialki/uslugowe'],
      ['Ośrodek nad wodą', '/osrodek'],
    ],
  },
  {
    tytul: 'Osada',
    linki: [
      ['O inwestycji', '/#inwestycja'],
      ['Lokalizacja', '/#lokalizacja'],
      ['Galeria', '/#galeria'],
      ['Pytania', '/#pytania'],
      ['Kontakt', '/#kontakt'],
    ],
  },
];

export default function Stopka() {
  return (
    <footer className="bg-zmierzch pb-28 text-white">
      <div className="kontener">
        <div className="grid gap-12 border-t border-white/20 pt-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <Znak className="h-16 w-16" />
              <span className="font-evalinor text-[40px] uppercase leading-none">Osada Słok</span>
            </div>
            <address className="mt-6 not-italic text-white/80">
              Słok Sp. z o.o.
              <br />
              Słok, 97-400 Bełchatów
              <br />
              <a href="tel:+48519770923" className="tabular-nums hover:text-luna">519 770 923</a>
            </address>
          </div>
          {KOLUMNY.map((k) => (
            <nav key={k.tytul} aria-label={k.tytul} className="md:col-span-3">
              <h2 className="font-semibold">{k.tytul}</h2>
              <ul className="mt-3">
                {k.linki.map(([l, h]) => (
                  <li key={h}>
                    <Link href={h} className="block py-1.5 text-white/80 hover:text-luna">{l}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 text-[13px] leading-relaxed text-white/70">
          <p className="max-w-[90ch]">
            Niniejsza strona ma charakter informacyjny, nie stanowi oferty handlowej w rozumieniu Art. 66 § 1 Kodeksu
            Cywilnego. Zamieszczone na stronie materiały graficzne, w tym wizualizacje, mają charakter wyłącznie
            poglądowy, a przedstawione w nich modele budynków oraz zagospodarowanie terenu mogą podlegać zmianom na
            etapie realizacji.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/polityka-prywatnosci" className="hover:text-white hover:underline">Polityka prywatności</Link>
            {/* RODO: zgodę na cookies trzeba dać się wycofać w każdej chwili. */}
            <button
              onClick={() => {
                revokeConsent();
                window.dispatchEvent(new Event('slok:cookies-revoked'));
              }}
              className="hover:text-white hover:underline"
            >
              Ustawienia cookies
            </button>
            <a href="mailto:biuro@ultimareality.pl" className="hover:text-white hover:underline">design: biuro@ultimareality.pl</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
