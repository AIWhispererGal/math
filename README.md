# The Easy Way

Hands-on math for upper elementary and middle school (grade labels are kept off
the student screens on purpose). Each module teaches one visual method for a
kind of math that tends to slow kids down. Three kids host: Leo and Louie, who
dislike extra work and always look for the easy way, and Lāilakh, who looks ahead.

| # | Module | Topic | The method |
|---|--------|-------|------------|
| 1 | Friendly Jumps | Adding and subtracting | Hops on an open number line: land on tens, count up, slide both numbers |
| 2 | Break-Apart Facts | Times tables | Turn-arounds, half of ten, doubles, ten-minus-one, cutting a fact in two |
| 3 | Stick Multiplication | Multi-digit multiplying | Crossing lines; the dots where they cross are the partial products |
| 4 | Connect the Dots Division | Long division | Each line grabs one group of dots; count the lines |
| 5 | Factor Lab | Factors, primes, divisibility | Rectangles, quick checks, prime trees, the ladder |
| 6 | Slice It Fractions | Fractions | Slice a square both ways so the pieces match, then count |
| 7 | Light and Dark Numbers | Negative numbers | A slider shaded dark to light with grey zero; chips that cancel; "−" is shorthand for dark |
| 8 | The Fence Stays | Decimals | The decimal point is a fence that never moves; the digits slide past it |
| 9 | Batches and Blocks | Ratios and percent | Ratio tables (find one first), then percent from ten-percent blocks |
| 10 | The Mystery Box | Algebra | Starts with the Egyptian "heap" puzzles; then x is a cardboard box on a level scale; do the same to both sides |
| 11 | The Angle Chase | Angles and parallel lines | An angle is a turn; straight lines make 180, crossing lines match, parallel lines copy, triangle corners make a line |
| 12 | The Circle's Secret | Where π comes from | Trap the circle between an inside shape and an outside shape, then double the sides until the two numbers agree |
| 13 | Oscar's Triangles | Sine, cosine, tangent | Same angle, same ratio; "Oscar Had A Heap Of Apples"; a small ratio card instead of a calculator |
| 14 | The Little Letters | Math symbols | n, π, θ, Δ, Σ, √, ∞, ε and i, each shown as a picture |

Modules 1 to 6 are the "Number sense" shelf (grades 4 to 6). Modules 7 to 10 are
"Bridge to algebra" (grades 6 and up). Modules 11 to 14 are "Peek ahead", hosted by
Lāilakh: a first, picture-only look at geometry, π and limits, trigonometry and the
symbols of later math.

## How a lesson behaves

- The idea has to be read before the problems open; there is no skip button.
- A wrong try gets a hint. After three wrong tries "Show me" shows the answer
  for a moment and takes it away again, so it still has to be typed, and one
  more problem of that kind is added to the lesson.
- Rushed wrong tries in a row count as guessing and send the student back to
  the idea. Three stars ("Mastered") need every problem with no wrong try.
- Finishing a lesson wins a sticker, mastering it a shiny one. Stars from
  problems buy avatar parts on the "My stuff" page (`#/me`).
- The teacher page (`#/teachers`) lists a California and a New Jersey
  standards code for every lesson (`src/teachers/standards.ts`) and shows the
  activity record kept on the device (`src/shared/log.ts`).

These rules live in the shared kit, so they apply to modules 1, 2 and 5 to 14.
Stick Multiplication and Connect the Dots Division keep their own hint
systems; they share the no-skip rule, the stars and the stickers.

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
    facts/ jumps/ fractions/ factors/ negatives/ decimals/ ratios/ algebra/
    angles/ pi/ trig/ letters/
                     modules built on the shared kit
  me/                the player's page: avatar shop and sticker book
  teachers/          teacher page: standards per lesson, activity record
  kit/               shared lesson shell: path, lesson talk, step-by-step play, number pad
  shared/            place colors, sound, saved settings, the characters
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
