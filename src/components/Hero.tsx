'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '@/components/Analytics';

export default function Hero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const vidRef = useRef<HTMLVideoElement>(null);

  // AUDIO (narracja o inwestycji)
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const onTime = () => {
    const a = audioRef.current;
    if (!a) return;
    setProgress(a.currentTime || 0);
  };

  const onLoaded = () => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.5;
    setDuration(a.duration || 0);
  };

  const seek = (sec: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = Math.min(duration, Math.max(0, sec));
    setProgress(a.currentTime);
  };

  // Film ma chodzić w kółko, bez przerwy.
  //
  // Dwie rzeczy stoją temu na drodze. Po pierwsze, sam atrybut autoPlay bywa
  // ignorowany na iOS i w Chrome na Androidzie, więc play() trzeba wywołać z kodu.
  // Po drugie, przeglądarka pauzuje wideo za każdym razem, gdy karta idzie w tło,
  // gdy użytkownik przełączy aplikację albo przy oszczędzaniu energii, i sama go
  // potem nie wznawia.
  //
  // Żadna kontrolka na stronie nie zatrzymuje tego filmu, więc KAŻDA pauza jest
  // niepożądana i zawsze próbujemy wznowić. Wznawiamy tylko przy widocznej karcie,
  // bo w tle przeglądarka i tak odrzuci play(). Gdy autoplay jest zablokowany
  // systemowo (tryb niskiego zużycia energii na iPhonie), zostaje plakat.
  useEffect(() => {
    const v = vidRef.current;
    if (!v) return;

    // iOS odtworzy bez gestu użytkownika tylko materiał wyciszony.
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');

    const resume = () => {
      if (!v.paused) return;
      if (document.visibilityState !== 'visible') return;
      const p = v.play();
      if (p && typeof p.then === 'function') p.catch(() => { /* czekamy na gest */ });
    };

    resume();

    // Nasłuch zostaje na stałe: film musi wrócić po każdym powrocie do karty,
    // nie tylko za pierwszym razem.
    document.addEventListener('visibilitychange', resume);
    document.addEventListener('touchstart', resume, { passive: true });
    document.addEventListener('click', resume);
    window.addEventListener('scroll', resume, { passive: true });
    v.addEventListener('pause', resume);
    v.addEventListener('stalled', resume);

    // Siatka bezpieczeństwa na wypadek pauzy, która nie wyemitowała zdarzenia.
    const tick = setInterval(resume, 3000);

    return () => {
      document.removeEventListener('visibilitychange', resume);
      document.removeEventListener('touchstart', resume);
      document.removeEventListener('click', resume);
      window.removeEventListener('scroll', resume);
      v.removeEventListener('pause', resume);
      v.removeEventListener('stalled', resume);
      clearInterval(tick);
    };
  }, []);

  // dopasowanie wideo (cover bez zniekształceń)
  useEffect(() => {
    const wrap = wrapRef.current;
    const vid = vidRef.current;
    if (!wrap || !vid) return;

    const FIT = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      const arWrap = w / h;
      const arVid = 16 / 9;

      if (arWrap < arVid) {
        vid.style.height = `${h}px`;
        vid.style.width = `${h * arVid}px`;
      } else {
        vid.style.width = `${w}px`;
        vid.style.height = `${w / arVid}px`;
      }

      vid.style.position = 'absolute';
      vid.style.top = '50%';
      vid.style.left = '50%';
      vid.style.transform = 'translate(-50%, -50%)';
    };

    const ro = new ResizeObserver(FIT);
    ro.observe(wrap);
    (window as any).visualViewport?.addEventListener('resize', FIT);
    FIT();

    return () => {
      ro.disconnect();
      (window as any).visualViewport?.removeEventListener('resize', FIT);
    };
  }, []);

  const mmss = (s: number) => {
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return `${m}:${String(r).padStart(2, '0')}`;
  };

  return (
    <div ref={wrapRef} className="relative min-h-[100svh] overflow-hidden bg-sosna text-white">
      <video
        ref={vidRef}
        src="/video/film-hd.mp4"
        poster="/hero-poster-hd.webp"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        className="pointer-events-none max-w-none"
        style={{ objectFit: 'cover', objectPosition: 'center' }}
        aria-hidden="true"
      />

      {/* Film jest bohaterem: cień leży tylko pod menu i pod tekstem na dole. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(10,28,24,.45) 0, rgba(10,28,24,0) 140px), linear-gradient(to top, rgba(10,28,24,.78) 0%, rgba(10,28,24,.42) 34%, rgba(10,28,24,0) 62%)',
        }}
      />

      <audio
        ref={audioRef}
        src="/slok.mp3"
        preload="none"
        onTimeUpdate={onTime}
        onLoadedMetadata={onLoaded}
        onEnded={() => setPlaying(false)}
      />

      <div className="kontener relative z-10 flex min-h-[100svh] flex-col justify-end pb-24 pt-28 md:pb-32">
        <h1 className="naglowek-xl" style={{ textShadow: '0 2px 34px rgba(10,28,24,.75), 0 1px 5px rgba(10,28,24,.4)' }}>
          Działki nad <br className="hidden sm:block" />
          zalewem Słok
        </h1>

        <div className="mt-6 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="max-w-[34ch] text-lg leading-snug md:text-[22px]">
              Sosny za domem, woda na końcu ścieżki. Działki budowlane i usługowe 9 km od Bełchatowa.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#mapa" className="guzik guzik-kora">Zaznacz swoją działkę</a>
              <a
                href="tel:+48519770923"
                onClick={() => track('click_to_call', { numer: '519770923', osoba: 'hero' })}
                className="guzik guzik-jasny"
              >
                Umów się na spacer
              </a>
            </div>
          </div>

          {/* Narracja o Osadzie */}
          <div className="flex w-full max-w-sm items-center gap-4">
            <button
              onClick={togglePlay}
              aria-label={playing ? 'Zatrzymaj nagranie o Osadzie' : 'Odtwórz nagranie o Osadzie'}
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-sosna transition-colors hover:bg-luna"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M8 5v14l11-7z'} />
              </svg>
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between text-[15px]">
                <span>Posłuchaj o Osadzie</span>
                {duration > 0 && <span className="tabular-nums">{mmss(progress)} / {mmss(duration)}</span>}
              </div>
              {(playing || progress > 0) && (
                <input
                  type="range"
                  min={0}
                  max={Math.max(duration, 0.01)}
                  step={0.1}
                  value={progress}
                  onChange={(e) => seek(parseFloat(e.target.value))}
                  className="mt-1 w-full cursor-pointer accent-kora-jasna"
                  aria-label="Przewijanie nagrania"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fale z logo: film kończy się taflą wody, z której wychodzi strona. */}
      <div className="absolute inset-x-0 -bottom-px h-14 overflow-hidden md:h-20" aria-hidden>
        <svg viewBox="0 0 2400 80" preserveAspectRatio="none" className="fala fala-wolna absolute bottom-0 h-full w-[200%] max-w-none opacity-45">
          <path d={FALA} fill="#edf2f0" transform="translate(0 -14)" />
          <rect y="60" width="2400" height="20" fill="#edf2f0" />
        </svg>
        <svg viewBox="0 0 2400 80" preserveAspectRatio="none" className="fala absolute bottom-0 h-[78%] w-[200%] max-w-none">
          <path d={FALA} fill="#edf2f0" />
        </svg>
      </div>
    </div>
  );
}

const FALA = `M0 40 ${Array.from({ length: 12 }, (_, i) => `Q${i * 200 + 50} 8 ${i * 200 + 100} 36 T${i * 200 + 200} 40`).join(' ')} V80H0Z`;
