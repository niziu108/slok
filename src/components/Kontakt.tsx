'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { track } from '@/components/Analytics';
import { formatM2 } from '@/lib/parcelFormat';
import { usun, useZaznaczone } from '@/lib/zaznaczone';

const EMAIL = 'sprzedaz@slok.com.pl';

// Własny endpoint zamiast Formspree: dane osobowe nie wychodzą już
// z przeglądarki do zewnętrznego serwisu w USA.
const KONTAKT_ENDPOINT = '/api/kontakt';

export type DzialkaKontekst = {
  id: string;
  numer: string;     // np. "2138/103 + 2138/192"
  powierzchnia: string; // np. "1347 m²"
  cena?: string;     // np. "235 000 zł" albo undefined
  url: string;       // pełny link do oferty
};

export default function Kontakt({ dzialka, zdjecie = true }: { dzialka?: DzialkaKontekst; zdjecie?: boolean } = {}) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState<string>('');

  // Gdy przychodzimy ze strony działki, wiadomość jest wstępnie wypełniona,
  // a numer i link lecą w ukrytych polach, żeby biuro od razu wiedziało,
  // której działki dotyczy zapytanie.
  const domyslnaWiadomosc = dzialka
    ? `Dzień dobry, proszę o kontakt w sprawie działki nr ${dzialka.numer} (${dzialka.powierzchnia}).`
    : '';

  // Bez konkretnej działki pytamy o te, które klient zaznaczył palikami na mapie.
  const zaznaczone = useZaznaczone();
  const paliki = dzialka ? [] : zaznaczone;
  const [tresc, setTresc] = useState<string | null>(null);
  const wiadomosc =
    tresc ??
    (paliki.length
      ? `Dzień dobry, proszę o kontakt w sprawie działek: ${paliki.map((p) => `${p.numer} (${formatM2(p.m2)})`).join(', ')}.`
      : domyslnaWiadomosc);

  // Anti-spam
  const startedAt = useMemo(() => Date.now(), []);
  const [website, setWebsite] = useState('');

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;

    setStatus('sending');
    setMsg('');

    const form = e.currentTarget;
    const wyczyscForm = () => {
      form.reset();
      setTresc(null);
    };
    const payload = Object.fromEntries(new FormData(form).entries()) as Record<string, any>;

    if (website && website.trim().length > 0) {
      setStatus('ok');
      setMsg('Wiadomość wysłana. Skontaktujemy się z Tobą.');
      wyczyscForm();
      setWebsite('');
      return;
    }

    const elapsed = Date.now() - startedAt;
    if (elapsed < 1200) {
      setStatus('ok');
      setMsg('Wiadomość wysłana. Skontaktujemy się z Tobą.');
      wyczyscForm();
      setWebsite('');
      return;
    }

    const body = {
      firstName: payload.firstName ?? '',
      lastName: payload.lastName ?? '',
      email: payload.email ?? '',
      phone: payload.phone ?? '',
      message: wiadomosc,
      zgoda: payload.consent ? 'TAK' : 'NIE',
      // Kontekst działki (puste, gdy formularz jest ogólny)
      dzialka: dzialka?.numer ?? paliki.map((p) => p.numer).join(', '),
      dzialkaLink: dzialka?.url ?? paliki.map((p) => `https://slok.com.pl/dzialki/${p.id}`).join(' '),
      startedAt,
    };

    try {
      const res = await fetch(KONTAKT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => ({} as any));

      if (res.ok) {
        setStatus('ok');
        setMsg('Wiadomość wysłana. Skontaktujemy się z Tobą.');

        // Konwersja: to jest lead, nie samo wejście na stronę.
        track('generate_lead', {
          method: 'formularz',
          dzialka: dzialka?.numer ?? (paliki.map((p) => p.numer).join(', ') || '(zapytanie ogólne)'),
          strona: typeof window !== 'undefined' ? window.location.pathname : '',
        });

        wyczyscForm();
        setWebsite('');
      } else {
        const nice = data?.error || 'Błąd wysyłki. Spróbuj ponownie.';
        setStatus('err');
        setMsg(nice);
      }
    } catch {
      setStatus('err');
      setMsg('Błąd sieci. Spróbuj ponownie.');
    }
  };

  const pole = 'mt-1.5 w-full rounded-xl border-[1.5px] border-white/25 bg-white/10 px-4 py-3 text-white outline-none transition-colors placeholder:text-white/50 focus:border-kora-jasna';
  const etykieta = 'block text-[15px] font-medium';

  return (
    <section id={dzialka ? 'zapytaj' : 'kontakt'} className="relative bg-zmierzch text-white">
      {/* Na podstronach zmierzch zaczyna się od zdjęcia; na głównej prowadzi do niego scena „Wieczorem". */}
      {zdjecie && (
        <div className="relative h-[42vw] max-h-[460px] min-h-[220px]">
          <Image src="/slok-zachod-slonca.webp" alt="Zachód słońca nad zalewem Słok" fill sizes="100vw" className="object-cover object-[50%_30%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-zmierzch to-transparent to-70%" />
        </div>
      )}

      <div className={`kontener grid gap-14 pb-24 lg:grid-cols-12 lg:gap-16 ${zdjecie ? 'pt-6' : 'pt-20 md:pt-28'}`}>
        <div className="lg:col-span-5">
          <h2 className="naglowek-l">{dzialka ? 'Zapytaj o tę działkę' : 'Przyjedź, zanim zajdzie słońce'}</h2>
          <p className="mt-6 max-w-[44ch] text-lg text-white/80">
            Najlepiej zobaczyć to miejsce na własne oczy. Zadzwoń i umów się na działkach albo napisz, czego szukasz.
          </p>

          <div className="mt-10 space-y-6">
            {[
              { osoba: 'Paula Matuszewska', tel: '519770923', ladnie: '519 770 923' },
              { osoba: 'Marcin Rzepecki', tel: '605821596', ladnie: '605 821 596' },
            ].map((o) => (
              <a
                key={o.tel}
                href={`tel:+48${o.tel}`}
                onClick={() => track('click_to_call', { numer: o.tel, osoba: o.osoba, dzialka: dzialka?.numer ?? '' })}
                className="block w-fit transition-colors hover:text-luna"
              >
                <span className="block text-white/75">{o.osoba}</span>
                <span className="block text-[34px] font-semibold leading-tight tracking-tight tabular-nums md:text-[42px]">{o.ladnie}</span>
              </a>
            ))}
            <a
              href={`mailto:${EMAIL}`}
              onClick={() => track('click_to_email', { adres: EMAIL, dzialka: dzialka?.numer ?? '' })}
              className="block w-fit text-lg underline decoration-kora-jasna underline-offset-4 hover:text-luna"
            >
              {EMAIL}
            </a>
            <p className="text-[15px] text-white/75">Sprzedaż na fakturę, 23% VAT.</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          <div className="hidden" aria-hidden="true">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>

          {dzialka && (
            <p className="rounded-xl bg-white/10 px-4 py-3 tabular-nums sm:col-span-2">
              <strong>Działka {dzialka.numer}</strong>, {dzialka.powierzchnia}
              {dzialka.cena && `, ${dzialka.cena}`}
            </p>
          )}

          {paliki.length > 0 && (
            <div className="sm:col-span-2">
              <div className={etykieta}>Pytasz o działki</div>
              <ul className="mt-2 flex flex-wrap gap-2">
                {paliki.map((p) => (
                  <li key={p.id} className="flex items-center rounded-full bg-kora pl-4 text-[15px] tabular-nums">
                    {p.numer}, {formatM2(p.m2)}
                    <button type="button" onClick={() => usun(p.id)} aria-label={`Usuń działkę ${p.numer} z zapytania`} className="grid h-11 w-11 place-items-center text-xl leading-none">
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <label className={etykieta}>
            Imię
            <input name="firstName" required autoComplete="given-name" className={pole} />
          </label>
          <label className={etykieta}>
            Nazwisko
            <input name="lastName" required autoComplete="family-name" className={pole} />
          </label>
          <label className={etykieta}>
            E-mail
            <input name="email" type="email" required autoComplete="email" className={pole} />
          </label>
          <label className={etykieta}>
            Telefon <span className="font-normal text-white/70">(nieobowiązkowo)</span>
            <input name="phone" type="tel" autoComplete="tel" className={pole} />
          </label>
          <label className={`${etykieta} sm:col-span-2`}>
            Wiadomość
            <textarea name="message" required rows={4} value={wiadomosc} onChange={(e) => setTresc(e.target.value)} placeholder="Czego szukasz? Kiedy możesz przyjechać?" className={`${pole} resize-y`} />
          </label>

          <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-snug sm:col-span-2">
            <input name="consent" type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-kora-jasna" />
            <span>
              Wyrażam zgodę na przetwarzanie moich danych osobowych w celu udzielenia odpowiedzi na zapytanie i
              przedstawienia oferty (wymagane).
            </span>
          </label>

          <p className="text-[13px] leading-relaxed text-white/70 sm:col-span-2">
            Administratorem danych jest Słok Sp. z o.o., Słok, 97-400 Bełchatów. Dane przetwarzamy wyłącznie w celu
            obsługi zapytania. Podanie danych jest dobrowolne, ale niezbędne, aby odpowiedzieć. Masz prawo dostępu do
            danych, ich sprostowania, usunięcia oraz wycofania zgody w dowolnym momencie, pisząc na {EMAIL}. Szczegóły
            w <Link href="/polityka-prywatnosci" className="underline underline-offset-2">Polityce prywatności</Link>.
          </p>

          <div className="sm:col-span-2">
            <button type="submit" disabled={status === 'sending'} className="guzik guzik-kora w-full disabled:opacity-60 sm:w-auto sm:!px-10">
              {status === 'sending' ? 'Wysyłanie...' : 'Wyślij zapytanie'}
            </button>
            <p role="status" className="mt-4 empty:hidden">
              {msg}
              {status === 'err' && ` Możesz też napisać na ${EMAIL}.`}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
