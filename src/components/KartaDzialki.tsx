'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import type { DzialkaMapa } from '@/components/MapaDzialek';
import { track } from '@/components/Analytics';
import { formatM2, formatPLN } from '@/lib/parcelFormat';
import { przelacz } from '@/lib/zaznaczone';

/** Karta działki z wymiarami, otwierana na mapie, bez przechodzenia na inną stronę. */
export default function KartaDzialki({ d, zPalikiem, onClose }: { d: DzialkaMapa; zPalikiem: boolean; onClose: () => void }) {
  const okno = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (okno.current && !okno.current.open) okno.current.showModal();
  }, []);

  const wolna = d.status === 'dostepna';
  const alt = `Rysunek działki ${d.numer}: ${d.przeznaczenie}, ${formatM2(d.m2)}, wymiary boków i strony świata`;
  const palik = () => przelacz({ id: d.id, numer: d.numer, m2: d.m2, cena: d.cena });

  const zapytaj = () => {
    if (!zPalikiem) palik();
    track('zapytaj_z_karty', { dzialka: d.id });
    onClose();
    // Dopiero po zamknięciu okna strona znowu może się przewijać.
    setTimeout(() => document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  return (
    <dialog
      ref={okno}
      onClose={onClose}
      onClick={(e) => e.target === okno.current && onClose()}
      aria-label={`Karta działki ${d.numer}`}
      className="karta-okno m-auto max-h-[calc(100dvh-24px)] w-[min(1040px,calc(100vw-24px))] max-w-none overflow-y-auto overflow-x-hidden rounded-3xl bg-dzien p-0 text-sosna shadow-2xl"
    >
      <button onClick={onClose} aria-label="Zamknij kartę działki" className="absolute right-3 top-3 z-10 grid h-12 w-12 place-items-center rounded-full bg-dzien text-3xl leading-none hover:bg-swit">×</button>

      {/* Komputer: cała karta. Telefon: opis tekstem, a rysunek na całą szerokość. */}
      <div className="hidden px-14 pt-6 md:block">
        <Image src={`/karty/${d.id}.webp`} alt={alt} width={1500} height={844} sizes="930px" className="mx-auto h-auto max-h-[calc(100dvh-190px)] w-auto" />
      </div>
      <div className="px-5 pt-5 md:hidden">
        <p className="font-evalinor pr-12 text-[30px] uppercase leading-none">Działka {d.numer}</p>
        <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight">{formatM2(d.m2)}</p>
        <p className="mt-1 text-[15px] leading-snug text-igla">
          {d.przeznaczenie}
          {d.las ? `, w tym ${formatM2(d.las)} lasu` : ''}
        </p>
        <Image src={`/karty/${d.id}-rysunek.webp`} alt={alt} width={746} height={746} sizes="100vw" className="mx-auto mt-3 h-auto max-h-[56dvh] w-auto max-w-full" />
      </div>

      <div className="flex flex-col gap-3 border-t border-sosna/15 bg-mgla px-5 py-5 md:flex-row md:items-center md:px-8">
        <p className="text-2xl font-semibold tabular-nums md:mr-auto">
          {wolna ? (d.cena ? formatPLN(d.cena) : 'Cena na zapytanie') : <span className="text-lg">Drugi etap, od 1 sierpnia 2027 r.</span>}
        </p>
        {wolna ? (
          <>
            <button onClick={palik} className="guzik guzik-obrys">{zPalikiem ? 'Wyjmij palik' : 'Wbij palik'}</button>
            <button onClick={zapytaj} className="guzik guzik-kora">Zapytaj o działkę</button>
          </>
        ) : (
          <a href={`/dzialki/${d.id}#zapytaj`} className="guzik guzik-kora">Zapytaj o działkę</a>
        )}
      </div>
    </dialog>
  );
}
