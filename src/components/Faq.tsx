export type Pytanie = { q: string; a: string };

/** Pytania widoczne na stronie i te same w danych strukturalnych. */
export default function Faq({ pytania }: { pytania: Pytanie[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pytania.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
  return (
    <section id="pytania" className="py-20 md:py-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="kontener grid gap-10 lg:grid-cols-12">
        <h2 className="naglowek-l lg:col-span-4">Zanim zadzwonisz</h2>
        <div className="lg:col-span-7 lg:col-start-6">
          {pytania.map((p) => (
            <details key={p.q} className="group border-t border-sosna/20 last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold md:text-xl [&::-webkit-details-marker]:hidden">
                {p.q}
                <span aria-hidden className="text-3xl font-light leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-[62ch] pb-6 text-igla">{p.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
