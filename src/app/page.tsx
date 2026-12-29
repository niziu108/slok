import Link from 'next/link';
import GlobalMenu from '@/components/GlobalMenu';
import Hero from '@/components/Hero';
import Wstep from '@/components/Wstep';
import MapaDzialek from '@/components/MapaDzialek';
import Inwestor from '@/components/Inwestor';
import Lokalizacja from '@/components/Lokalizacja';
import Galeria from '@/components/Galeria';
import Faq, { type Pytanie } from '@/components/Faq';
import Dzien from '@/components/Dzien';
import Kontakt from '@/components/Kontakt';
import SeoSiteSchema from '@/components/SeoSiteSchema';
import { getAllParcels, type Parcel } from '@/lib/parcels';
import { dlaMapy } from '@/lib/dlaMapy';
import { formatM2, formatPLN } from '@/lib/parcelFormat';

// Mapa na stronie głównej musi nadążać za panelem.
export const revalidate = 60;

function pytania(parcels: Parcel[]): Pytanie[] {
  const wolne = parcels.filter((p) => p.status === 'dostepna');
  const ceny = wolne.map((p) => p.cena).filter((n): n is number => !!n);
  const m2 = wolne.map((p) => p.powierzchnia);

  return [
    ...(ceny.length
      ? [
          {
            q: 'Ile kosztuje działka nad zalewem Słok?',
            a: `Wolne działki kosztują od ${formatPLN(Math.min(...ceny))} do ${formatPLN(Math.max(...ceny))} brutto i mają od ${formatM2(Math.min(...m2))} do ${formatM2(Math.max(...m2))}. Cenę każdej działki widać na mapie i na liście. Wystawiamy fakturę z 23% VAT.`,
          },
        ]
      : []),
    {
      q: 'Jak daleko jest do Bełchatowa?',
      a: 'Osada leży w gminie Bełchatów, około 9 km od miasta i 11 km od jego centrum. Do Łodzi jest 66 km, do Częstochowy 67 km, do Warszawy 180 km.',
    },
    {
      q: 'Czy na działce mogę postawić dom?',
      a: 'Tak, na działkach budowlanych i budowlano-usługowych. Dla terenu obowiązuje miejscowy plan zagospodarowania przestrzennego, więc zasady zabudowy sprawdzisz przed zakupem. Treść i mapę planu pobierzesz z tej strony.',
    },
    {
      q: 'Co z prądem i wodą?',
      a: 'Dla inwestycji podpisano umowy na przyłącza energetyczne z PGE, a Urząd Gminy Bełchatów wydał warunki przyłączenia do sieci wodociągowej. O stan przyłączy przy konkretnej działce zapytaj biuro sprzedaży.',
    },
    {
      q: 'Czy to własność, czy użytkowanie wieczyste?',
      a: 'Działki są oferowane z prawem użytkowania wieczystego. Biuro sprzedaży wyjaśni, co to oznacza przy wybranej działce.',
    },
    {
      q: 'Kiedy rusza drugi etap?',
      a: '1 sierpnia 2027 r. Działki z drugiego etapu są na mapie zaznaczone na niebiesko.',
    },
  ];
}

const KADRY = [
  { src: '/slok-brzeg-lotu-ptaka.webp', alt: 'Zalew Słok i las sosnowy z drona, w tle Góra Kamieńsk', podpis: 'Zalew i las' },
  { src: '/galeria3.webp', alt: 'Wizualizacja Osady Słok z lotu ptaka: domy między lasem a wodą', podpis: 'Osada po zabudowie, wizualizacja' },
  { src: '/slok-las-sosnowy.webp', alt: 'Las sosnowy w Słoku w popołudniowym słońcu', podpis: 'Las przy działkach' },
  { src: '/galeria1.webp', alt: 'Wizualizacja promenady i przystani w Osadzie Słok', podpis: 'Promenada i przystań, wizualizacja' },
  { src: '/galeria5.webp', alt: 'Wizualizacja układu dróg i działek w Osadzie Słok', podpis: 'Układ osady, wizualizacja' },
];

export default async function Home() {
  // Gdy baza chwilowo nie odpowiada, strona ma działać dalej, tylko bez mapy.
  const parcels = await getAllParcels().catch(() => [] as Parcel[]);

  return (
    <main>
      <SeoSiteSchema />
      <GlobalMenu naFilmie />
      <Hero />
      <Wstep />

      <section id="mapa" className="bg-swit py-20 md:py-28">
        <div className="kontener mb-10 grid items-end gap-6 md:mb-12 md:grid-cols-[3fr_2fr]">
          <h2 className="naglowek-l">Wbij palik w&nbsp;swoją działkę</h2>
          <p className="max-w-[48ch] text-lg md:justify-self-end">
            Jasne pola są wolne. Kliknij, sprawdź metraż i cenę, wbij palik. Zaznacz kilka i zapytaj o wszystkie naraz.
          </p>
        </div>
        <MapaDzialek dzialki={dlaMapy(parcels)} />
        <p className="kontener mt-8">
          <Link href="/dzialki" className="link font-medium">Wolisz listę? Zobacz wszystkie działki i ceny</Link>
        </p>
      </section>

      <Inwestor parcels={parcels} />
      <Lokalizacja />
      <Galeria tytul="Jak tu jest i jak będzie" kadry={KADRY} />
      <Faq pytania={pytania(parcels)} />
      <Dzien />
      <Kontakt zdjecie={false} />
    </main>
  );
}
