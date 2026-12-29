'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';

/** Dzień nad zalewem: przewijanie przesuwa słońce po niebie, a kadry zmieniają się razem z nim. */
const SCENY = [
  { pora: 'Rano', tekst: 'Kawa na tarasie, zanim wstanie reszta domu. Słychać tylko las.', img: '/slok-woda-miedzy-sosnami.webp', alt: 'Zalew Słok widoczny między pniami sosen' },
  { pora: 'W południe', tekst: 'Rower albo rolki. Ścieżki zaczynają się kilometr od działek, a droga biegnie przez las.', img: '/slok-droga-w-lesie.webp', alt: 'Asfaltowa droga przez las sosnowy w okolicy Słoku' },
  { pora: 'Po pracy', tekst: 'Z Bełchatowa jedziesz kilkanaście minut. Potem już tylko spacer brzegiem.', img: '/slok-spacer-nad-zalewem.webp', alt: 'Spacer ścieżką wzdłuż brzegu zalewu Słok' },
  { pora: 'Wieczorem', tekst: 'Słońce schodzi prosto do wody. Z działek masz do brzegu parę kroków.', img: '/slok-zachod-slonca.webp', alt: 'Zachód słońca nad zalewem Słok, na wodzie łódka' },
];

function Scena({ i, p, s }: { i: number; p: MotionValue<number>; s: (typeof SCENY)[number] }) {
  const n = SCENY.length;
  const a = i / n;
  const b = (i + 1) / n;
  const m = 0.035;
  // Pierwsza scena jest widoczna od razu, ostatnia zostaje do końca.
  const zdjecie = useTransform(p, [a - m, a + m], [i === 0 ? 1 : 0, 1]);
  const tekst = useTransform(p, [a, a + m, b - m, b], [i === 0 ? 1 : 0, 1, 1, i === n - 1 ? 1 : 0]);
  const skala = useTransform(p, [a - m, b + m], [1.08, 1]);

  return (
    <>
      <motion.div className="absolute inset-0" style={{ opacity: zdjecie, zIndex: i }}>
        <motion.div className="absolute inset-0" style={{ scale: skala }}>
          <Image src={s.img} alt={s.alt} fill sizes="100vw" className="object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1f1b]/85 via-[#0d1f1b]/25 via-45% to-transparent" />
      </motion.div>
      <motion.div className="kontener absolute inset-x-0 bottom-28 z-10 text-white md:bottom-24" style={{ opacity: tekst }}>
        <h3 className="naglowek-xl">{s.pora}</h3>
        <p className="mt-4 max-w-[40ch] text-lg leading-snug md:text-2xl">{s.tekst}</p>
      </motion.div>
    </>
  );
}

export default function Dzien() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const left = useTransform(p, [0, 1], ['6%', '90%']);
  const top = useTransform(p, [0, 0.25, 0.5, 0.75, 0.9], ['38%', '17%', '11%', '12%', '30%']);
  const kolor = useTransform(p, [0, 0.3, 0.65, 0.85], ['#ffe3b8', '#fffbe8', '#ffe9b5', '#ff9d4d']);
  // W ostatnim kadrze świeci już prawdziwe słońce ze zdjęcia.
  const widac = useTransform(p, [0, 0.72, 0.8], [0.95, 0.95, 0]);

  return (
    <section ref={ref} aria-label="Dzień nad zalewem Słok" className="relative h-[360svh] bg-sosna">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {SCENY.map((s, i) => (
          <Scena key={s.pora} i={i} p={p} s={s} />
        ))}
        <motion.div
          aria-hidden
          className="absolute z-[9] -ml-8 mix-blend-screen h-16 w-16 rounded-full blur-[2px] md:-ml-12 md:h-24 md:w-24"
          style={{ left, top, backgroundColor: kolor, opacity: widac, boxShadow: '0 0 90px 45px rgba(255,236,190,.55)' }}
        />
        <div className="absolute inset-x-0 bottom-0 z-[9] h-24 bg-gradient-to-t from-zmierzch to-transparent" />
      </div>
    </section>
  );
}
