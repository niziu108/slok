import Image from 'next/image';

export default function OSloku() {
  return (
    <section id="osada" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-sosna text-white">
      <Image src="/osloku.webp" alt="Las sosnowy w Słoku z lotu ptaka" fill sizes="(max-width: 768px) 180vw, 100vw" className="object-cover" />
      <div className="absolute inset-0 bg-[#0d2a24]/65" />
      <div className="kontener relative py-24 text-center">
        <h2 className="wjazd naglowek-l">Przyszłość ma swoje miejsce</h2>
        <p className="wjazd mx-auto mt-6 max-w-[66ch] text-lg leading-relaxed text-white/90 md:mt-8 md:text-[22px]">
          Zainspirowani naturą i przyszłością, tworzymy miejsce, które stanie się nowym symbolem samowystarczalnego
          życia. Sołectwo Słok to przestrzeń w bezpośrednim sąsiedztwie lasów iglastych i zbiornika wodnego,
          zaprojektowana jako zwarte, autonomiczne osiedle XXI wieku. Kameralne, lecz bogate w miejsca sprzyjające
          społecznym relacjom. Przestrzenie wspólne i rekreacyjne, wszystko to w harmonii z naturą i człowiekiem.
        </p>
      </div>
    </section>
  );
}
