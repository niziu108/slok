import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

import GlobalMenu from '@/components/GlobalMenu';
import Kontakt from '@/components/Kontakt';
import MiniMapa from '@/components/MiniMapa';
import PrzyciskPalik from '@/components/PrzyciskPalik';
import { getParcel, allParcelIds } from '@/lib/parcels';
import { formatPLN, formatM2, STATUS_LABEL } from '@/lib/parcelFormat';

const SITE = 'https://slok.com.pl';

// Cena i status działki mogą się zmienić w panelu, więc strony odświeżają się co minutę.
export const revalidate = 60;
export const dynamicParams = false;

export function generateStaticParams() {
  return allParcelIds().map((id) => ({ id }));
}

function numerLabel(numery: string[]): string {
  return numery.join(' + ');
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const p = await getParcel(id);
  if (!p) return { title: 'Działka nie znaleziona' };

  const nr = numerLabel(p.numery);
  const area = formatM2(p.powierzchnia);
  const cena = p.cena ? `, cena ${formatPLN(p.cena)}` : '';
  const url = `${SITE}/dzialki/${id}`;

  // Kluczowe fakty siedzą w tytule, opisie i schemacie (czyli w tekście dla
  // Google i modeli AI), nawet jeśli na samej stronie pokazujemy głównie
  // formularz i grafikę działki.
  const title = `Działka ${nr}, ${area}, Słok k. Bełchatowa`;
  const description =
    `${p.przeznaczenie}, ${area}${cena}. Działka nad zalewem Słok, 9 km od Bełchatowa. ` +
    `Obowiązujący plan miejscowy. Zobacz wymiary i zapytaj o ofertę.`;

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: p.status === 'sprzedana' ? { index: false, follow: true } : undefined,
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      images: [{ url: `${SITE}${p.obraz}`, alt: `Działka nr ${nr}` }],
    },
  };
}

export default async function DzialkaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getParcel(id);
  if (!p) notFound();

  const nr = numerLabel(p.numery);
  const url = `${SITE}/dzialki/${id}`;
  // Formularz pokazujemy dla działek, o które można realnie zapytać.
  const pokazFormularz = p.status === 'dostepna' || p.status === 'etap2';

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `Działka nr ${nr} — Osada SŁOK`,
    description: `${p.przeznaczenie}, ${formatM2(p.powierzchnia)}, nad zalewem Słok koło Bełchatowa.`,
    image: `${SITE}${p.obraz}`,
    url,
    category: p.przeznaczenie,
    ...(p.cena
      ? {
          offers: {
            '@type': 'Offer',
            price: p.cena,
            priceCurrency: 'PLN',
            availability:
              p.status === 'sprzedana'
                ? 'https://schema.org/SoldOut'
                : 'https://schema.org/InStock',
            url,
          },
        }
      : {}),
  };

  const okruszki = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Osada SŁOK', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Działki', item: `${SITE}/dzialki` },
      { '@type': 'ListItem', position: 3, name: `Działka ${nr}`, item: url },
    ],
  };

  return (
    <main className="bg-dzien">
      <GlobalMenu />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([schema, okruszki]) }} />

      <div className="kontener grid items-center gap-10 pb-16 pt-28 md:pb-24 md:pt-36 lg:grid-cols-2 lg:gap-16">
        <div>
          <nav aria-label="Ścieżka nawigacji" className="text-[15px] text-igla">
            <Link href="/" className="hover:underline">Osada Słok</Link> /{' '}
            <Link href="/dzialki" className="hover:underline">Działki</Link> / {nr}
          </nav>
          <h1 className="mt-5 text-[clamp(1.9rem,4vw,3.25rem)] font-semibold leading-[1.08] tracking-tight tabular-nums">
            Działka {nr}
          </h1>
          <p className="mt-3 text-lg text-igla">{p.przeznaczenie}</p>

          <p className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-1 tabular-nums">
            <span className="text-4xl font-semibold tracking-tight md:text-5xl">{formatM2(p.powierzchnia)}</span>
            {p.status !== 'sprzedana' && p.cena && <span className="text-2xl font-semibold text-kora">{formatPLN(p.cena)}</span>}
          </p>
          <p className="mt-5 max-w-[52ch]">
            {p.powierzchniaLesna ? `W tym ${formatM2(p.powierzchniaLesna)} lasu. ` : ''}
            Działka leży nad zalewem Słok, około 9 km od Bełchatowa, na terenie z obowiązującym planem miejscowym.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {pokazFormularz ? (
              <>
                <a href="#zapytaj" className="guzik guzik-kora">Zapytaj o działkę</a>
                {p.status === 'dostepna' && (
                  <PrzyciskPalik dzialka={{ id: p.id, numer: nr, m2: p.powierzchnia, cena: p.cena }} />
                )}
              </>
            ) : (
              <Link href={p.status === 'osrodek' ? '/osrodek' : '/dzialki'} className="guzik guzik-sosna">
                {p.status === 'osrodek' ? 'Zobacz ośrodek' : 'Zobacz wolne działki'}
              </Link>
            )}
          </div>
          {p.status !== 'dostepna' && <p className="mt-5 font-medium">{STATUS_LABEL[p.status]}</p>}
        </div>

        <div>
          <MiniMapa id={p.id} numer={nr} />
          <Link href="/wyszukiwarka" className="link mt-4 inline-block font-medium">Zobacz całą mapę działek</Link>
        </div>
      </div>

      {/* Formularz zostaje nad rysunkiem: to główna akcja tej strony. */}
      {pokazFormularz && (
        <Kontakt
          zdjecie={false}
          dzialka={{
            id: p.id,
            numer: nr,
            powierzchnia: formatM2(p.powierzchnia),
            cena: p.cena ? formatPLN(p.cena) : undefined,
            url,
          }}
        />
      )}

      <section className="py-16 md:py-24">
        <div className="kontener max-w-5xl">
          <h2 className="text-2xl font-semibold tracking-tight">Wymiary i orientacja</h2>
          <div className="relative mt-6 aspect-video overflow-hidden rounded-3xl border border-sosna/15">
            <Image
              src={p.obraz}
              alt={`Rysunek działki ${nr}: ${p.przeznaczenie}, ${formatM2(p.powierzchnia)}, wymiary boków i strony świata`}
              fill
              sizes="(max-width: 1024px) 100vw, 1000px"
              className="object-contain"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
