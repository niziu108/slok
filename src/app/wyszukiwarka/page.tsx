import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalMenu from '@/components/GlobalMenu';
import MapaDzialek from '@/components/MapaDzialek';
import Kontakt from '@/components/Kontakt';
import { getAllParcels, getOfferStats } from '@/lib/parcels';
import { dlaMapy } from '@/lib/dlaMapy';

// Licznik sprzedaży musi nadążać za panelem.
export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Mapa działek nad zalewem Słok, Bełchatów',
  description:
    'Interaktywna mapa działek w Osadzie SŁOK nad zalewem Słok, 9 km od Bełchatowa. Sprawdź wolne działki, metraż i cenę, zaznacz wybrane i zapytaj o wszystkie naraz.',
  alternates: { canonical: 'https://slok.com.pl/wyszukiwarka' },
};

export default async function Page() {
  const [parcels, stats] = await Promise.all([getAllParcels(), getOfferStats()]);

  return (
    <main>
      <GlobalMenu />
      <section className="bg-swit pb-16 pt-28 md:pt-32">
        <div className="kontener mb-10 grid items-end gap-6 md:grid-cols-2">
          <h1 className="naglowek-l">Mapa działek</h1>
          <div className="w-full max-w-md md:justify-self-end">
            {/* Liczone wobec I etapu, czyli tego, co realnie można kupić. */}
            {stats && (
              <>
                <p className="tabular-nums">
                  Sprzedane <strong>{stats.sprzedane}</strong> z {stats.wSprzedazy} działek pierwszego etapu
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-sosna/15" aria-hidden>
                  <div className="h-full rounded-full bg-sosna" style={{ width: `${stats.procentSprzedanych}%` }} />
                </div>
              </>
            )}
          </div>
        </div>
        <MapaDzialek dzialki={dlaMapy(parcels)} />
        <p className="kontener mt-8">
          <Link href="/dzialki" className="link font-medium">Zobacz te działki jako listę z cenami</Link>
        </p>
      </section>
      <Kontakt />
    </main>
  );
}
