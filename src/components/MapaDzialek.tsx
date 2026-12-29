'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import KartaDzialki from '@/components/KartaDzialki';
import KSZTALTY from '@/data/mapa-dzialek.json';
import { track } from '@/components/Analytics';
import { formatM2, formatPLN, type ParcelStatus } from '@/lib/parcelFormat';
import { przelacz, useZaznaczone } from '@/lib/zaznaczone';

export type DzialkaMapa = {
  id: string;
  numer: string;
  m2: number;
  cena: number | null;
  status: ParcelStatus;
  przeznaczenie: string;
  las: number | null;
};

type Ksztalt = { id: string; p: string; c: number[] };
type Typ = 'wszystkie' | 'dom' | 'dom-uslugi';

const TYPY: { id: Typ; label: string }[] = [
  { id: 'wszystkie', label: 'Wszystkie wolne' },
  { id: 'dom', label: 'Tylko pod dom' },
  { id: 'dom-uslugi', label: 'Dom i usługi' },
];

const typOf = (d: DzialkaMapa): Typ => (/usług/i.test(d.przeznaczenie) ? 'dom-uslugi' : 'dom');

/** Palik geodezyjny: tak w terenie wyznacza się narożnik działki. */
function Palik({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <ellipse cx="0" cy="0.4" rx="2.6" ry="1" fill="#12302a" opacity=".45" />
      <g className="palik">
        <path d="M-1 0 0 2.2 1 0V-10.5H-1Z" fill="#e9cfa6" stroke="#12302a" strokeWidth=".35" />
        <rect x="-1" y="-13" width="2" height="3.4" fill="#b4541f" stroke="#12302a" strokeWidth=".35" />
        <path d="M1-9.4c2.4-1.2 3.6 1.2 6.2 0l-1 2.1 1 2.1C4.6-4 3.4-6.400 1-5.200Z" fill="#b4541f" stroke="#fff" strokeWidth=".4" />
      </g>
    </g>
  );
}

/** Błyski na wodzie: [x, y, połowa długości, krycie]. Im dalej od słońca, tym krótsze i rzadsze. */
const BLYSKI: [number, number, number, number][] = [
  [234, 281.5, 25, 0.95], [243, 279, 17, 0.8], [226, 276.6, 14, 0.75], [240, 274.4, 21, 0.8], [255, 272.6, 6, 0.5],
  [229, 271.6, 11, 0.7], [241, 269, 13, 0.65], [220, 268, 5, 0.45], [233, 265.8, 9, 0.6], [246, 263.4, 7, 0.5],
  [236, 260.6, 10, 0.5], [227, 258, 4.5, 0.4], [240, 255.4, 6, 0.42], [234, 251.6, 6.5, 0.36], [242, 248, 3.5, 0.3],
  [235, 244, 4, 0.26], [238, 239.4, 2.6, 0.2],
];

/** Zachód na dole mapy (północ jest po lewej): słońce schodzi do wody i kładzie na niej blask. */
function Zachod() {
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id="luna">
          <stop offset="0" stopColor="#ffd08a" stopOpacity=".95" />
          <stop offset=".25" stopColor="#f7924a" stopOpacity=".62" />
          <stop offset=".6" stopColor="#d9653f" stopOpacity=".24" />
          <stop offset="1" stopColor="#d9653f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tarcza" cy=".35">
          <stop offset="0" stopColor="#fffbe9" />
          <stop offset="1" stopColor="#ffc268" />
        </radialGradient>
      </defs>
      <ellipse cx="236" cy="288" rx="150" ry="58" fill="url(#luna)" />
      <circle cx="236" cy="290" r="13" fill="url(#tarcza)" />
      <g fill="#ffe9c2">
        {BLYSKI.map(([x, y, r, o], i) => (
          <g key={i} opacity={o}>
            <ellipse cx={x} cy={y} rx={r} ry={0.35 + r * 0.02} className="smuga" style={{ animationDelay: `${-((i * 1.7) % 4.5)}s` }} />
          </g>
        ))}
      </g>
      <text x="268" y="281" fontSize="8.500" letterSpacing=".6" fill="#fff" fontFamily="var(--font-evalinor)">ZACHÓD SŁOŃCA</text>
    </g>
  );
}

export default function MapaDzialek({ dzialki }: { dzialki: DzialkaMapa[] }) {
  const zaznaczone = useZaznaczone();
  const wybrane = useMemo(() => new Set(zaznaczone.map((z) => z.id)), [zaznaczone]);
  const poId = useMemo(() => new Map(dzialki.map((d) => [d.id, d])), [dzialki]);

  const wolne = useMemo(() => dzialki.filter((d) => d.status === 'dostepna'), [dzialki]);
  const [minC, maxC] = useMemo(() => {
    const c = wolne.map((d) => d.cena).filter((n): n is number => !!n);
    if (!c.length) return [0, 0];
    return [Math.ceil(Math.min(...c) / 5000) * 5000, Math.ceil(Math.max(...c) / 5000) * 5000];
  }, [wolne]);

  const [typ, setTyp] = useState<Typ>('wszystkie');
  const [cenaDo, setCenaDo] = useState<number | null>(null);
  const [aktywna, setAktywna] = useState<string | null>(null);
  const [karta, setKarta] = useState<string | null>(null);
  const [najazd, setNajazd] = useState<{ id: string; x: number; y: number } | null>(null);
  const [blisko, setBlisko] = useState(false);

  const limit = cenaDo ?? maxC;
  const pasuje = useCallback(
    (d: DzialkaMapa) =>
      (typ === 'wszystkie' || typOf(d) === typ) && (limit >= maxC || (d.cena !== null && d.cena <= limit)),
    [typ, limit, maxC]
  );
  const ile = wolne.filter(pasuje).length;

  // Karta jest przyklejona do okna, więc znika razem z mapą.
  const ramka = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ramka.current) return;
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && setAktywna(null), { rootMargin: '-25% 0px' });
    io.observe(ramka.current);
    return () => io.disconnect();
  }, []);

  // Telefon: mapa jest szersza niż ekran. Zaczynamy od wolnych działek.
  const przewijak = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = przewijak.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth * 0.29 - el.clientWidth / 2;
  }, []);

  useEffect(() => {
    if (!aktywna) return;
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setAktywna(null);
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [aktywna]);

  const otworz = (id: string) => {
    setAktywna(id);
    setNajazd(null);
    track('mapa_dzialka', { dzialka: id });
  };

  const d = aktywna ? poId.get(aktywna) : undefined;
  const dymek = najazd ? poId.get(najazd.id) : undefined;

  return (
    <div>
      {/* Filtry */}
      <div className="kontener mb-6 flex flex-col gap-x-12 gap-y-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Rodzaj działki">
          {TYPY.map((t) => (
            <button
              key={t.id}
              onClick={() => setTyp(t.id)}
              aria-pressed={typ === t.id}
              className={`min-h-11 rounded-full border-[1.5px] px-5 text-[15px] font-medium transition-colors ${
                typ === t.id ? 'border-sosna bg-sosna text-white' : 'border-sosna/30 hover:border-sosna'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {maxC > minC && (
          <label className="block w-full max-w-sm">
            <span className="mb-3 flex justify-between text-[15px]">
              <span>Cena do</span>
              <strong className="tabular-nums">{limit >= maxC ? 'bez limitu' : formatPLN(limit)}</strong>
            </span>
            <input
              type="range"
              className="suwak"
              min={minC}
              max={maxC}
              step={5000}
              value={limit}
              onChange={(e) => setCenaDo(Number(e.target.value))}
            />
          </label>
        )}
        <p className="text-[15px] tabular-nums lg:text-right" aria-live="polite">
          Pasuje <strong>{ile}</strong> z {wolne.length} wolnych działek
        </p>
      </div>

      {/* Mapa */}
      <div ref={ramka} className="relative">
        <div ref={przewijak} className="bez-paska relative overflow-x-auto overflow-y-hidden overscroll-x-contain">
          <div
            className="relative aspect-video w-[270vw] origin-[14%_30%] transition-transform duration-700 ease-[cubic-bezier(.3,.8,.3,1)] md:w-full"
            style={blisko ? { transform: 'scale(2.05)' } : undefined}
          >
            <Image
              src="/mapa-osady-2026.webp"
              alt="Osada Słok z lotu ptaka: wizualizacja układu działek między lasem a zalewem"
              fill
              sizes="(max-width: 768px) 270vw, 100vw"
              quality={80}
              className="select-none"
              draggable={false}
            />
            <svg viewBox="0 0 508 285.75" className="absolute inset-0 h-full w-full" onMouseLeave={() => setNajazd(null)}>
              <g fill="#fff" fontFamily="var(--font-evalinor)" pointerEvents="none">
                <text x="84" y="216" fontSize="19" letterSpacing="1.5">ZALEW SŁOK</text>
              </g>
              <Zachod />
              <g pointerEvents="none" transform="translate(20 24)" stroke="#fff" fill="#fff" strokeWidth="1">
                <path d="M18 0H-6M-6 0l6-3.500M-6 0l6 3.500" fill="none" strokeLinecap="round" />
                <text x="22" y="2.800" fontSize="7.500" stroke="none" fontFamily="var(--font-instrument)" fontWeight="600">N</text>
              </g>

              {(KSZTALTY as Ksztalt[]).map((k) => {
                const p = poId.get(k.id);
                if (!p) return null;
                const wolna = p.status === 'dostepna';
                const klik = p.status !== 'sprzedana';
                const cls = [
                  'dz',
                  `dz-${p.status}`,
                  wybrane.has(k.id) && wolna ? 'dz-zaznaczona' : '',
                  aktywna === k.id ? 'dz-aktywna' : '',
                  wolna && !pasuje(p) ? 'dz-odfiltrowana' : '',
                ].join(' ');
                return (
                  <polygon
                    key={k.id}
                    points={k.p}
                    className={cls}
                    {...(klik && {
                      role: 'button',
                      tabIndex: wolna ? 0 : -1,
                      'aria-label': `Działka ${p.numer}, ${formatM2(p.m2)}${wolna && p.cena ? `, ${formatPLN(p.cena)}` : ''}`,
                      onClick: () => otworz(k.id),
                      onKeyDown: (e: React.KeyboardEvent) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          otworz(k.id);
                        }
                      },
                    })}
                    onPointerMove={(e) => {
                      if (e.pointerType !== 'mouse') return;
                      setNajazd({ id: k.id, x: e.clientX, y: e.clientY });
                    }}
                  />
                );
              })}
              {(KSZTALTY as Ksztalt[]).map((k) =>
                wybrane.has(k.id) && poId.get(k.id)?.status === 'dostepna' ? <Palik key={k.id} x={k.c[0]} y={k.c[1]} /> : null
              )}
            </svg>
          </div>
        </div>

        <button
          onClick={() => setBlisko((b) => !b)}
          className="guzik guzik-jasny absolute right-5 top-5 hidden !min-h-11 !py-2 text-[15px] shadow-lg md:inline-flex"
        >
          {blisko ? 'Pokaż całą osadę' : 'Przybliż wolne działki'}
        </button>

        {/* Karta działki */}
        {d && (
          <div
            role="dialog"
            aria-label={`Działka ${d.numer}`}
            className="fixed inset-x-0 bottom-0 z-[70] rounded-t-3xl bg-dzien p-6 pb-8 text-sosna shadow-[0_-10px_60px_rgba(18,48,42,.4)] md:inset-auto md:bottom-6 md:right-6 md:w-[380px] md:rounded-3xl md:pb-6 md:shadow-2xl"
          >
            <button
              onClick={() => setAktywna(null)}
              aria-label="Zamknij kartę działki"
              className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-2xl leading-none hover:bg-sosna/10"
            >
              ×
            </button>
            <h3 className="pr-10 text-xl font-semibold leading-snug">
              {d.status === 'osrodek' ? 'Ośrodek wypoczynkowy' : `Działka ${d.numer}`}
            </h3>
            {d.status === 'osrodek' ? (
              <>
                <p className="mt-2 text-igla">Ta działka należy do ośrodka z domami i kamperowiskiem nad wodą.</p>
                <Link href="/osrodek" className="guzik guzik-sosna mt-5 w-full">Zobacz ośrodek</Link>
              </>
            ) : (
              <>
                <p className="mt-1 text-[15px] text-igla">{d.przeznaczenie}</p>
                <p className="mt-4 flex items-baseline justify-between gap-4 tabular-nums">
                  <span className="text-3xl font-semibold tracking-tight">{formatM2(d.m2)}</span>
                  {d.status === 'dostepna' && (
                    <span className="text-lg font-semibold">{d.cena ? formatPLN(d.cena) : 'cena na zapytanie'}</span>
                  )}
                </p>
                {d.status === 'etap2' ? (
                  <p className="mt-3 text-[15px] text-igla">Drugi etap sprzedaży, od 1 sierpnia 2027 r.</p>
                ) : (
                  <button
                    onClick={() => {
                      track(wybrane.has(d.id) ? 'odznacz_dzialke' : 'zaznacz_dzialke', { dzialka: d.id });
                      przelacz({ id: d.id, numer: d.numer, m2: d.m2, cena: d.cena });
                    }}
                    className={`guzik mt-5 w-full ${wybrane.has(d.id) ? 'guzik-obrys' : 'guzik-kora'}`}
                  >
                    {wybrane.has(d.id) ? 'Wyjmij palik' : 'Wbij palik i zaznacz'}
                  </button>
                )}
                <button
                  onClick={() => {
                    setKarta(d.id);
                    track('karta_dzialki', { dzialka: d.id });
                  }}
                  className="link mt-4 inline-block min-h-11 font-medium"
                >
                  Wymiary i szczegóły działki
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {karta && poId.get(karta) && (
        <KartaDzialki key={karta} d={poId.get(karta)!} zPalikiem={wybrane.has(karta)} onClose={() => setKarta(null)} />
      )}

      {/* Dymek pod kursorem */}
      {dymek && najazd && (
        <div
          className="pointer-events-none fixed z-[65] hidden rounded-xl bg-sosna px-4 py-2.5 text-[14px] leading-snug text-white shadow-xl md:block"
          style={{ left: Math.min(najazd.x + 16, (typeof window === 'undefined' ? 9999 : window.innerWidth) - 260), top: najazd.y + 16 }}
        >
          <strong className="block">{dymek.status === 'osrodek' ? 'Ośrodek wypoczynkowy' : dymek.numer}</strong>
          <span className="tabular-nums text-white/85">
            {dymek.status === 'sprzedana' && 'Sprzedana'}
            {dymek.status === 'etap2' && `${formatM2(dymek.m2)}, od 08.2027`}
            {dymek.status === 'osrodek' && 'Zobacz ofertę'}
            {dymek.status === 'dostepna' && `${formatM2(dymek.m2)}${dymek.cena ? `, ${formatPLN(dymek.cena)}` : ''}`}
          </span>
        </div>
      )}

      {/* Legenda */}
      <div className="kontener mt-5 flex flex-wrap items-center gap-x-7 gap-y-2 text-[14px] text-igla">
        <span className="md:hidden">Przesuń mapę palcem i dotknij działki.</span>
        {[
          ['#ffffff', 'Wolna'],
          ['#b4541f', 'Twój palik'],
          ['#2f4a43', 'Sprzedana'],
          ['#8cc0e2', 'Drugi etap, od 08.2027'],
          ['#f6d9b4', 'Ośrodek wypoczynkowy'],
        ].map(([c, l]) => (
          <span key={l} className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-[3px] border border-sosna/40" style={{ background: c }} />
            {l}
          </span>
        ))}
        <span className="lg:ml-auto">Mapa jest wizualizacją. Budynki są przykładowe.</span>
      </div>
    </div>
  );
}
