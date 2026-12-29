import type { Metadata } from 'next';
import ListaDzialek from '@/components/ListaDzialek';

// Ceny i statusy zmieniają się w panelu.
export const revalidate = 60;

const TYTUL = 'Działki usługowe i budowlano-usługowe Bełchatów';
const OPIS = 'Działki usługowe i mieszkaniowo-usługowe koło Bełchatowa, nad zalewem Słok. Dom z biurem, gabinet, sklep albo większa inwestycja. Zobacz metraże i ceny.';

export const metadata: Metadata = {
  title: TYTUL,
  description: OPIS,
  alternates: { canonical: 'https://slok.com.pl/dzialki/uslugowe' },
  openGraph: { type: 'website', url: 'https://slok.com.pl/dzialki/uslugowe', title: TYTUL, description: OPIS, images: ['/og-2026.jpg'] },
};

export default function Page() {
  return (
    <ListaDzialek
      sciezka="/dzialki/uslugowe"
      okruszek="Z usługami"
      h1="Działki usługowe koło Bełchatowa"
      wstep="Działki, na których plan miejscowy dopuszcza usługi: mieszkaniowo-usługowe, czysto usługowe i jedna duża rekreacyjna. Wszystkie w Osadzie Słok nad zalewem."
      filtr={(p) => /usług/i.test(p.przeznaczenie) && p.status !== 'osrodek'}
    >
      <section>
        <h2>Dom i firma pod jednym adresem</h2>
        <p>
          Na działce mieszkaniowo-usługowej możesz połączyć dom z gabinetem, biurem lub niewielkim punktem usługowym.
          Dokładne parametry zabudowy podaje <a className="link" href="/mpzp-slok.pdf">plan miejscowy</a>.
        </p>
      </section>
      <section>
        <h2>Większy projekt</h2>
        <p>
          Sąsiednie działki można kupić razem. Zaznacz je na mapie i wyślij jedno zapytanie. Duże działki czysto
          usługowe wchodzą do sprzedaży w drugim etapie.
        </p>
      </section>
    </ListaDzialek>
  );
}
