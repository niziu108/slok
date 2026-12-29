import type { Metadata } from 'next';
import GlobalMenu from '@/components/GlobalMenu';
import MapaDzialek from '@/components/MapaDzialek';
import Kontakt from '@/components/Kontakt';
import { Karta } from '@/components/ListaDzialek';
import { getAllParcels, getOfferStats } from '@/lib/parcels';
import { dlaMapy } from '@/lib/dlaMapy';

// Licznik sprzedaży musi nadążać za panelem.
export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Mapa działek i ceny, zalew Słok koło Bełchatowa',
  description:
    'Interaktywna mapa działek w Osadzie SŁOK nad zalewem Słok, 9 km od Bełchatowa. Sprawdź wolne działki, metraż i cenę, zaznacz wybrane i zapytaj o wszystkie naraz.',
  alternates: { canonical: 'https://slok.com.pl/wyszukiwarka' },
};

export default async function Page() {
  const [parcels, stats] = await Promise.all([getAllParcels(), getOfferStats()]);

  const wolne = parcels.filter((p) => p.status === 'dostepna').sort((a, b) => (a.cena ?? 1e9) - (b.cena ?? 1e9));

  return (
    <main>
      <GlobalMenu />
      <section className="bg-swit pb-16 pt-28 md:pt-32">
        <div className="kontener mb-10 grid items-end gap-6 md:grid-cols-2">
          <h1 className="naglowek-l">Mapa działek i ceny</h1>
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
      </section>
      <section id="ceny" className="bg-dzien py-16 md:py-24">
        <div className="kontener">
          <h2 className="naglowek-m">Ceny wolnych działek</h2>
          <ul className="mt-8 border-b border-sosna/20">
            {wolne.map((p) => (
              <Karta key={p.id} p={p} />
            ))}
          </ul>
        </div>
      </section>
      <Kontakt />
    </main>
  );
}
