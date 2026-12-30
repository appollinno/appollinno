# Design system

Tokens live in `app/globals.css`, motion values in `lib/motion.ts`, and shared
components in `components/ui/`. Use these before writing new class strings.

## Colour

Use the semantic tokens. They switch with the theme; brand colours don't.

| Token | Light | Dark | Use for |
|---|---|---|---|
| `background` | ivory `#f4efe5` | charcoal `#191715` | Page |
| `surface` | cream `#e9ddcb` | `#241f1b` | Alternate bands, image placeholders |
| `foreground` | espresso `#3b241b` | cream | Text |
| `foreground-muted` | espresso 70% | cream 65% | Secondary text |
| `primary` | coffee `#70452e` | caramel `#b87945` | Main buttons |
| `accent` | deep caramel `#855328` | caramel | Eyebrows, highlights |
| `danger` | `#b3261e` | `#f2978f` | Errors |
| `border` | espresso 14% | cream 16% | Decorative lines and cards |
| `control` | espresso 58% | cream 45% | Outlines of inputs and buttons (at least 3:1) |
| `ring` | deep caramel | caramel | Keyboard focus |

- `#855328` is the one addition to the brief's palette. Brand caramel is about
  3.1:1 on ivory, below the 4.5:1 that WCAG AA needs for text.
- Add `on-dark` to any area that is dark in both themes, such as the navigation
  over the hero. It re-tones the text tokens inside it.

## Typography

Fraunces for display, Inter for everything else. Type classes never set colour.

| Class | Size (mobile / desktop) | Use for |
|---|---|---|
| `type-page` | 36 / 48px | The page's `h1` |
| `type-section` | 30 / 36px | Section `h2`, account and checkout titles |
| `type-eyebrow` | 14px, wide caps | Line above a title |
| `type-label` | 14px caps | Small headings, text links |

The hero headline has its own size.

## Spacing

Tailwind's 4px scale, plus two named steps: `py-section` (96px) between homepage
bands and `py-page` (112px) around a page. Corners are square.

## Components

| Component | Options |
|---|---|
| `Container` | `size` `md` to `7xl` (default), `as` |
| `Button` | `variant`: `primary`, `secondary`, `ghost`, and `accent` or `inverse` on dark areas. `size`: `md`, `lg`. Give it `href` to render a link |
| `Card` | `padding`: `sm` 16, `md` 20, `lg` 24px (default), `as` |
| `Field` | `label`, `hint`, `error`, `as="textarea"` or `as="select"` with `options`, `tone="inverse"`, plus normal input props |
| `Checkbox` | `label`, `hint`, `checked`, `onChange` |
| `PageHeader` | `eyebrow`, `title`, intro as children |
| `QuantityStepper` | `value`, `min`, `max`, `item` (read out to screen readers), `size` |
| `FilterChips`, `SearchInput` | Shop and journal filters |
| `SectionHeading` | `eyebrow`, `title`, `description`, `action`, `align`, `tone` |

- Framer Motion elements can't render through `Card`, so give them
  `className={cardStyles()}`.
- Don't recolour a component through `className`. `cn` only joins strings, so
  the winner depends on generated CSS order. Add a variant instead.

## Motion

| Token | Values |
|---|---|
| `DURATION` | `fast` 0.22s, `base` 0.36s, `slow` 0.5s |
| `OFFSET` | `sm` 10, `md` 16, `lg` 28px |
| `EASE_OUT`, `STAGGER`, `VIEWPORT` | One curve, 0.05s between items, reveal once |

| Component | Does |
|---|---|
| `PageTransition` | Wraps a page's content so page changes fade |
| `BeanField` | Real beans that drop in once, then follow scroll and pointer |
| `AmbientFilm` | A silent film that plays on screen, with a pause button |
| `ParallaxImage` | A framed photo that drifts slightly as the page scrolls |

`ProductCard morph` carries the photo to the product page. Use it only where a
coffee appears once, because transition names must be unique on a page.

Never fade in the first screen's headline or main photo. Hiding them until a
script runs made pages feel seconds slower. Use the `rise-in` class, which moves
without hiding, or `priority` on `ProductCard` and `StoryBlock`.

Nothing moves forever on its own: motion that lasts over five seconds would need
a pause button (WCAG 2.2.2).

Every animated component must check `useReducedMotion()`. The CSS override in
`globals.css` doesn't affect Framer Motion.

## What the tests enforce

- `tests/e2e/contrast.spec.ts`: text contrast in both themes.
- `tests/e2e/hero-contrast.spec.ts`: hero and navigation against the photo itself.
- `tests/e2e/review-findings.spec.ts`: form outlines of at least 3:1.
- `tests/e2e/accessibility.spec.ts`: axe WCAG 2.1 A/AA rules.
