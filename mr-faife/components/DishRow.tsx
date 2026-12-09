import Image from "next/image";
import { type Dish, formatPrice } from "@/data/menu";

export function DishRow({ dish }: { dish: Dish }) {
  return (
    <li className="flex gap-4 border-b border-bone-line py-5 last:border-0">
      {dish.img ? (
        <Image
          src={dish.img}
          alt={dish.name}
          width={96}
          height={96}
          sizes="96px"
          className="h-20 w-20 flex-none rounded-xl object-cover sm:h-24 sm:w-24"
        />
      ) : null}

      <div className="min-w-0 flex-1">
        {/* never wrap the price onto its own line: with a photo beside it the
            row is narrow, and a dropped price breaks the column the eye reads
            down. The name wraps instead. */}
        <div className="flex items-baseline justify-between gap-x-3">
          <h4 className="min-w-0 font-sans text-base font-semibold sm:text-lg">{dish.name}</h4>
          {/* dotted leader keeps the price readable at any width */}
          <span
            aria-hidden
            className="mx-2 hidden h-px flex-1 self-center border-b border-dotted border-bone-line sm:block"
          />
          <p className="flex-none whitespace-nowrap font-sans text-base font-semibold text-ember-ink">
            {formatPrice(dish)}
          </p>
        </div>
        {dish.desc ? (
          <p className="mt-1.5 text-sm leading-relaxed text-muted-bone">{dish.desc}</p>
        ) : null}
      </div>
    </li>
  );
}
