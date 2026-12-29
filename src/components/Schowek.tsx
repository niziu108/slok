'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { track } from '@/components/Analytics';
import { useZaznaczone, wyczysc } from '@/lib/zaznaczone';
import { dzialkiLabel, formatM2, formatPLN } from '@/lib/parcelFormat';

/** Pasek z zaznaczonymi działkami. Pojawia się dopiero po wbiciu pierwszego palika. */
export default function Schowek() {
  const lista = useZaznaczone();
  const pathname = usePathname();

  // Przy formularzu pasek jest zbędny i zasłaniałby pola.
  const [przyFormularzu, setPrzyFormularzu] = useState(false);
  useEffect(() => {
    setPrzyFormularzu(false);
    const el = document.querySelector('#kontakt, #zapytaj');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPrzyFormularzu(e.isIntersecting), { rootMargin: '0px 0px -35% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);

  if (!lista.length || przyFormularzu || pathname.startsWith('/panel')) return null;

  const m2 = lista.reduce((s, d) => s + d.m2, 0);
  const komplet = lista.every((d) => d.cena);
  const cena = lista.reduce((s, d) => s + (d.cena ?? 0), 0);

  // Formularz ogólny jest na stronie głównej i pod mapą.
  const cel = pathname === '/' || pathname === '/wyszukiwarka' ? '#kontakt' : '/#kontakt';

  return (
    <div
      className="fixed inset-x-3 z-50 flex md:left-6 md:right-auto md:w-[540px] items-center gap-3 rounded-full bg-sosna py-2 pl-5 pr-2 text-white shadow-[0_10px_40px_rgba(18,48,42,.4)]"
      style={{ bottom: 'calc(12px + var(--cookie-h, 0px) + env(safe-area-inset-bottom))' }}
      role="status"
    >
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[15px] font-semibold">{dzialkiLabel(lista.length)} z palikiem</div>
        <div className="truncate text-[13px] tabular-nums text-white/75">
          {formatM2(m2)}
          {komplet && `, ${formatPLN(cena)}`}
        </div>
      </div>
      <button onClick={wyczysc} className="hidden min-h-11 px-3 text-sm text-white/80 hover:text-white sm:block">
        Wyczyść
      </button>
      <Link
        href={cel}
        onClick={() => track('zapytaj_o_zaznaczone', { liczba: lista.length })}
        className="guzik guzik-kora !min-h-11 shrink-0 !px-5 !py-2 text-[15px]"
      >
        Zapytaj o {lista.length === 1 ? 'nią' : 'nie'}
      </Link>
    </div>
  );
}
