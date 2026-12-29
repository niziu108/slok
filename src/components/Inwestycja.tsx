import Image from 'next/image';
import Znak from '@/components/Znak';

/** Znak, nazwa, opis i plan miejscowy, a pod spodem cała osada na wizualizacji. */
export default function Inwestycja() {
  return (
    <section id="inwestycja" className="overflow-x-clip bg-mgla">
      <div className="kontener flex flex-col items-center pb-14 pt-20 text-center md:pb-20 md:pt-28">
        <Znak className="wjazd h-36 w-36 md:h-52 md:w-52" />
        <h2 className="wjazd font-evalinor mt-6 text-[clamp(3.4rem,11vw,11rem)] uppercase leading-[0.86] tracking-[-0.03em] md:mt-8">
          Osada Słok
        </h2>
        <p className="wjazd mt-8 max-w-[68ch] text-lg leading-relaxed md:mt-10 md:text-[22px]">
          Oferujemy działki budowlane, inwestycyjne i rekreacyjne z prawem wieczystego użytkowania, położone wśród
          lasów, w bezpośrednim sąsiedztwie zalewu Słok, dla tych, którzy chcą ciszy, przestrzeni i natury, bez
          rezygnacji z wygody. Dla inwestycji podpisane są umowy na przyłącza energetyczne z PGE, a warunki
          przyłączenia do sieci wodociągowej zostały wydane przez Urząd Gminy Bełchatów. Dla terenu obowiązuje
          miejscowy plan zagospodarowania przestrzennego (MPZP).
        </p>
        <div className="wjazd mt-9 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
          <a href="/mpzp-slok.pdf" target="_blank" rel="noopener noreferrer" className="guzik guzik-obrys w-full sm:w-auto">
            Otwórz MPZP (PDF)
          </a>
          <a href="/mapa-slok-mpzp.pdf" target="_blank" rel="noopener noreferrer" className="guzik guzik-obrys w-full sm:w-auto">
            Otwórz mapę MPZP (PDF)
          </a>
        </div>
      </div>
      <div className="relative aspect-square w-full md:aspect-video">
        <Image src="/SLOK1.webp" alt="Osada Słok z lotu ptaka: działki nad zalewem Słok koło Bełchatowa, wizualizacja" fill sizes="(max-width: 768px) 180vw, 100vw" className="object-cover" />
        <div className="absolute inset-x-0 top-0 h-1/5 bg-gradient-to-b from-mgla to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-swit to-transparent" />
      </div>
    </section>
  );
}
