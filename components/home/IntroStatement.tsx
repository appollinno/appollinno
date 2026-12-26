const STATS = [
  { value: "12", label: "Origin Countries" },
  { value: "2019", label: "Roasting Since" },
  { value: "48hr", label: "Roast-to-Ship" },
  { value: "100%", label: "Direct Trade Lots" },
];

export function IntroStatement() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <div className="grid gap-12 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-7">
          <p className="micro-label text-accent">The Ten Minutes</p>
          <p className="mt-6 font-display text-2xl leading-snug tracking-tight-display md:text-[2.5rem] md:leading-[1.15]">
            Appollo exists for the ten minutes a day that are entirely yours —
            the kettle warming, the grinder humming, the first sip that actually
            wakes you up. We obsess over sourcing and roasting so that moment is
            worth protecting.
          </p>
        </div>

        {/* Stats as a logbook column rather than a centred row: the rules do
            the aligning, and tabular figures keep the numbers in a column. */}
        <dl className="md:col-span-4 md:col-start-9 md:self-end">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex items-baseline justify-between gap-6 border-t border-border py-4 last:border-b"
            >
              <dt className="micro-label text-foreground-muted">
                {stat.label}
              </dt>
              <dd className="data-figures font-display text-2xl text-primary">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
