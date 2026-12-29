import Image from 'next/image';
import Link from 'next/link';
import { formatM2 } from '@/lib/parcelFormat';
import type { Parcel } from '@/lib/parcels';

const zakres = (l: Parcel[]) => {
  const m = l.map((p) => p.powierzchnia);
  return m.length ? `od ${formatM2(Math.min(...m))} do ${formatM2(Math.max(...m))}` : '';
};

/** Co można tu zrobić: dwa domy pokazane dużym zdjęciem, potem opcje dla inwestora. */
export default function Inwestor({ parcels }: { parcels: Parcel[] }) {
  const wolne = parcels.filter((p) => p.status === 'dostepna');
  const dom = wolne.filter((p) => !/usług/i.test(p.przeznaczenie));
  const zLasem = dom.filter((p) => p.powierzchniaLesna).length;
  const mix = wolne.filter((p) => /usług/i.test(p.przeznaczenie));
  const uslugowe = parcels.filter((p) => p.przeznaczenie === 'Zabudowa usługowa' && p.status !== 'sprzedana');

  return (
    <section id="dlainwestora" className="bg-dzien py-20 md:py-32">
      <div className="kontener">
        <h2 className="naglowek-l max-w-[14ch]">Co tu postawisz</h2>

        <div className="mt-12 grid gap-x-8 gap-y-12 md:mt-16 md:grid-cols-12">
          <figure className="md:col-span-7">
            <div className="relative aspect-square overflow-hidden rounded-3xl md:aspect-[5/4]">
              <Image src="/slok-willa-wizualizacja.webp" alt="Nowoczesna willa z basenem wśród sosen, wizualizacja domu na działce w Osadzie Słok" fill sizes="(max-width: 768px) 100vw, 760px" className="object-cover object-[50%_40%]" />
            </div>
            <figcaption className="mt-4">
              <h3 className="text-2xl font-semibold tracking-tight">Dom na cały rok</h3>
              <p className="mt-1 max-w-[52ch] text-igla">
                Działki pod zabudowę jednorodzinną{dom.length > 0 && `, wolne ${zakres(dom)}`}. {zLasem > 0 && `Do ${zLasem} z nich należy też kawałek lasu.`}
              </p>
              <Link href="/dzialki/budowlane" className="link mt-3 inline-block font-medium">Działki budowlane</Link>
            </figcaption>
          </figure>

          <figure className="md:col-span-5 md:mt-28">
            <div className="relative aspect-square overflow-hidden rounded-3xl">
              <Image src="/slok-dom-w-sosnach-wizualizacja.webp" alt="Dom w kształcie stodoły z hamakiem na tarasie, w lesie sosnowym, wizualizacja" fill sizes="(max-width: 768px) 100vw, 540px" className="object-cover" />
            </div>
            <figcaption className="mt-4">
              <h3 className="text-2xl font-semibold tracking-tight">Dom, który na siebie zarabia</h3>
              <p className="mt-1 max-w-[46ch] text-igla">
                Na działkach mieszkaniowo-usługowych połączysz dom z biurem, gabinetem albo wynajmem
                {mix.length > 0 && `. Wolne ${zakres(mix)}`}.
              </p>
              <Link href="/dzialki/uslugowe" className="link mt-3 inline-block font-medium">Działki z usługami</Link>
            </figcaption>
          </figure>
        </div>
        <p className="mt-6 text-[14px] text-igla">Domy na obrazach to wizualizacje, nie gotowe projekty.</p>

        <div className="mt-16 grid gap-10 border-t border-sosna/20 pt-10 md:mt-24 md:grid-cols-3 md:gap-12">
          <div>
            <h3 className="text-xl font-semibold">Usługi i handel</h3>
            <p className="mt-2 text-igla">
              {uslugowe.length > 0 ? `Działki czysto usługowe ${zakres(uslugowe)}.` : 'Działki czysto usługowe.'} Pod
              sklep, biuro albo większy obiekt. Drugi etap, od sierpnia 2027.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-semibold">Rekreacja, 9796 m²</h3>
            <p className="mt-2 text-igla">
              Jedna duża działka rekreacyjno-usługowa w sercu Słoku, pod turystykę i wypoczynek. Drugi etap.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-semibold">Działający ośrodek nad wodą</h3>
            <p className="mt-2 text-igla">Cztery domy, 47 miejsc noclegowych i kamperowisko na 7748 m².</p>
            <Link href="/osrodek" className="link mt-3 inline-block font-medium">Oferta ośrodka</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
