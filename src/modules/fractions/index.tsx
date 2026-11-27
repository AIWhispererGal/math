import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { FrBoard } from "./board";
import { cmpP, equivP, likeP, mixedBackP, mixedP, readP, shrinkP, timesP, unlikeP, type FrData, type FrProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: FrData; index?: number; vals?: BoardProps<FrData>["vals"] }) => (
  <FrBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);

export const def: KitModuleDef<FrProblem> = {
  id: "fractions",
  title: "Slice It Fractions",
  host: "Louie",
  color: "#DB2777",
  kicker: "Fractions you can see",
  blurb:
    "Louie here. Fraction rules are hard to remember. So I do not remember them. I slice a square. When the pieces match, I count them. That is all a fraction rule ever was.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={FrBoard} host="Louie" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "name",
      title: "Name the piece",
      subtitle: "Bottom number names it. Top number counts it.",
      intro: [
        {
          art: <Pic data={{ t: "read", n: 3, d: 4 }} index={1} />,
          say: "This square is cut into 4 equal pieces. So each piece is called a fourth. The bottom number is that name: 4. It tells you the size of the piece.",
        },
        {
          art: <Pic data={{ t: "read", n: 3, d: 4 }} index={1} />,
          say: "3 pieces are shaded. So the top number is 3. Three fourths. The top number just counts. Remember that, and fractions stop being scary.",
        },
      ],
      make: () => [readP(3, 4), ...sample([readP(2, 3), readP(2, 5), readP(5, 6), readP(3, 8), readP(1, 3), readP(7, 10)], 3)],
    },
    {
      id: "equiv",
      title: "Same amount, new name",
      subtitle: "Slice across. Nothing is added.",
      intro: [
        { art: <Pic data={{ t: "equiv", n: 1, d: 2, k: 3 }} vals={{ h: 1 }} />, say: "Here is one half. Now watch. I slice the square across into 3 rows." },
        {
          art: <Pic data={{ t: "equiv", n: 1, d: 2, k: 3 }} vals={{ h: 3 }} index={2} />,
          say: "Now there are 6 pieces and 3 are shaded. Three sixths. I did not add any pink. So 1/2 and 3/6 are the same amount with different names.",
        },
        {
          art: <Pic data={{ t: "equiv", n: 2, d: 3, k: 2 }} vals={{ h: 2 }} index={2} />,
          say: "Slicing into 2 rows doubles the pieces AND doubles the shaded ones. That is why you may multiply the top and bottom by the same number.",
        },
      ],
      make: () => [equivP(1, 2, 3), ...sample([equivP(2, 3, 2), equivP(1, 4, 3), equivP(3, 4, 2), equivP(2, 5, 2), equivP(1, 3, 4), equivP(3, 5, 3)], 4)],
    },
    {
      id: "shrink",
      title: "Shrink it",
      subtitle: "Glue pieces into equal groups",
      intro: [
        { art: <Pic data={{ t: "shrink", n: 4, d: 6 }} />, say: "Slicing can go backwards too. Here is 4/6. Small pieces. Big numbers. I like small numbers." },
        {
          art: <Pic data={{ t: "shrink", n: 4, d: 6 }} vals={{ g0: 2, a0: 2 }} />,
          say: "Glue the strips together in 2s. Now there are 3 big pieces and 2 are shaded. 2/3. Same amount of pink. The groups have to fit the whole square and the shaded part.",
        },
      ],
      make: () => [shrinkP(4, 6), ...sample([shrinkP(6, 8), shrinkP(3, 9), shrinkP(6, 9), shrinkP(5, 10), shrinkP(4, 10), shrinkP(9, 12)], 2), ...sample([shrinkP(8, 12), shrinkP(4, 12), shrinkP(6, 12), shrinkP(4, 8)], 2)],
    },
    {
      id: "like",
      title: "Same pieces? Just count",
      subtitle: "The bottom number does not change",
      intro: [
        {
          art: <Pic data={{ t: "like", n1: 1, n2: 2, d: 5, op: "+" }} index={2} />,
          say: "1 fifth and 2 fifths. The pieces are the same size, so I count them like cookies. 1 + 2 = 3. Three fifths.",
        },
        {
          art: <Pic data={{ t: "like", n1: 1, n2: 2, d: 5, op: "+" }} index={2} />,
          say: "The bottom stays 5. It is the NAME of the piece. 1 cookie plus 2 cookies is 3 cookies. Not 3 double-cookies. So never add the bottom numbers.",
        },
      ],
      make: () => [
        likeP(1, 2, 5, "+"),
        ...shuffle([
          ...sample([likeP(2, 3, 8, "+"), likeP(3, 2, 7, "+"), likeP(1, 4, 6, "+")], 1),
          ...sample([likeP(1, 3, 8, "+"), likeP(2, 4, 9, "+"), likeP(3, 3, 10, "+")], 1),
          ...sample([likeP(4, 1, 5, "-"), likeP(5, 2, 7, "-"), likeP(7, 4, 9, "-")], 1),
          ...sample([likeP(5, 1, 6, "-"), likeP(7, 3, 8, "-"), likeP(9, 3, 10, "-")], 1),
        ]),
      ],
    },
    {
      id: "compare",
      title: "Which is bigger?",
      subtitle: "Slice both ways, then count",
      intro: [
        { art: <Pic data={{ t: "cmp", n1: 2, d1: 3, n2: 3, d2: 4 }} />, say: "2/3 or 3/4. Which is more? Hard to tell. Thirds and fourths are different sizes." },
        {
          art: <Pic data={{ t: "cmp", n1: 2, d1: 3, n2: 3, d2: 4 }} vals={{ ra: 4, rb: 3, ta: 8, tb: 9 }} index={4} />,
          say: "So slice each square the other way. The thirds get cut into 4 rows. The fourths get cut into 3 columns. Now both squares have 12 small pieces. 8 or 9. Easy.",
        },
      ],
      make: () => [cmpP(2, 3, 3, 4), ...sample([cmpP(1, 2, 2, 5), cmpP(3, 5, 2, 3), cmpP(3, 4, 4, 5), cmpP(1, 3, 2, 5), cmpP(2, 4, 1, 2), cmpP(5, 6, 3, 4)], 3)],
    },
    {
      id: "add",
      title: "Slice both ways to add",
      subtitle: "1/3 + 1/4 = 4/12 + 3/12",
      intro: [
        { art: <Pic data={{ t: "unlike", n1: 1, d1: 3, n2: 1, d2: 4, op: "+" }} />, say: "1/3 + 1/4. You cannot count thirds and fourths together. They are not the same kind of piece." },
        {
          art: <Pic data={{ t: "unlike", n1: 1, d1: 3, n2: 1, d2: 4, op: "+" }} vals={{ ra: 4, rb: 3, ta: 4, tb: 3 }} index={5} />,
          say: "Slice each square the other way. Both are twelfths now. 4 twelfths and 3 twelfths. Count: 7 twelfths. People call this a common denominator. I call it making the pieces match.",
        },
      ],
      make: () => [unlikeP(1, 3, 1, 4, "+"), ...sample([unlikeP(1, 2, 1, 3, "+"), unlikeP(1, 2, 2, 5, "+"), unlikeP(2, 3, 1, 5, "+"), unlikeP(1, 4, 2, 5, "+"), unlikeP(1, 3, 2, 5, "+"), unlikeP(1, 2, 1, 4, "+"), unlikeP(1, 6, 1, 2, "+")], 3)],
    },
    {
      id: "subtract",
      title: "Slice both ways to take away",
      subtitle: "Same slicing, then subtract",
      intro: [
        {
          art: <Pic data={{ t: "unlike", n1: 3, d1: 4, n2: 1, d2: 3, op: "-" }} vals={{ ra: 3, rb: 4, ta: 9, tb: 4 }} index={5} />,
          say: "Taking away works the same. 3/4 − 1/3. Slice both ways. 9 twelfths take away 4 twelfths. 5 twelfths are left.",
        },
      ],
      make: () => [unlikeP(3, 4, 1, 3, "-"), ...sample([unlikeP(1, 2, 1, 3, "-"), unlikeP(2, 3, 1, 4, "-"), unlikeP(4, 5, 1, 2, "-"), unlikeP(2, 3, 2, 5, "-"), unlikeP(3, 4, 2, 5, "-"), unlikeP(1, 2, 1, 6, "-")], 3)],
    },
    {
      id: "mixed",
      title: "More than one whole",
      subtitle: "7 fourths is 1 whole and 3 fourths",
      intro: [
        {
          art: <Pic data={{ t: "mixed", n: 7, d: 4 }} index={2} />,
          say: "7 fourths. That is more than one square can hold. 4 fourths fill a whole square. 3 are left. So 7/4 is 1 and 3/4.",
        },
        {
          art: <Pic data={{ t: "mixed", n: 7, d: 4 }} index={2} />,
          say: "This is just division. 7 ÷ 4 is 1 with 3 left over. The leftover goes on top of the fraction. You saw that in Connect the Dots Division.",
        },
      ],
      make: () => [mixedP(7, 4), ...shuffle([...sample([mixedP(5, 3), mixedP(9, 4), mixedP(7, 2), mixedP(8, 5), mixedP(11, 4)], 2), ...sample([mixedBackP(1, 2, 3), mixedBackP(2, 1, 4), mixedBackP(1, 3, 5), mixedBackP(2, 2, 3)], 2)])],
    },
    {
      id: "times",
      title: "A piece of a piece",
      subtitle: "1/2 of 3/4",
      intro: [
        { art: <Pic data={{ t: "times", n1: 1, d1: 2, n2: 3, d2: 4 }} />, say: "Half of 3/4. The pink part is 3/4. I only want half of it." },
        {
          art: <Pic data={{ t: "times", n1: 1, d1: 2, n2: 3, d2: 4 }} vals={{ rows: 2, all: 8, both: 3 }} index={3} />,
          say: "Slice across into halves and color one half blue. The pieces with both colors are the answer. 3 pieces out of 8. So 1/2 × 3/4 = 3/8. Top times top. Bottom times bottom.",
        },
      ],
      make: () => [timesP(1, 2, 3, 4), ...sample([timesP(1, 2, 1, 3), timesP(2, 3, 1, 2), timesP(1, 3, 2, 5), timesP(3, 4, 1, 2), timesP(2, 3, 3, 4), timesP(1, 4, 2, 3), timesP(2, 5, 1, 3)], 4)],
    },
  ],
  notes: [
    {
      title: "Top and bottom",
      art: <Pic data={{ t: "read", n: 2, d: 5 }} index={1} />,
      body: "The bottom number says how many equal pieces the whole is cut into. It names the piece. The top number counts how many pieces you have. The grown-up words are denominator and numerator.",
    },
    {
      title: "Same amount, new name",
      art: <Pic data={{ t: "equiv", n: 2, d: 3, k: 2 }} vals={{ h: 2 }} index={2} />,
      body: "Slicing a square across makes more pieces, but the shaded amount does not change. So you may multiply the top and bottom by the same number. 2/3 = 4/6.",
    },
    {
      title: "Shrinking",
      art: <Pic data={{ t: "shrink", n: 6, d: 8 }} vals={{ g0: 2, a0: 3 }} />,
      body: "Gluing pieces into equal groups goes the other way. Divide the top and bottom by the same number. 6/8 = 3/4. Factor Lab shows how to find the biggest number that works in one go.",
    },
    {
      title: "Making pieces match",
      art: <Pic data={{ t: "unlike", n1: 1, d1: 2, n2: 1, d2: 3, op: "+" }} vals={{ ra: 3, rb: 2, ta: 3, tb: 2 }} index={5} />,
      body: "You can only count pieces together when they are the same size. Slice each square the other way: use the other fraction's bottom number. Then add or take away the top numbers. The bottom stays.",
    },
    {
      title: "More than one whole",
      art: <Pic data={{ t: "mixed", n: 5, d: 3 }} index={2} />,
      body: "When the top is bigger than the bottom, you have more than one whole. Divide: 5 ÷ 3 is 1 with 2 left over, so 5/3 is 1 and 2/3.",
    },
    {
      title: "A piece of a piece",
      art: <Pic data={{ t: "times", n1: 2, d1: 3, n2: 1, d2: 2 }} vals={{ rows: 3, all: 6, both: 2 }} index={3} />,
      body: "To take a fraction OF a fraction, slice the other way and look where the two colors overlap. Multiply the tops. Multiply the bottoms. The answer is smaller than what you started with, because you took only part of it.",
    },
  ],
};

export default function Fractions({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
