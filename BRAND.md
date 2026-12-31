# Brand guide for developers

How to use the Z-Polymers colors, fonts and buttons in this code. It follows Brand Guide v2.0. The values live in `src/styles/global.css`, so this file names them and doesn't repeat the color codes.

## Colors

Use the class, never a hex code. `npm run check` stops hex codes in pages and components. These switch by themselves between light and dark mode:

| Class | Use it for |
| --- | --- |
| `bg-bg`, `bg-bg-alt` | The page, and every second band |
| `bg-surface` | Cards and panels |
| `bg-field` | Form fields |
| `text-fg-strong` | Headings and numbers |
| `text-fg` | Body text |
| `text-fg-muted` | Captions and dates |
| `text-accent` | Section headings, links and icons |
| `border-border` | Thin lines and card edges |
| `border-border-control` | Edges of fields and outlined buttons |
| `text-ok`, `text-bad` | Results and errors, always with a word or an icon beside them |

Two colors stay the same in both modes. Steel (`bg-steel`) is for buttons and the steel band. Cream (`bg-cream`) is for "Where to buy" only, once per page.

## Text

Headings use Quicksand and everything else uses Nunito Sans. Only Quicksand has a bold weight here, so bold words need `font-display` beside `font-semibold`. Pick a class, not a size:

| Class | Use it for |
| --- | --- |
| `type-hero` | The page title |
| `type-section` | Section headings, always centered |
| `type-card` | Card titles |
| `type-label` | Small capitals above a heading |
| `type-lede` | The introduction under a heading |
| `type-body` | Paragraphs |
| `type-caption` | Small print |

## Shapes

- Buttons and fields use `rounded-btn`. Cards use `rounded-card`.
- Photos of applications and pictures of partners are full circles, with a centered caption under them.
- Save those pictures as squares, with the whole part inside the circle and some background around it.
- Paragraphs start at the left. Center one only if it stays within three lines.
- Buttons come from `src/components/shared/Button.tsx`: `primary`, `outline`, `cream` and `download`. Give each screen one filled button for its main action. Buttons show their words in capitals, so keep units out of them: "50 g" would read "50 G".
- Icons come from Lucide, with `strokeWidth={1.75}`.

## Words

- Lead with the number, then explain it in plain words.
- Every claim needs a test method behind it, and every Tullomer number comes from `src/data/tullomer.json`.
- No exclamation marks.

## Before you open a pull request

Look at your page in light and dark mode. In Chrome DevTools, open Rendering and change "Emulate CSS prefers-color-scheme".
