import Link from 'next/link';
import GlobalMenu from '@/components/GlobalMenu';
import Kontakt from '@/components/Kontakt';
import { getAllParcels, type Parcel } from '@/lib/parcels';
import { dzialkiLabel, formatM2, formatPLN } from '@/lib/parcelFormat';

const SITE = 'https://slok.com.pl';

type Props = {
  h1: string;
  wstep: string;
  sciezka: string;
  okruszek?: string;
  filtr?: (p: Parcel) => boolean;
  children?: React.ReactNode;
};

const KATEGORIE = [
  ['Wszystkie działki', '/dzialki'],
  ['Budowlane', '/dzialki/budowlane'],
  ['Z usługami', '/dzialki/uslugowe'],
] as const;

export function Karta({ p }: { p: Parcel }) {
  return (
    <li>
      <Link href={`/dzialki/${p.id}`} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-sosna/20 py-5 transition-colors hover:border-kora md:grid-cols-[1.3fr_2fr_auto_10rem]">
        <span className="text-xl font-semibold tabular-nums group-hover:text-kora">{p.numery.join(' + ')}</span>
        <span className="col-span-2 row-start-2 text-igla md:col-span-1 md:row-auto">
          {p.przeznaczenie}
          {p.powierzchniaLesna ? `, w tym ${formatM2(p.powierzchniaLesna)} lasu` : ''}
        </span>
        <span className="text-xl tabular-nums md:text-right">{formatM2(p.powierzchnia)}</span>
        {p.status === 'dostepna' && (
          <span className="col-span-2 font-semibold tabular-nums md:col-span-1 md:text-right md:text-xl">
            {p.cena ? formatPLN(p.cena) : 'cena na zapytanie'}
          </span>
        )}
      </Link>
    </li>
  );
}

/** Wspólny układ listy: wszystkie działki i dwie kategorie. */
export default async function ListaDzialek({ h1, wstep, sciezka, okruszek, filtr = () => true, children }: Props) {
  const parcels = (await getAllParcels()).filter(filtr).sort((a, b) => (a.cena ?? 1e9) - (b.cena ?? 1e9) || a.powierzchnia - b.powierzchnia);
  const wolne = parcels.filter((p) => p.status === 'dostepna');
  const etap2 = parcels.filter((p) => p.status === 'etap2');

  const okruszki = [
    { name: 'Osada SŁOK', item: SITE },
    { name: 'Działki', item: `${SITE}/dzialki` },
    ...(okruszek ? [{ name: okruszek, item: `${SITE}${sciezka}` }] : []),
  ];
  const schema = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: okruszki.map((o, i) => ({ '@type': 'ListItem', position: i + 1, ...o })) },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: h1,
      numberOfItems: wolne.length,
      itemListElement: wolne.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/dzialki/${p.id}`, name: `Działka ${p.numery.join(' + ')}, ${formatM2(p.powierzchnia)}` })),
    },
  ];

  return (
    <main className="bg-dzien">
      <GlobalMenu />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div className="kontener pb-24 pt-28 md:pt-36">
        <nav aria-label="Ścieżka nawigacji" className="text-[15px] text-igla">
          <Link href="/" className="hover:underline">Osada Słok</Link> /{' '}
          {okruszek ? (
            <>
              <Link href="/dzialki" className="hover:underline">Działki</Link> / {okruszek}
            </>
          ) : (
            'Działki'
          )}
        </nav>
        <h1 className="naglowek-l mt-5 max-w-[18ch]">{h1}</h1>
        <p className="mt-6 max-w-[62ch] text-lg">{wstep}</p>

        <div className="mt-10 flex flex-wrap items-center gap-2">
          {KATEGORIE.map(([l, h]) => (
            <Link key={h} href={h} aria-current={h === sciezka ? 'page' : undefined} className={`flex min-h-11 items-center rounded-full border-[1.5px] px-5 text-[15px] font-medium transition-colors ${h === sciezka ? 'border-sosna bg-sosna text-white' : 'border-sosna/30 hover:border-sosna'}`}>
              {l}
            </Link>
          ))}
          <Link href="/wyszukiwarka" className="link px-3 py-2 font-medium">Zaznacz na mapie</Link>
        </div>

        <section className="mt-14">
          <h2 className="text-2xl font-semibold tracking-tight">
            {wolne.length ? `Do kupienia teraz: ${dzialkiLabel(wolne.length)}` : 'W tej chwili nie ma tu wolnych działek'}
          </h2>
          <ul className="mt-5 border-b border-sosna/20">
            {wolne.map((p) => (
              <Karta key={p.id} p={p} />
            ))}
          </ul>
        </section>

        {children && <div className="mt-16 grid max-w-5xl gap-10 md:grid-cols-2 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_p]:mt-3 [&_p]:text-igla">{children}</div>}

        {etap2.length > 0 && (
          <details className="mt-16">
            <summary className="cursor-pointer text-2xl font-semibold tracking-tight">Drugi etap, od sierpnia 2027: {dzialkiLabel(etap2.length)}</summary>
            <ul className="mt-5 border-b border-sosna/20">
              {etap2.map((p) => (
                <Karta key={p.id} p={p} />
              ))}
            </ul>
          </details>
        )}
      </div>
      <Kontakt />
    </main>
  );
}
