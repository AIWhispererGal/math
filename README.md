# The Easy Way

Hands-on math for grades 4 to 6. Each module teaches one visual method for a
kind of arithmetic that tends to slow kids down before pre-algebra. Leo and
Louie host: two kids who dislike extra work and always look for the easy way.

| # | Module | Topic | The method |
|---|--------|-------|------------|
| 1 | Friendly Jumps | Adding and subtracting | Hops on an open number line: land on tens, count up, slide both numbers |
| 2 | Break-Apart Facts | Times tables | Turn-arounds, half of ten, doubles, ten-minus-one, cutting a fact in two |
| 3 | Stick Multiplication | Multi-digit multiplying | Crossing lines; the dots where they cross are the partial products |
| 4 | Connect the Dots Division | Long division | Each line grabs one group of dots; count the lines |
| 5 | Factor Lab | Factors, primes, divisibility | Rectangles, quick checks, prime trees, the ladder |
| 6 | Slice It Fractions | Fractions | Slice a square both ways so the pieces match, then count |

One place-value color code is used everywhere: orange ones, green tens, blue
hundreds, purple thousands, pink tenths, cyan hundredths (`src/shared/places.ts`).

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes a static site to `dist/` that can be hosted anywhere.
`npm run check` walks every lesson with correct answers and fails on a broken step.

## Layout

```
src/
  App.tsx            home screen and routing (#/facts, #/divide, ...)
  modules/
    registry.tsx     the list of modules shown on the home screen
    multiply/        Stick Multiplication (its own full-screen board layout)
    divide/          Connect the Dots Division (its own shell and solver)
    facts/ jumps/ fractions/ factors/   modules built on the shared kit
  kit/               shared lesson shell: path, lesson talk, step-by-step play, number pad
  shared/            place colors, sound, saved settings, the two characters
  styles/            ez.css (sticker look, used by everything but multiply), leo.css
```

## Adding a module

A kit module is three files in `src/modules/<name>/`:

- `problems.ts`: functions that build a problem as a list of small steps
  (type a number, pick a choice, tap a button, or make a move on the picture).
- `board.tsx`: one component that draws the picture for a problem at any step.
- `index.tsx`: the lessons (a short talk plus a `make()` that returns fresh
  problems) and the notebook entries.

Then add an entry to `src/modules/registry.tsx` and to the import list in
`scripts/check-lessons.ts`.

Progress is saved in the browser's local storage, per module.
