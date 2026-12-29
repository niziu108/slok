'use client';

import { useSyncExternalStore } from 'react';

/** Działki zaznaczone przez klienta na mapie. Zostają w jego przeglądarce
 *  (localStorage), niczego nie wysyłamy, dopóki sam nie wyśle formularza. */
export type Zaznaczona = {
  id: string;
  numer: string;
  m2: number;
  cena: number | null;
};

const KLUCZ = 'slok:zaznaczone';
const PUSTE: Zaznaczona[] = [];

let stan: Zaznaczona[] | null = null;
const sluchacze = new Set<() => void>();

function wczytaj(): Zaznaczona[] {
  if (stan) return stan;
  try {
    const v = JSON.parse(localStorage.getItem(KLUCZ) || '[]');
    stan = Array.isArray(v)
      ? v.filter((x) => typeof x?.id === 'string' && typeof x?.numer === 'string' && typeof x?.m2 === 'number')
      : [];
  } catch {
    stan = [];
  }
  return stan;
}

function zapisz(next: Zaznaczona[]) {
  stan = next;
  try {
    localStorage.setItem(KLUCZ, JSON.stringify(next));
  } catch {
    /* tryb prywatny: zaznaczenie działa do zamknięcia karty */
  }
  sluchacze.forEach((f) => f());
}

export function przelacz(d: Zaznaczona) {
  const s = wczytaj();
  zapisz(s.some((x) => x.id === d.id) ? s.filter((x) => x.id !== d.id) : [...s, d]);
}

export function usun(id: string) {
  zapisz(wczytaj().filter((x) => x.id !== id));
}

export function wyczysc() {
  zapisz([]);
}

export function useZaznaczone(): Zaznaczona[] {
  return useSyncExternalStore(
    (f) => {
      sluchacze.add(f);
      return () => sluchacze.delete(f);
    },
    wczytaj,
    () => PUSTE
  );
}
