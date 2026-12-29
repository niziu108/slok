import type { Metadata } from 'next';
import ListaDzialek from '@/components/ListaDzialek';

// Ceny i statusy zmieniają się w panelu.
export const revalidate = 60;

const TYTUL = 'Działki na sprzedaż Bełchatów: ceny i metraże';
const OPIS = 'Działki na sprzedaż koło Bełchatowa, nad zalewem Słok. Aktualna lista wolnych działek z cenami, metrażami i przeznaczeniem. 9 km od miasta, obowiązujący MPZP.';

export const metadata: Metadata = {
  title: TYTUL,
  description: OPIS,
  alternates: { canonical: 'https://slok.com.pl/dzialki' },
  openGraph: { type: 'website', url: 'https://slok.com.pl/dzialki', title: TYTUL, description: OPIS, images: ['/og-2026.jpg'] },
};

export default function Page() {
  return (
    <ListaDzialek
      sciezka="/dzialki"
      h1="Działki na sprzedaż koło Bełchatowa"
      wstep="Wszystkie działki leżą w Osadzie Słok, między sosnowym lasem a zalewem, 9 km od Bełchatowa. Ceny są kwotami brutto. Kliknij numer, żeby zobaczyć wymiary i układ działki."
      filtr={(p) => p.status !== 'osrodek'}
    >
      <section>
        <h2>Dlaczego nad Słokiem, a nie w mieście</h2>
        <p>
          Do centrum Bełchatowa jest stąd 11 km, więc praca, szkoła i zakupy zostają pod ręką. Po powrocie masz las,
          zalew, korty i ścieżki rowerowe zamiast sąsiedniego bloku.
        </p>
      </section>
      <section>
        <h2>Co sprawdzić przed zakupem</h2>
        <p>
          Przejrzyj <a className="link" href="/mpzp-slok.pdf">miejscowy plan zagospodarowania</a>, wymiary na stronie
          działki i stronę świata na mapie. O przyłącza i formę prawną zapytaj biuro sprzedaży, zanim podpiszesz umowę.
        </p>
      </section>
    </ListaDzialek>
  );
}
