import Image from 'next/image';

/** O inwestycji: krótko, z prawdziwym zdjęciem brzegu, przy którym leżą działki. */
export default function Wstep() {
  return (
    <section id="inwestycja" className="pb-20 pt-16 md:pb-32 md:pt-24">
      <div className="kontener grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <h2 className="naglowek-l">Las pod domem, woda za rogiem</h2>
          <p className="mt-8 max-w-[58ch] text-lg md:text-xl">
            Osada Słok leży między sosnowym lasem a zalewem, w gminie Bełchatów. Tu się mieszka, odpoczywa albo
            prowadzi interes, a do centrum miasta jest 11 km.
          </p>
          <p className="mt-5 max-w-[58ch] text-igla">
            Zalew leży po zachodniej stronie działek. Dlatego wieczorem słońce zachodzi tu nad wodą.
          </p>
        </div>

        <dl className="self-end lg:col-span-5">
          {[
            ['Plan miejscowy', 'Obowiązuje MPZP, więc wiesz, co możesz zbudować, zanim kupisz.'],
            ['Prąd', 'Podpisane umowy na przyłącza energetyczne z PGE.'],
            ['Woda', 'Warunki przyłączenia do wodociągu wydane przez Urząd Gminy Bełchatów.'],
          ].map(([t, o]) => (
            <div key={t} className="border-t border-sosna/20 py-5">
              <dt className="text-lg font-semibold">{t}</dt>
              <dd className="mt-1 text-igla">{o}</dd>
            </div>
          ))}
          <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-sosna/20 pt-5 font-medium">
            <a href="/mpzp-slok.pdf" target="_blank" rel="noopener noreferrer" className="link">Treść planu (PDF)</a>
            <a href="/mapa-slok-mpzp.pdf" target="_blank" rel="noopener noreferrer" className="link">Mapa planu (PDF)</a>
          </div>
        </dl>
      </div>

      <figure className="kontener mt-14 md:mt-20">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl md:aspect-[21/9]">
          <Image
            src="/slok-linia-brzegowa.webp"
            alt="Brzeg zalewu Słok i las sosnowy koło Bełchatowa, zdjęcie z drona"
            fill
            sizes="(max-width: 1360px) 100vw, 1300px"
            className="object-cover object-[50%_70%]"
          />
        </div>
        <figcaption className="mt-3 text-[15px] text-igla">Brzeg zalewu dziś. Zdjęcie z drona, bez wizualizacji.</figcaption>
      </figure>
    </section>
  );
}
