import type { Metadata } from 'next';
import Image from 'next/image';
import GlobalMenu from '@/components/GlobalMenu';
import Galeria from '@/components/Galeria';
import Kontakt from '@/components/Kontakt';

const TYTUL = 'Ośrodek wypoczynkowy na sprzedaż nad zalewem Słok';
const OPIS =
  'Działający ośrodek wypoczynkowy na sprzedaż koło Bełchatowa: cztery domy, 47 miejsc noclegowych i kamperowisko na 7748 m² z wyjściem nad zalew Słok.';

export const metadata: Metadata = {
  title: TYTUL,
  description: OPIS,
  alternates: { canonical: 'https://slok.com.pl/osrodek' },
  openGraph: { type: 'website', url: 'https://slok.com.pl/osrodek', title: TYTUL, description: OPIS, images: ['/wypoczynek4.webp'] },
};

const KADRY = [
  { src: '/wypoczynek1.webp', alt: 'Ośrodek wypoczynkowy nad zalewem Słok z lotu ptaka', podpis: 'Cztery domy nad samą wodą' },
  { src: '/wypoczynek2.webp', alt: 'Widok z drona na ośrodek i zalew Słok', podpis: 'Widok na zalew' },
  { src: '/wypoczynek4.webp', alt: 'Kampery na polanie między sosnami', podpis: 'Kamperowisko' },
  { src: '/wypoczynek5.webp', alt: 'Kuchnia z jadalnią w domu ośrodka', podpis: 'Kuchnia z jadalnią' },
  { src: '/wypoczynek3.webp', alt: 'Aneks kuchenny w domu ośrodka', podpis: 'Aneks kuchenny' },
  { src: '/wypoczynek6.webp', alt: 'Pokój z łóżkiem i stołem w domu ośrodka', podpis: 'Pokój' },
];

export default function OsrodekPage() {
  return (
    <main>
      <GlobalMenu />
      <section className="kontener grid items-center gap-10 pb-20 pt-28 md:pb-28 md:pt-36 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <h1 className="naglowek-l">Ośrodek nad wodą, który już działa</h1>
          <p className="mt-6 max-w-[54ch] text-lg">
            Na sprzedaż w pełni funkcjonujący ośrodek wypoczynkowy na działce 7748 m², z bezpośrednim wyjściem nad
            zalew. Cztery niezależne domy mają łącznie 47 miejsc noclegowych. W każdym jest kuchnia, a pokoje mają własne
            łazienki. Jest też wydzielone kamperowisko.
          </p>
          <p className="mt-4 max-w-[54ch] text-igla">
            Ośrodek pracuje nieprzerwanie i zarabia. Szczegóły finansowe i warunki sprzedaży przekazujemy po kontakcie.
          </p>
          <a href="#kontakt" className="guzik guzik-kora mt-8">Zapytaj o ośrodek</a>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl lg:col-span-6">
          <Image src="/wypoczynek4.webp" alt="Kampery na polanie między sosnami w ośrodku nad zalewem Słok" fill priority sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" />
        </div>
      </section>
      <Galeria tytul="Zobacz ośrodek" kadry={KADRY} />
      <Kontakt />
    </main>
  );
}
