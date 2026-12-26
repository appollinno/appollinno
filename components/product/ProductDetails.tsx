import { RoastMeter } from "@/components/ui/RoastMeter";
import type { Product } from "@/lib/types";

export function ProductDetails({ product }: { product: Product }) {
  const [low, high] = product.origin.altitudeMeters;
  const origin = [
    { term: "Country", detail: product.origin.country },
    { term: "Region", detail: product.origin.region },
    { term: "Farm / Cooperative", detail: product.origin.farmOrCooperative },
    { term: "Altitude", detail: `${low}–${high}m` },
    { term: "Process", detail: product.process },
  ];

  return (
    <>
      <section className="mt-20 bg-surface md:mt-28">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <h2 className="font-semibold text-accent">Tasting Notes</h2>
          <ul className="mt-4 flex flex-wrap gap-x-[0.35em] font-display text-4xl leading-[1.05] tracking-tight-display md:text-7xl">
            {product.tastingNotes.map((note, i) => (
              <li key={note}>
                {note}
                {i < product.tastingNotes.length - 1 && ","}
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-2xl text-lg leading-relaxed">{product.description}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-16 px-5 py-20 md:grid-cols-2 md:px-8 md:py-28">
        <div>
          <h2 className="font-display text-3xl tracking-tight-display">Origin</h2>
          <dl className="mt-6 border-t border-border">
            {origin.map((row) => (
              <div key={row.term} className="flex justify-between gap-6 border-b border-border py-3.5">
                <dt className="text-foreground-muted">{row.term}</dt>
                <dd className="data-figures text-right font-medium">{row.detail}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-6 border-b border-border py-3.5">
              <dt className="text-foreground-muted">Roast Level</dt>
              <dd>
                <RoastMeter level={product.roastLevel} />
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h2 className="font-display text-3xl tracking-tight-display">Brewing Recommendations</h2>
          <table className="mt-6 w-full border-t border-border text-left">
            <thead className="sr-only">
              <tr>
                <th>Method</th>
                <th>Ratio</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {product.brewingRecommendations.map((rec) => (
                <tr key={rec.method} className="border-b border-border">
                  <th scope="row" className="py-5 pr-4 font-medium">
                    {rec.method}
                  </th>
                  <td className="data-figures py-5 pr-4 font-display text-3xl">{rec.ratio}</td>
                  <td className="data-figures py-5 text-right text-foreground-muted">
                    {rec.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
