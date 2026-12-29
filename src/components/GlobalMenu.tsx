'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { track } from '@/components/Analytics';
import Znak from '@/components/Znak';

const LINKI = [
  { label: 'O inwestycji', href: '/#inwestycja' },
  { label: 'Lokalizacja', href: '/#lokalizacja' },
  { label: 'Dla inwestora', href: '/#dlainwestora' },
  { label: 'Galeria', href: '/#galeria' },
  { label: 'Kontakt', href: '/#kontakt' },
];

function IkonaMapy() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z" />
      <circle cx="12" cy="9.500" r="2.400" />
    </svg>
  );
}

/** `naFilmie`: przezroczyste menu z białym tekstem, dopóki pod spodem jest hero. */
export default function GlobalMenu({ naFilmie = false }: { naFilmie?: boolean }) {
  const [open, setOpen] = useState(false);
  const [zjechane, setZjechane] = useState(false);

  useEffect(() => {
    const f = () => setZjechane(window.scrollY > window.innerHeight * 0.75);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', esc);
    };
  }, [open]);

  const przezroczyste = naFilmie && !zjechane && !open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[60] transition-colors duration-300 ${
          przezroczyste ? 'text-white' : 'bg-mgla text-sosna shadow-[0_1px_0_rgba(18,48,42,.12)]'
        }`}
        style={przezroczyste ? { textShadow: '0 1px 10px rgba(0,0,0,.55)' } : undefined}
      >
        <div className="kontener flex h-[68px] items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          <Link href="/" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Osada Słok, strona główna">
            <Znak className="h-10 w-10 sm:h-11 sm:w-11" />
            <span className="font-evalinor whitespace-nowrap text-[17.5px] uppercase leading-none max-[359px]:hidden min-[380px]:text-[20px] sm:text-[26px]">Osada Słok</span>
          </Link>

          <nav aria-label="Główna nawigacja" className="hidden items-center gap-5 lg:flex xl:gap-7">
            {LINKI.map((l) => (
              <Link key={l.href} href={l.href} className="text-[15px] font-medium underline-offset-8 hover:underline">
                {l.label}
              </Link>
            ))}
            <a
              href="tel:+48519770923"
              onClick={() => track('click_to_call', { numer: '519770923', osoba: 'menu' })}
              className="hidden whitespace-nowrap text-[15px] font-semibold tabular-nums underline-offset-8 hover:underline xl:inline"
            >
              519 770 923
            </a>
            <Link href="/wyszukiwarka" onClick={() => track('menu_mapa_i_ceny', { miejsce: 'komputer' })} className="guzik guzik-kora !min-h-12 whitespace-nowrap !px-6 !py-2.5 [text-shadow:none]">
              <IkonaMapy />
              Mapa działek i ceny
            </Link>
          </nav>

          {/* Telefon i tablet: mapa i ceny zawsze pod kciukiem, bez otwierania menu. */}
          <Link
            href="/wyszukiwarka"
            onClick={() => {
              setOpen(false);
              track('menu_mapa_i_ceny', { miejsce: 'telefon' });
            }}
            className="guzik guzik-kora ml-auto !min-h-11 whitespace-nowrap !px-4 !py-2 !text-[14px] [text-shadow:none] sm:!text-[15px] lg:hidden"
          >
            Mapa i ceny
          </Link>
          <button
            className="-mr-2 grid h-12 w-11 shrink-0 place-items-center lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobilne"
            aria-label={open ? 'Zamknij menu' : 'Otwórz menu'}
            onClick={() => setOpen((s) => !s)}
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 8c3-2 6 2 9 0s6 2 9 0M3 16c3-2 6 2 9 0s6 2 9 0" />}
            </svg>
          </button>
        </div>
      </header>

      {open && (
        <div id="menu-mobilne" className="fixed inset-0 z-[59] flex flex-col justify-between overflow-y-auto bg-mgla px-5 pb-10 pt-24 lg:hidden">
          <nav aria-label="Menu mobilne">
            <ul>
              {LINKI.map((l) => (
                <li key={l.href} className="border-b border-sosna/15">
                  <Link href={l.href} onClick={() => setOpen(false)} className="font-evalinor block py-4 text-[34px] uppercase leading-none">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-8 grid gap-3">
            <Link href="/wyszukiwarka" onClick={() => setOpen(false)} className="guzik guzik-kora w-full !text-lg">
              <IkonaMapy />
              Mapa działek i ceny
            </Link>
            <a href="tel:+48519770923" onClick={() => track('click_to_call', { numer: '519770923', osoba: 'menu' })} className="guzik guzik-obrys w-full">
              Zadzwoń: 519 770 923
            </a>
          </div>
        </div>
      )}
    </>
  );
}
