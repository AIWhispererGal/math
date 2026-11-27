import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { FaBoard } from "./board";
import { ladderP, primeP, rectP, ruleP, splitP, treeP, type FaData, type FaProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: FaData; index?: number; vals?: BoardProps<FaData>["vals"] }) => (
  <FaBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);

export const def: KitModuleDef<FaProblem> = {
  id: "factors",
  title: "Factor Lab",
  host: "Leo",
  color: "#7C3AED",
  kicker: "Factors, primes and what splits what",
  blurb:
    "Leo again. Some numbers split into equal groups. Some do not. If you can tell which at a glance, fractions and division get a lot less work. And I am all about less work.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={FaBoard} host="Leo" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "rect",
      title: "Rectangles are factors",
      subtitle: "Equal rows, nothing left over",
      intro: [
        {
          art: <Pic data={{ t: "rect", n: 12 }} vals={{ r0: 3 }} />,
          say: "12 dots in 3 equal rows. No dots left over. So 3 goes into 12. Each row has 4, so 4 goes into 12 too. 3 and 4 are FACTORS of 12.",
        },
        {
          art: <Pic data={{ t: "rect", n: 12 }} vals={{ r0: 3, r1: 2, r2: 1 }} />,
          say: "Every rectangle you can build gives two factors. 12 makes three rectangles: 1 × 12, 2 × 6 and 3 × 4. So its factors are 1, 2, 3, 4, 6 and 12.",
        },
      ],
      make: () => [rectP(12), ...sample([rectP(18), rectP(20), rectP(15), rectP(16), rectP(24), rectP(28), rectP(30)], 3)],
    },
    {
      id: "prime",
      title: "Prime or not?",
      subtitle: "Some numbers only make one rectangle",
      intro: [
        {
          art: <Pic data={{ t: "prime", n: 7 }} vals={{ r: 0 }} />,
          say: "Try to put 7 dots in equal rows. 2 rows? One dot sticks out. 3 rows? Same. Only 1 long row works. A number like that is called PRIME.",
        },
        {
          art: <Pic data={{ t: "prime", n: 15 }} vals={{ r: 3 }} />,
          say: "15 is not prime. It makes 3 rows of 5. Why is it lazy to know your primes? A prime cannot be split, so you can stop trying. 2, 3, 5, 7, 11, 13…",
        },
      ],
      make: () => shuffle([...sample([primeP(7), primeP(11), primeP(13), primeP(17), primeP(19), primeP(23)], 3), ...sample([primeP(9), primeP(15), primeP(21), primeP(25), primeP(27), primeP(14)], 2)]),
    },
    {
      id: "last-digit",
      title: "Look at the last digit",
      subtitle: "Quick checks for 2, 5 and 10",
      intro: [
        {
          art: <Pic data={{ t: "rule", n: 374, by: 2 }} />,
          say: "Does 2 split 374? I am not going to divide. Every ten splits into 2s. So does every hundred. Only the ones digit can cause trouble.",
        },
        {
          art: <Pic data={{ t: "rule", n: 385, by: 5 }} />,
          say: "The same goes for 5 and for 10, because 10 = 2 × 5. For 2: the last digit is even. For 5: it is 0 or 5. For 10: it is 0. One look. Done.",
        },
      ],
      make: () => shuffle([ruleP(374, 2), ruleP(sample([385, 640, 1205], 1)[0], 5), ruleP(sample([457, 923, 1351], 1)[0], 2), ruleP(sample([552, 708, 314], 1)[0], 5), ruleP(sample([730, 2060, 505], 1)[0], 10)]),
    },
    {
      id: "digit-sum",
      title: "Add the digits",
      subtitle: "Quick checks for 3 and 9",
      intro: [
        {
          art: <Pic data={{ t: "rule", n: 471, by: 3 }} index={1} />,
          say: "Does 3 split 471? Here is a strange one. Add the digits. 4 + 7 + 1 = 12. 12 is in the 3 times table. So 3 splits 471.",
        },
        {
          art: <Pic data={{ t: "rule", n: 471, by: 3 }} index={1} />,
          say: "Why? A ten is 9 + 1. The 9 splits into 3s, and 1 is left over. A hundred is 99 + 1. Same thing. So each digit tells how many are left over. Add them and check that.",
        },
        {
          art: <Pic data={{ t: "rule", n: 738, by: 9 }} index={1} />,
          say: "It works for 9 too, because 9 and 99 also split into 9s. 7 + 3 + 8 = 18. 18 is in the 9 times table. So 9 splits 738.",
        },
      ],
      make: () => shuffle([ruleP(471, 3), ruleP(sample([252, 513, 834], 1)[0], 3), ruleP(sample([415, 721, 362], 1)[0], 3), ruleP(sample([738, 495, 2016], 1)[0], 9), ruleP(sample([564, 842, 375], 1)[0], 9)]),
    },
    {
      id: "four-six",
      title: "Checks for 4 and 6",
      subtitle: "Last two digits. Or two checks at once.",
      intro: [
        {
          art: <Pic data={{ t: "rule", n: 1316, by: 4 }} />,
          say: "For 4, look at the last TWO digits. Every hundred splits into 4s, because 100 = 4 × 25. So in 1,316 only the 16 matters. 16 is 4 × 4. Yes.",
        },
        {
          art: <Pic data={{ t: "rule", n: 414, by: 6 }} index={2} />,
          say: "For 6, do two checks. 6 = 2 × 3, so the number must pass the 2 check and the 3 check. 414 is even. 4 + 1 + 4 = 9. Both pass. 6 splits 414.",
        },
      ],
      make: () => shuffle([ruleP(1316, 4), ruleP(sample([524, 732, 1048], 1)[0], 4), ruleP(sample([318, 714, 926], 1)[0], 4), ruleP(sample([414, 252, 738], 1)[0], 6), ruleP(sample([256, 453, 734], 1)[0], 6)]),
    },
    {
      id: "split",
      title: "What splits it?",
      subtitle: "Use every quick check",
      intro: [
        {
          art: <Pic data={{ t: "split", n: 90, set: [2, 3, 5, 6, 9, 10] }} />,
          say: "Put it all together. For each number, do the quick check. Last digit for 2, 5 and 10. Add the digits for 3 and 9. Both 2 and 3 for 6.",
        },
      ],
      make: () => sample([90, 135, 252, 420, 315, 144, 250, 396, 207, 1110], 4).map((n) => splitP(n)),
    },
    {
      id: "tree",
      title: "Prime trees",
      subtitle: "Split until nothing splits",
      intro: [
        {
          art: <Pic data={{ t: "tree", n: 12 }} vals={{ f0: 2, q0: 6 }} />,
          say: "Take 12. Split it into two numbers that multiply to make it. 2 × 6. The 2 is prime, so that branch is done. The 6 can still be split.",
        },
        {
          art: <Pic data={{ t: "tree", n: 12 }} vals={{ f0: 2, q0: 6, f1: 2, q1: 3 }} />,
          say: "6 is 2 × 3. Now every branch ends in a prime. 12 = 2 × 2 × 3. Start with any split you like. You always end with the same primes. Always.",
        },
      ],
      make: () => [treeP(12), ...sample([treeP(18), treeP(20), treeP(30), treeP(28), treeP(45)], 2), ...sample([treeP(24), treeP(36), treeP(60), treeP(48), treeP(72), treeP(90)], 2)],
    },
    {
      id: "gcf",
      title: "The ladder: biggest shared factor",
      subtitle: "And shrinking a fraction in one go",
      intro: [
        {
          art: <Pic data={{ t: "ladder", a: 12, b: 18, goal: "gcf" }} vals={{ f0: 2, d0: 6 }} />,
          say: "What is the biggest number that splits both 12 and 18? Build a ladder. Find anything that splits both. 2 does. Write 2 on the left. Divide both: 6 and 9.",
        },
        {
          art: <Pic data={{ t: "ladder", a: 12, b: 18, goal: "gcf" }} vals={{ f0: 2, d0: 6, f1: 3, d1: 2 }} index={5} />,
          say: "6 and 9 both split by 3. Divide again: 2 and 3. Nothing splits both of those. Done. Multiply the left side: 2 × 3 = 6. That is the biggest shared factor.",
        },
        {
          art: <Pic data={{ t: "ladder", a: 12, b: 18, goal: "shrink" }} vals={{ f0: 2, d0: 6, f1: 3, d1: 2 }} index={5} />,
          say: "Here is the lazy bonus. The bottom step is the fraction 12/18 shrunk as far as it goes: 2/3. One ladder and you never have to shrink twice.",
        },
      ],
      make: () => [
        ladderP(12, 18, "gcf"),
        ...sample([ladderP(8, 12, "gcf"), ladderP(20, 30, "gcf"), ladderP(18, 24, "gcf"), ladderP(16, 40, "gcf")], 2),
        ...sample([ladderP(12, 18, "shrink"), ladderP(24, 36, "shrink"), ladderP(18, 30, "shrink"), ladderP(20, 45, "shrink"), ladderP(28, 42, "shrink")], 2),
      ],
    },
    {
      id: "lcm",
      title: "The ladder: smallest shared multiple",
      subtitle: "The pieces two fractions can share",
      intro: [
        {
          art: <Pic data={{ t: "ladder", a: 4, b: 6, goal: "lcm" }} vals={{ f0: 2, d0: 2 }} index={3} />,
          say: "4 and 6. What is the smallest number both go into? Build the same ladder. 2 splits both. Left over: 2 and 3. This time multiply the whole L shape: 2 × 2 × 3 = 12.",
        },
        {
          art: <Pic data={{ t: "ladder", a: 4, b: 6, goal: "lcm" }} vals={{ f0: 2, d0: 2 }} index={3} />,
          say: "Why bother? To add fourths and sixths, slicing both ways gives 24 pieces. But twelfths work too, and 12 is smaller. Smaller numbers. Less work. My favorite.",
        },
      ],
      make: () => [ladderP(4, 6, "lcm"), ...sample([ladderP(6, 8, "lcm"), ladderP(6, 9, "lcm"), ladderP(8, 12, "lcm"), ladderP(10, 15, "lcm"), ladderP(9, 12, "lcm"), ladderP(4, 10, "lcm")], 4)],
    },
  ],
  notes: [
    {
      title: "Factors",
      art: <Pic data={{ t: "rect", n: 18 }} vals={{ r0: 3, r1: 2, r2: 1 }} />,
      body: "A factor of a number goes into it with nothing left over. Factors come in pairs, and each pair is a rectangle of dots. 18 = 1 × 18 = 2 × 9 = 3 × 6.",
    },
    {
      title: "Primes",
      art: <Pic data={{ t: "prime", n: 11 }} vals={{ r: 0 }} />,
      body: "A prime number has exactly two factors: 1 and itself. Its dots only make one long row. The first primes are 2, 3, 5, 7, 11, 13, 17, 19, 23. The number 1 is not prime.",
    },
    {
      title: "Quick checks",
      art: <Pic data={{ t: "rule", n: 252, by: 3 }} index={1} />,
      body: "2: the last digit is even. 5: the last digit is 0 or 5. 10: the last digit is 0. 4: the last two digits are in the 4 times table. 3: the digits add up to a number in the 3 times table. 9: the digits add up to a number in the 9 times table. 6: it passes both the 2 check and the 3 check.",
    },
    {
      title: "Prime trees",
      art: <Pic data={{ t: "tree", n: 30 }} vals={{ f0: 2, q0: 15, f1: 3, q1: 5 }} />,
      body: "Keep splitting a number until every branch ends in a prime. It does not matter how you start. Every number has exactly one set of prime factors. 30 = 2 × 3 × 5.",
    },
    {
      title: "The ladder",
      art: <Pic data={{ t: "ladder", a: 12, b: 18, goal: "lcm" }} vals={{ f0: 2, d0: 6, f1: 3, d1: 2 }} index={5} />,
      body: "Divide two numbers by anything that splits both, again and again. The left side multiplied is their biggest shared factor. The left side times the bottom step is their smallest shared multiple. The bottom step by itself is the shrunk fraction.",
    },
  ],
};

export default function Factors({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
