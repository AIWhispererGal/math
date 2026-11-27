import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { pick, rint, sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { FactsBoard } from "./board";
import { WAY, areaP, cutP, dblP, halfP, halveP, nineP, pickP, spinP, tenP, type FactsData, type FactsProblem } from "./problems";

/** A still picture of the board for the lesson talks and the notebook. */
const Pic = ({ data, index = 0, vals = {} }: { data: FactsData; index?: number; vals?: BoardProps<FactsData>["vals"] }) => (
  <FactsBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);

export const def: KitModuleDef<FactsProblem> = {
  id: "facts",
  title: "Break-Apart Facts",
  host: "Leo",
  color: "#FF7A59",
  kicker: "Times tables without the memorizing marathon",
  blurb:
    "Hi, I'm Leo. I never learned 100 times facts by heart. Too much work. I learned a few easy ones, and I build the rest from them. I will show you how.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={FactsBoard} host="Leo" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "turn",
      title: "Turn it around",
      subtitle: "9 × 2 and 2 × 9 are the same dots",
      intro: [
        { art: <Pic data={{ t: "spin", rows: 8, cols: 2 }} />, say: "Here are 8 rows of 2. Counting 8 rows is slow. I do not do slow." },
        {
          art: <Pic data={{ t: "spin", rows: 8, cols: 2 }} index={1} />,
          say: "So I turn the picture on its side. Now it is 2 rows of 8. Same dots! 8 + 8 = 16. So 8 × 2 is 16 too.",
        },
        {
          art: <Pic data={{ t: "spin", rows: 5, cols: 7 }} index={1} />,
          say: "Why is it lazy? You can flip any times fact. So you only have to learn half of them. Pick the way round that is easier to count.",
        },
      ],
      make: () => [spinP(8, 2), ...sample([spinP(9, 2), spinP(7, 2), spinP(6, 5), spinP(8, 5), spinP(7, 3), spinP(9, 5)], 3)],
    },
    {
      id: "tens-fives",
      title: "Tens and fives",
      subtitle: "5 rows is half of 10 rows",
      intro: [
        { art: <Pic data={{ t: "half", n: 7 }} />, say: "Ten rows are the easiest of all. 10 rows of 7 is 7 tens. Just write 7 with a zero. 70." },
        {
          art: <Pic data={{ t: "half", n: 7 }} index={1} />,
          say: "And 5 rows? That is half of 10 rows. Half of 70 is 35. So 5 × 7 = 35. I never count by fives the long way.",
        },
      ],
      make: () => {
        return [tenP(pick([4, 7, 8, 9])), halfP(6), ...sample([4, 7, 8, 9], 3).map(halfP)];
      },
    },
    {
      id: "doubles",
      title: "Double, double, double",
      subtitle: "2 rows, 4 rows, 8 rows",
      intro: [
        { art: <Pic data={{ t: "dbl", k: 8, n: 6 }} />, say: "2 rows is just a number plus itself. 6 + 6 = 12. Everybody knows their doubles." },
        { art: <Pic data={{ t: "dbl", k: 8, n: 6 }} index={1} />, say: "4 rows is 2 rows, two times. So double again. 12 + 12 = 24. That is 4 × 6." },
        {
          art: <Pic data={{ t: "dbl", k: 8, n: 6 }} index={2} />,
          say: "8 rows is 4 rows, two times. Double one more time. 24 + 24 = 48. Three little doubles and the whole 8 times table is done.",
        },
      ],
      make: () => {
        const ns = sample([3, 6, 7, 8, 9], 2);
        return [dblP(2, 7), dblP(4, 6), dblP(4, pick([3, 7, 8, 9])), dblP(8, ns[0]), dblP(8, ns[1])];
      },
    },
    {
      id: "nines",
      title: "Nines: ten, take one away",
      subtitle: "9 rows is almost 10 rows",
      intro: [
        { art: <Pic data={{ t: "nine", n: 6 }} />, say: "Nines scare people. Not me. 9 rows is almost 10 rows. And 10 rows are easy. 10 × 6 = 60." },
        {
          art: <Pic data={{ t: "nine", n: 6 }} index={1} />,
          say: "I counted one row too many. So I take one row of 6 away. 60 − 6 = 54. That is 9 × 6. No nines table needed.",
        },
      ],
      make: () => [nineP(6), ...sample([3, 4, 7, 8, 9], 4).map(nineP)],
    },
    {
      id: "cut",
      title: "Cut it in two",
      subtitle: "7 rows = 5 rows + 2 rows",
      intro: [
        { art: <Pic data={{ t: "cut", a: 7, b: 8 }} />, say: "7 × 8. The one everybody forgets. I do not remember it either. I cut it." },
        {
          art: <Pic data={{ t: "cut", a: 7, b: 8 }} vals={{ k: 5 }} index={1} />,
          say: "7 rows is 5 rows and 2 rows. I know 5 × 8 = 40. I know 2 × 8 = 16. Add them: 40 + 16 = 56.",
        },
        {
          art: <Pic data={{ t: "cut", a: 6, b: 7 }} vals={{ k: 5 }} index={1} />,
          say: "Why is it lazy? Two easy facts beat one hard fact. You pick the cut. Any cut gives the right answer. Some cuts are just friendlier.",
        },
      ],
      make: () => [cutP(7, 8, 5), ...shuffle([cutP(6, 7), cutP(7, 6), cutP(6, 8), pick([cutP(3, 8), cutP(7, 7), cutP(6, 9)])])],
    },
    {
      id: "pick",
      title: "Pick your shortcut",
      subtitle: "Look at the first number",
      intro: [
        {
          art: <Pic data={{ t: "pick", a: 8, b: 7 }} vals={{ way: WAY.dbl }} index={3} />,
          say: "Now you choose. Look at the first number. Is it 4 or 8? Double. Is it 5? Half of ten rows. Is it 9? Ten rows, take one away.",
        },
        {
          art: <Pic data={{ t: "pick", a: 7, b: 9 }} vals={{ way: WAY.cut, k: 5 }} index={2} />,
          say: "Anything else? Cut it in two. And if you like the second number better, turn the fact around first. That is allowed.",
        },
      ],
      make: () => {
        // five different facts: one for each shortcut, plus one more hard one
        const bs = shuffle([6, 7, 8, 9]);
        return shuffle([pickP(8, bs[0]), pickP(9, bs[1]), pickP(6, bs[2]), pickP(pick([4, 5]), bs[3]), pickP(7, rint(6, 9))]);
      },
    },
    {
      id: "area",
      title: "Cut by tens and ones",
      subtitle: "6 × 14 = 6 × 10 + 6 × 4",
      intro: [
        {
          art: <Pic data={{ t: "area", a: 6, b: 14 }} />,
          say: "Bigger numbers cut the same way. 14 is 10 and 4. So 6 × 14 is a green tens chunk and an orange ones chunk.",
        },
        {
          art: <Pic data={{ t: "area", a: 6, b: 14 }} index={3} />,
          say: "6 × 10 = 60. 6 × 4 = 24. Add: 84. This is the same idea as the dots where sticks cross in Stick Multiplication.",
        },
      ],
      make: () => [areaP(6, 14), ...sample([areaP(4, 13), areaP(7, 12), areaP(3, 26), areaP(5, 23), areaP(8, 15), areaP(4, 32), areaP(6, 21)], 4)],
    },
    {
      id: "halve",
      title: "Half and double",
      subtitle: "4 × 15 is the same block as 2 × 30",
      intro: [
        { art: <Pic data={{ t: "halve", a: 4, b: 15, times: 1 }} index={1} />, say: "4 × 15 is a block 4 tall and 15 wide. Cut it in half. Each half is 2 tall." },
        {
          art: <Pic data={{ t: "halve", a: 4, b: 15, times: 1 }} index={3} />,
          say: "Slide one half next to the other. Now the block is 2 tall and 30 wide. Same squares! 2 × 30 = 60. Half one number, double the other.",
        },
      ],
      make: () => [
        halveP(4, 15, 1),
        ...sample([halveP(6, 15, 1), halveP(14, 5, 1), halveP(16, 5, 1), halveP(4, 35, 1), halveP(18, 5, 1), halveP(6, 45, 1)], 2),
        ...sample([halveP(8, 25, 2), halveP(12, 25, 2), halveP(4, 25, 2), halveP(8, 15, 2)], 2),
      ],
    },
  ],
  notes: [
    {
      title: "Turn it around",
      art: <Pic data={{ t: "spin", rows: 3, cols: 7 }} index={1} />,
      body: "3 × 7 and 7 × 3 are the same dots, turned on their side. So every times fact has a twin, and you only need to learn one of each pair. The grown-up name is the commutative property.",
    },
    {
      title: "Tens and fives",
      art: <Pic data={{ t: "half", n: 8 }} index={1} />,
      body: "Ten of anything: write the number with a zero. Five of anything: that is half of ten of it. 5 × 8 is half of 80, which is 40.",
    },
    {
      title: "Doubles",
      art: <Pic data={{ t: "dbl", k: 8, n: 7 }} index={2} />,
      body: "2 × a number is the number plus itself. 4 × is double that. 8 × is double again. 8 × 7: 14, 28, 56.",
    },
    {
      title: "Nines",
      art: <Pic data={{ t: "nine", n: 7 }} index={1} />,
      body: "9 rows is 10 rows with one row taken away. 9 × 7 = 70 − 7 = 63. The same trick works for 99: 6 × 99 = 600 − 6.",
    },
    {
      title: "Cut it in two",
      art: <Pic data={{ t: "cut", a: 7, b: 6 }} vals={{ k: 5 }} index={1} />,
      body: "Any fact can be cut into two smaller facts and added back together. 7 × 6 = 5 × 6 + 2 × 6 = 30 + 12 = 42. The grown-up name is the distributive property, and it is the most useful idea in algebra.",
    },
    {
      title: "Half and double",
      art: <Pic data={{ t: "halve", a: 6, b: 15, times: 1 }} index={3} />,
      body: "If one number is even, cut it in half and double the other. The block changes shape, but it has the same squares. 6 × 15 = 3 × 30 = 90.",
    },
  ],
};

export default function Facts({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
