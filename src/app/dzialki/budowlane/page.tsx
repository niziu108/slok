import type { Metadata } from 'next';
import ListaDzialek from '@/components/ListaDzialek';

// Ceny i statusy zmieniają się w panelu.
export const revalidate = 60;

const TYTUL = 'Działki budowlane Bełchatów, nad zalewem Słok';
const OPIS = 'Działki budowlane pod dom jednorodzinny koło Bełchatowa. Las sosnowy, zalew Słok, obowiązujący plan miejscowy. Sprawdź wolne działki, wymiary i ceny.';

export const metadata: Metadata = {
  title: TYTUL,
  description: OPIS,
  alternates: { canonical: 'https://slok.com.pl/dzialki/budowlane' },
  openGraph: { type: 'website', url: 'https://slok.com.pl/dzialki/budowlane', title: TYTUL, description: OPIS, images: ['/og-2026.jpg'] },
};

export default function Page() {
  return (
    <ListaDzialek
      sciezka="/dzialki/budowlane"
      okruszek="Budowlane"
      h1="Działki budowlane koło Bełchatowa"
      wstep="Działki pod dom jednorodzinny w Osadzie Słok. Zasady zabudowy określa obowiązujący plan miejscowy, więc projekt dobierzesz bez czekania na warunki zabudowy."
      filtr={(p) => p.przeznaczenie === 'Zabudowa mieszkaniowa jednorodzinna' && p.status !== 'osrodek'}
    >
      <section>
        <h2>Część pod dom i część leśna</h2>
        <p>
          Do wielu działek należy fragment lasu. Podany metraż to całość, a powierzchnię leśną zapisaliśmy obok
          przeznaczenia. Dom stawiasz na części budowlanej, sosny zostają za płotem.
        </p>
      </section>
      <section>
        <h2>Jak dopasować dom do działki</h2>
        <p>
          Na stronie każdej działki jest jej rysunek z długością boków i orientacją. Pobierz go i pokaż architektowi
          razem z <a className="link" href="/mapa-slok-mpzp.pdf">mapą planu miejscowego</a>.
        </p>
      </section>
    </ListaDzialek>
  );
}
