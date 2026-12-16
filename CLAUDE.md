@AGENTS.md

# Design system rules (for Figma → code with the Figma MCP)

> **Scope note.** This repo is **Appollo Coffee Shop**, a specialty-coffee e-commerce
> storefront. It is not an "ABCE Consultant website". These rules describe the code
> as it is. If an ABCE site is a separate project, it needs its own analysis.
>
> **Next.js 16.4 warning (from AGENTS.md).** Read the matching guide in
> `node_modules/next/dist/docs/` before writing Next.js code. `node_modules` was not
> installed when this file was written, so Next behaviour below comes from
> `next.config.ts` and `docs/ARCHITECTURE.md`, not from the Next docs. Run `npm ci` first.

## 1. Token definitions

**All tokens live in one file: `app/globals.css`.** There is no `tailwind.config.*`
(Tailwind v4). There is no JSON/Style Dictionary pipeline and no token transformer.
Tokens are plain CSS custom properties exposed to Tailwind via `@theme inline`.

Three layers, in order:

```css
/* 1. Brand palette (raw values) — :root */
--ivory: #f4efe5;  --cream: #e9ddcb;  --caramel: #b87945;
--caramel-deep: #855328;  /* caramel for TEXT on light bg (~5.6:1 on ivory) */
--coffee: #70452e;  --espresso: #3b241b;  --charcoal: #191715;

/* 2. Semantic tokens (light) — :root; dark overrides in :root[data-theme="dark"]
      and in @media (prefers-color-scheme: dark) :root:not([data-theme="light"]) */
--background: var(--ivory);        --surface: var(--cream);
--foreground: var(--espresso);     --foreground-muted: color-mix(in srgb, var(--espresso) 70%, transparent);
--primary: var(--coffee);          --primary-foreground: var(--ivory);
--accent: var(--caramel-deep);     --accent-foreground: var(--charcoal);
--border: color-mix(in srgb, var(--espresso) 14%, transparent);
--ring: var(--caramel);            --radius: 0.25rem;

/* 3. Tailwind exposure — @theme inline */
--color-background: var(--background);  /* → bg-background, text-background … */
--color-ivory: var(--ivory);            /* → bg-ivory, text-cream, bg-charcoal … */
--font-display: var(--font-fraunces);   /* → font-display */
--font-sans: var(--font-inter);         /* → font-sans */
--radius-ds: var(--radius);
```

**Figma variable → code mapping**

| Figma intent | CSS variable | Tailwind utility | Light value |
|---|---|---|---|
| Page background | `--background` | `bg-background` | `#f4efe5` |
| Card / panel fill | `--surface` | `bg-surface` | `#e9ddcb` |
| Body text | `--foreground` | `text-foreground` | `#3b241b` |
| Secondary text | `--foreground-muted` | `text-foreground-muted` | espresso 70% |
| Primary button fill | `--primary` / `--primary-foreground` | `bg-primary text-primary-foreground` | `#70452e` / `#f4efe5` |
| Accent text, eyebrow, badge | `--accent` | `text-accent`, `bg-accent` | `#855328` |
| Hairlines | `--border` | `border-border` | espresso 14% |
| Focus ring | `--ring` | global `:focus-visible` | `#b87945` |
| Dark hero/footer surfaces | raw palette | `bg-charcoal text-cream` | `#191715` / `#e9ddcb` |

**Token rules**
- Prefer **semantic** utilities (`bg-background`, `text-foreground-muted`, `border-border`).
  Today ~336 semantic uses vs ~78 raw palette uses. Raw palette utilities (`bg-charcoal`,
  `text-cream`, `text-caramel`) are for always-dark areas (hero, footer, badges) and
  do **not** flip in dark mode.
- **Never hardcode hex/rgb in components.** The only literal in `.tsx` is
  `themeColor: "#3B241B"` in `app/layout.tsx`. A new Figma color becomes a new CSS variable
  in `globals.css` first, then a `--color-*` line in `@theme inline`.
- **Contrast rule:** use `text-accent` (caramel-deep) for accent *text* on ivory/cream. Plain
  `caramel` is ~3.1:1, which is fine for icons and graphics but fails AA for text. Do not
  recolor accent text to `caramel` on light backgrounds. `tests/e2e/contrast.spec.ts` and
  axe tests enforce this.
- Dark-mode tokens exist, but **no UI toggles `data-theme`**. Design against light unless
  told otherwise.
- `--radius-ds` is declared but unused. The design is **square-cornered**. Only
  `rounded-full` (badges, dots) and `rounded-none` appear. Do not add radius from Figma
  unless the design system changes.

**Typography** (`next/font/google` in `app/layout.tsx`: Fraunces for display with `opsz/SOFT/WONK` axes, Inter for body)

| Role | Classes |
|---|---|
| Page H1 | `font-display text-4xl md:text-5xl tracking-tight-display` |
| Section H2 | `font-display text-3xl md:text-4xl tracking-tight-display` |
| Hero H1 | `font-display text-[14vw] leading-[0.9] sm:text-[11vw] md:text-[8vw] lg:text-[7rem]` |
| Eyebrow | `text-sm font-semibold uppercase tracking-[0.2em] text-accent` |
| Body / lede | `text-foreground-muted` (default size) |
| Card title / price | `font-display text-lg leading-tight` / `font-display text-base` |
| Badge / label | `text-[11px] font-semibold uppercase tracking-wide` |

`tracking-tight-display` (`-0.02em`) is a custom utility in `globals.css`. `.font-display`
is also defined there as a plain class.

## 2. Component library

- **Location:** `components/<domain>/Name.tsx`, one component per file, **named exports**,
  PascalCase. Domains: `home/ shop/ product/ cart/ account/ admin/ auth/ layout/ journal/
  story/ contact/ providers/ seo/ icons/ ui/`.
- **Only one true primitive exists:** `components/ui/Button.tsx` (variants `primary |
  secondary | ghost`, sizes `md | lg`; renders `next/link` when `href` is given, else
  `<button>`). Everything else is a domain component. There is **no Storybook, no
  component docs, no Code Connect mapping** (verified: none in the repo).
- **Pattern:** props interface above the component, `className` merged with `cn()`:

```tsx
import { cn } from "@/lib/utils";            // cn = clsx ONLY, no tailwind-merge
export function StoryBlock({ eyebrow, title, image, reverse, priority = false }: StoryBlockProps) { … }
```

- **Server by default; `"use client"` only for state, effects or Framer Motion**
  (31 of 61 `.tsx` files are client). Pages in `app/**/page.tsx` stay server components and
  pass plain data (`products`, `image`) down as props.
- **`cn()` does not dedupe conflicting Tailwind classes** (no `tailwind-merge`). Overriding a
  Button variant via `className` depends on CSS order. The one existing workaround is `!`
  prefixes in `Hero.tsx`. For a recurring new look, add a **variant** to `Button` instead.
- **Reuse before creating:** buttons → `Button`; money → `formatPrice(cents)`; slugs →
  `slugify`; images → `img()` (see §4).
- Map Figma frames to section components in `components/home/*` (Hero, IntroStatement,
  FeaturedCollection, BestSellers, CraftsmanshipStory, BrewingExperience, Testimonials,
  NewsletterSection) and compose them in `app/page.tsx`.

## 3. Frameworks and libraries

| Concern | Choice |
|---|---|
| Framework | Next.js **16.4.6**, App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true` |
| UI | React **19.3**, TypeScript (strict, path alias `@/*` → repo root) |
| Styling | Tailwind CSS **4.3.3** via `@tailwindcss/turbopack` (CSS rule in `next.config.ts`) |
| Motion | `framer-motion` (always gated by `useReducedMotion()`) |
| Icons | `lucide-react` + custom SVGs |
| Client state | `zustand` (+ `persist`): `lib/store/cart.ts`, `lib/store/saved.ts` |
| Class merge | `clsx` only |
| Tests | Vitest (unit, `tests/unit`), Playwright + `@axe-core/playwright` (e2e, `tests/e2e`), Lighthouse |
| Lint | ESLint 9 flat config, `eslint-config-next` (core-web-vitals + typescript) |
| CI | `.github/workflows/ci.yml`: lint → `tsc --noEmit` → unit → build → Playwright (Node 22) |
| Hosting | Vercel (see `docs/DEPLOYMENT.md`) |

`embla-carousel-react` is in `package.json` but **not imported anywhere**.

## 4. Asset management

- **Images are self-hosted** in `public/images/commons/` (Wikimedia Commons, CC-licensed).
  No hotlinking, no remote image config (`next.config.ts` has no `images`/`remotePatterns`,
  so remote URLs would fail in `next/image` until configured). **No CDN configuration** in the repo.
- **Reference images through `lib/data/images.ts`**, never by raw path in a component:

```ts
import { img } from "@/lib/data/images";
<Hero image={img("plantation", 2, "Sunlit coffee farm terraces at golden hour")} />
// img(category, index, alt) → { url: "/images/commons/….jpg", alt }
```

  Categories: `beans_closeup cherries plantation roasting coffeeplant frenchpress barista latte
  pourover dripcoffee packaging cafe`. The file header says *auto-generated, do not hand-edit*,
  but the generator (`scripts/fetch-commons-images`) is **not committed**, so hand edits are the
  only way today.
- **Every image needs a license record** (author, license, source) in `IMAGE_POOLS` and
  `docs/IMAGE_SOURCING.md` (rendered on `/credits`). Figma-exported stock imagery must be
  added the same way, or replaced.
- **`next/image` pattern:** `fill` inside a `relative` wrapper with a fixed aspect ratio, plus
  `sizes`; `priority` / `loading="eager"` + `fetchPriority="high"` only for likely-LCP images
  (Hero, first cards via a `priority` prop):

```tsx
<div className="relative aspect-[4/5] overflow-hidden bg-surface">
  <Image src={url} alt={alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
         className="object-cover" />
</div>
```

  Decorative duplicates use `alt=""` + `aria-hidden="true"`. Common aspect ratios: `aspect-[4/5]`.
- Optimization is Next's default image pipeline (no custom loader). `public/*.svg` are
  create-next-app leftovers; the favicon is `app/favicon.ico`.

## 5. Icon system

- **Primary: `lucide-react`**, named imports, sized with the `size` prop (20 in nav, 13–24
  elsewhere), color inherited via `currentColor` / Tailwind text color:
  `import { Menu, Search, ShoppingBag, User, X } from "lucide-react";`
  Used so far: Star, Search, Minus, Plus, X, Menu, ShoppingBag, User, MapPin, Mail, Phone,
  Heart, ChevronLeft/Right/Down, CheckCircle2, Check, Lock.
- **Brand icons are custom SVG components** in `components/icons/SocialIcons.tsx`
  (`InstagramIcon`, `FacebookIcon`, `YoutubeIcon`), named `<Name>Icon`, props `{ size = 20,
  className }`, 24×24 viewBox, `stroke="currentColor" strokeWidth="2"` round caps/joins,
  `aria-hidden="true"`. Match that stroke style for any new custom icon.
- **No sprite, no SVGR, no icon font.** Do not paste Figma SVG exports as `<img>`. Prefer a
  lucide equivalent, otherwise add a component beside `SocialIcons.tsx`.
- Icon-only controls get `aria-label` on the button/link, not on the icon.

## 6. Styling approach

- **Tailwind utility classes inline in JSX.** No CSS Modules, no CSS-in-JS, no `@apply`.
  `app/globals.css` holds tokens, resets, `.skip-link`, `.font-display`,
  `.tracking-tight-display`, `::selection` and reduced-motion rules, and nothing component-specific.
- **Mobile-first.** `md:` (768px) is the main layout switch (~105 uses), `sm:` for small grid
  steps (~17), `lg:` rare (~7); `xl:`/`2xl:` unused. Playwright checks a 390×844 profile.
- **Layout conventions**
  - Content container: `mx-auto max-w-7xl px-5 md:px-8` (also `max-w-4xl` for centred copy,
    `max-w-2xl` for intro text).
  - Page top padding: `py-28` (clears the fixed navbar). Home sections: `py-24`. Story blocks:
    `py-16`. Footer margin: `mt-32`.
  - Grids use `gap-8 … gap-16`, e.g. `grid gap-10 md:grid-cols-2 md:items-center md:gap-16`.
- **Chrome:** `SiteChrome` wraps all routes with `Navbar`, `Footer`, `CartDrawer`,
  `ScrollProgress`, except `/admin/*`, which uses `AdminShell`. The navbar is `fixed`,
  transparent until scrolled > 24px, then `bg-background/95 backdrop-blur-sm border-b`.
- **Forms** (duplicated inline, not extracted):
  `label.block.text-sm` → `<span class="text-foreground-muted">` → input
  `mt-1 w-full border border-border px-3 py-2 outline-none focus-visible:border-primary`.
  Errors use `text-sm text-red-600` (off-palette; there is no error token yet).
- **Motion:** scroll reveals use `initial {opacity:0,y:24}` → `whileInView {opacity:1,y:0}`,
  `viewport {once:true, margin:"-60px"}`, ~0.5s. Page transition is `app/template.tsx`
  (0.4s, ease `[0.22,1,0.36,1]`). **Every animation must respect `useReducedMotion()`.**
- **Accessibility is enforced by tests:** skip link to `#main-content`, global
  `:focus-visible` ring, semantic headings (cards use `<p>` not `<h*>`), axe + contrast e2e.

## 7. Project structure

```
app/            routes: page.tsx, api/*/route.ts (backend), layout.tsx, template.tsx,
                globals.css, robots.ts, sitemap.ts
                (shop, shop/[slug], journal, journal/[slug], our-story, contact, credits,
                 login, register, account/*, checkout, checkout/confirmation, admin/*)
components/     by domain (see §2)
lib/            data/ (static TS catalog: products, journal, testimonials, images),
                auth/, store/ (Zustand), orders.ts, inventory.ts, server-store.ts,
                types.ts, utils.ts (cn, formatPrice, slugify)
public/images/commons/   self-hosted photography
supabase/migrations/0001_init.sql   schema, designed but not connected
tests/unit, tests/e2e   Vitest / Playwright
docs/           ARCHITECTURE, DEPLOYMENT, SECURITY, IMAGE_SOURCING, PROGRESS_REPORT
```

- **Feature organisation:** route in `app/`, UI in `components/<domain>/`, data and types in
  `lib/`. Interactive lists (`ShopExplorer`, `JournalExplorer`) are client components that
  receive static data from a server page.
- **Data:** static typed modules in `lib/data/*`; domain types in `lib/types.ts`. **Money is
  integer cents** (`priceCents`), formatted only with `formatPrice()`.
- **Next.js constraints (Cache Components):** wrap `cookies()` readers in `<Suspense>`; wrap
  `useSearchParams()` users in `<Suspense>`; never read `Date.now()`/`new Date()` bare in render,
  use `useSyncExternalStore` (see `components/layout/CopyrightYear.tsx`).

## Figma → code workflow

1. Call `get_design_context` for the node. Treat its output as a **reference**, not final code.
2. Replace every Figma color/spacing/font with the tokens above. Never paste raw hex or
   arbitrary px unless the design adds a new token (add it to `globals.css` first).
3. Rebuild with existing parts: `Button`, `cn`, `formatPrice`, `img()`, lucide icons, the
   `max-w-7xl px-5 md:px-8` container and eyebrow/H2 patterns.
4. Put the component in the right `components/<domain>/` folder; make it a server component
   unless it needs state or motion.
5. Images: add to `public/images/commons/` **and** record the license in `lib/data/images.ts`
   and `docs/IMAGE_SOURCING.md`. Use `next/image` with `fill` + `sizes`.
6. Build mobile-first, add `md:` for desktop, guard motion with `useReducedMotion()`.
7. Verify: `npm run lint`, `npx tsc --noEmit`, `npm run test:unit`, and `npm run test:e2e`
   for UI changes (it builds first).

## Known gaps and inconsistencies

- No Figma file, Code Connect mapping or Storybook is linked to this repo.
- `cn()` lacks `tailwind-merge`; one `!` override workaround in `Hero.tsx`.
- `--radius-ds` token is unused; dark-mode tokens have no toggle.
- Form input classes are repeated inline; error color `text-red-600` is off-token.
- `embla-carousel-react` is installed but unused; `scripts/fetch-commons-images` is referenced
  but not committed.
- README/docs say the project is "Appollo Coffee Shop"; any brief that calls it something else
  (e.g. "ABCE Consultant website") does not match this codebase.
