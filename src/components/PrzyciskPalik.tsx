'use client';

import { track } from '@/components/Analytics';
import { przelacz, useZaznaczone, type Zaznaczona } from '@/lib/zaznaczone';

export default function PrzyciskPalik({ dzialka }: { dzialka: Zaznaczona }) {
  const jest = useZaznaczone().some((z) => z.id === dzialka.id);
  return (
    <button
      onClick={() => {
        track(jest ? 'odznacz_dzialke' : 'zaznacz_dzialke', { dzialka: dzialka.id });
        przelacz(dzialka);
      }}
      aria-pressed={jest}
      className="guzik guzik-obrys"
    >
      {jest ? 'Wyjmij palik' : 'Wbij palik i szukaj dalej'}
    </button>
  );
}
