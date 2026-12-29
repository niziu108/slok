'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { loadGA } from '@/components/Analytics';
import { readConsent, writeConsent } from '@/lib/cookieConsent';

export default function CookieBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Pytamy tylko, gdy użytkownik nie podjął jeszcze decyzji.
    if (readConsent() === null) setVisible(true);

    // Wycofanie zgody ze stopki: pokaż pasek ponownie bez przeładowania strony.
    const onRevoke = () => setVisible(true);
    window.addEventListener('slok:cookies-revoked', onRevoke);
    return () => window.removeEventListener('slok:cookies-revoked', onRevoke);
  }, []);

  // Pasek zaznaczonych działek siada nad tym paskiem, zamiast się pod nim chować.
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!visible || !el) return;
    const ro = new ResizeObserver(() => root.style.setProperty('--cookie-h', `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--cookie-h');
    };
  }, [visible]);

  const accept = () => {
    writeConsent('granted');
    setVisible(false);
    loadGA();
  };

  const reject = () => {
    writeConsent('denied');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Zgoda na pliki cookie"
      className="fixed inset-x-0 bottom-0 z-[55] border-t border-sosna/15 bg-dzien text-sosna"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
        <p className="flex-1 text-[14px] leading-snug">
          Używamy plików cookie do analizy ruchu, aby wiedzieć, co poprawiać. To dobrowolne, strona
          działa tak samo bez nich. Więcej w{' '}
          <Link href="/polityka-prywatnosci" className="underline underline-offset-2">
            Polityce prywatności
          </Link>
          .
        </p>

        {/* Odmowa musi być tak samo łatwa jak zgoda: te same rozmiary i waga. */}
        <div className="flex shrink-0 gap-2">
          <button
            onClick={reject}
            className="h-11 flex-1 rounded-full border border-sosna px-5 text-[14px] font-medium transition hover:bg-sosna/10 sm:flex-none"
          >
            Odrzuć
          </button>
          <button
            onClick={accept}
            className="h-11 flex-1 rounded-full bg-sosna px-5 text-[14px] font-medium text-white transition hover:bg-[#1d4a41] sm:flex-none"
          >
            Akceptuję
          </button>
        </div>
      </div>
    </div>
  );
}
