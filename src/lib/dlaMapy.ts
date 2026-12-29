import type { Parcel } from '@/lib/parcels';
import type { DzialkaMapa } from '@/components/MapaDzialek';

/** Do przeglądarki idzie tylko to, czego potrzebuje mapa. */
export const dlaMapy = (parcels: Parcel[]): DzialkaMapa[] =>
  parcels.map((p) => ({
    id: p.id,
    numer: p.numery.join(' + '),
    m2: p.powierzchnia,
    cena: p.status === 'dostepna' ? p.cena : null,
    status: p.status,
    przeznaczenie: p.przeznaczenie,
    las: p.powierzchniaLesna,
  }));
