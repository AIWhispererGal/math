import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { RtBoard } from "./board";
import { batchP, blocksP, gridP, movesP, sameP, unitP, type Col, type RtData, type RtProblem } from "./problems";

const Pic = ({ data, vals = {} }: { data: RtData; vals?: BoardProps<RtData>["vals"] }) => <RtBoard data={data} vals={vals} index={0} step={null} submit={() => {}} />;
const pick1 = <T,>(list: T[]) => sample(list, 1)[0];
const lemon: Col[] = [
  { x: 2, y: 3 },
  { x: 4, y: 6, how: "×2", ask: "y" },
  { x: 6, y: 9, how: "×3", ask: "y" },
];
const pencils: Col[] = [
  { x: 4, y: 12 },
  { x: 1, y: 3, how: "÷4", ask: "y" },
  { x: 7, y: 21, how: "×7", ask: "y" },
];
const stickers: Col[] = [
  { x: 8, y: 12 },
  { x: 4, y: 6, how: "half", ask: "y" },
  { x: 12, y: 18, how: "add", ask: "y" },
];

export const def: KitModuleDef<RtProblem> = {
  id: "ratios",
  title: "Batches and Blocks",
  host: "Leo",
  color: "#0891B2",
  kicker: "Ratios and percent, one easy piece at a time",
  blurb:
    "Leo here. Here is my laziest trick of all. I never work out the hard amount. I find an easy amount first. One batch. One pencil. One ten-percent block. Then I build the hard one out of easy ones.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={RtBoard} host="Leo" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "batches",
      title: "Same recipe, more batches",
      subtitle: "Both rows grow together",
      intro: [
        {
          art: <Pic data={{ t: "table", top: "lemons", bot: "cups", cols: lemon }} />,
          say: "My lemonade is 2 lemons for every 3 cups of water. That is a ratio: 2 to 3. It is a recipe. It does not say how much to make. It says how the two things go together.",
        },
        {
          art: <Pic data={{ t: "table", top: "lemons", bot: "cups", cols: lemon }} vals={{ c1: 6, c2: 9 }} />,
          say: "Two batches is 4 lemons and 6 cups. Three batches is 6 and 9. Whatever I do to one row, I do to the other. Then it still tastes the same. That table is called a ratio table.",
        },
      ],
      make: () => [
        batchP("lemons", "cups", 2, 3, [2, 3]),
        ...shuffle([
          batchP("red", "white", ...pick1<[number, number]>([[1, 4], [2, 5], [3, 2]]), [2, 5]),
          batchP("eggs", "cups", ...pick1<[number, number]>([[3, 2], [2, 1], [3, 4]]), [3, 4]),
          batchP("scoops", "cups", ...pick1<[number, number]>([[2, 7], [3, 5], [4, 3]]), [2, 10]),
        ]),
      ],
    },
    {
      id: "one",
      title: "Find one first",
      subtitle: "The laziest column in the table",
      intro: [
        {
          art: <Pic data={{ t: "table", top: "pencils", bot: "cents", cols: pencils }} />,
          say: "4 pencils cost 12 cents. What do 7 cost? Going from 4 to 7 is ugly. So I do not go there. I go to 1 first.",
        },
        {
          art: <Pic data={{ t: "table", top: "pencils", bot: "cents", cols: pencils }} vals={{ c1: 3, c2: 21 }} />,
          say: "Share both rows by 4: one pencil costs 3 cents. From 1 you can get anywhere. Times 7: seven pencils cost 21 cents. Finding one first works for every problem like this.",
        },
      ],
      make: () => [
        unitP("pencils", "cents", 4, 12, 7),
        ...shuffle([
          unitP("tickets", "dollars", ...pick1<[number, number, number]>([[3, 15, 5], [2, 14, 5], [4, 20, 9]])),
          unitP("hours", "miles", ...pick1<[number, number, number]>([[2, 8, 5], [3, 12, 7], [5, 30, 3]])),
          unitP("bags", "apples", ...pick1<[number, number, number]>([[5, 40, 3], [6, 30, 4], [3, 27, 2]])),
        ]),
      ],
    },
    {
      id: "moves",
      title: "Half, then add",
      subtitle: "Build an awkward amount from easy ones",
      intro: [
        {
          art: <Pic data={{ t: "table", top: "stickers", bot: "cents", cols: stickers }} />,
          say: "8 stickers cost 12 cents. I want 12 stickers. I could find one first. But here is an even lazier way. 12 is 8 and half of 8.",
        },
        {
          art: <Pic data={{ t: "table", top: "stickers", bot: "cents", cols: stickers }} vals={{ c1: 6, c2: 18 }} />,
          say: "Half the column: 4 stickers cost 6. Then add the two columns: 8 + 4 = 12 stickers, and 12 + 6 = 18 cents. You may add columns, halve them, double them. The recipe stays the same.",
        },
      ],
      make: () => [movesP("stickers", "cents", 8, 12), ...sample([movesP("cans", "dollars", 4, 10), movesP("laps", "minutes", 6, 8), movesP("cups", "spoons", 10, 4), movesP("rides", "tokens", 2, 14), movesP("boxes", "crayons", 6, 20)], 3)],
    },
    {
      id: "same",
      title: "Same mix or not?",
      subtitle: "Make one row match, then look",
      intro: [
        {
          art: <Pic data={{ t: "same", top: "red", bot: "white", a: [2, 3], b: [4, 5], k: 2 }} />,
          say: "Mix A: 2 red to 3 white. Mix B: 4 red to 5 white. Are they the same pink? You cannot tell by looking at the numbers.",
        },
        {
          art: <Pic data={{ t: "same", top: "red", bot: "white", a: [2, 3], b: [4, 5], k: 2 }} vals={{ s: 6 }} />,
          say: "So make 2 batches of Mix A. Now both have 4 red. A has 6 white. B has only 5. Not the same. B has less white, so B is a darker pink. Make one row match, and the other row tells you.",
        },
      ],
      make: () => [
        sameP("red", "white", [2, 3], [4, 5]),
        ...shuffle([
          sameP("red", "white", ...pick1<[[number, number], [number, number]]>([[[1, 3], [3, 9]], [[2, 5], [6, 15]], [[3, 4], [6, 8]]])),
          sameP("juice", "water", ...pick1<[[number, number], [number, number]]>([[[1, 2], [3, 7]], [[2, 3], [6, 10]], [[3, 5], [6, 11]]])),
          sameP("blue", "yellow", ...pick1<[[number, number], [number, number]]>([[[2, 1], [8, 3]], [[3, 2], [9, 5]], [[1, 4], [2, 7]]])),
        ]),
      ],
    },
    {
      id: "percent",
      title: "Percent means out of 100",
      subtitle: "A hundred little squares",
      intro: [
        {
          art: <Pic data={{ t: "grid", n: 30 }} vals={{ p: 30, rest: 70 }} />,
          say: "Percent is a ratio where the second number is always 100. Per cent: for each hundred. 30 squares shaded out of 100 is 30 percent. The sign % is just a squashed-up 100.",
        },
        {
          art: <Pic data={{ t: "grid", n: 25 }} vals={{ p: 25, rest: 75 }} />,
          say: "The whole thing is always 100%. So if 25% is shaded, 75% is not. And 25% is a quarter of the square. 50% is half. Those two are worth knowing by heart.",
        },
      ],
      make: () => [gridP(30), ...shuffle([gridP(pick1([50, 25])), gridP(pick1([75, 20, 10])), gridP(pick1([45, 62, 8, 91]))])],
    },
    {
      id: "blocks",
      title: "The ten percent block",
      subtitle: "Cut it in ten. Count blocks.",
      intro: [
        {
          art: <Pic data={{ t: "blocks", total: 80, pct: 30, unit: "" }} />,
          say: "30% of 80. I am not doing that directly. I cut 80 into ten equal blocks. Each block is 10%. Dividing by ten is easy: slide the digits. One block is 8.",
        },
        {
          art: <Pic data={{ t: "blocks", total: 80, pct: 30, unit: "" }} vals={{ block: 8, whole: 24 }} />,
          say: "30% is 3 blocks. 3 × 8 = 24. Done. Find one block first, then count blocks. It is the same trick as finding one pencil.",
        },
      ],
      make: () => [blocksP(30, 80), ...shuffle([blocksP(10, pick1([250, 70, 130])), blocksP(pick1([20, 40]), pick1([150, 60, 90])), blocksP(pick1([70, 60]), pick1([40, 50, 30])), blocksP(pick1([90, 80]), pick1([20, 200]))])],
    },
    {
      id: "half-blocks",
      title: "Half a block",
      subtitle: "5%, 15%, 25%",
      intro: [
        {
          art: <Pic data={{ t: "blocks", total: 60, pct: 15, unit: "" }} vals={{ block: 6 }} />,
          say: "15% of 60. One block is 6. But 15% is a block and a half. No problem. 5% is half a block: 3.",
        },
        {
          art: <Pic data={{ t: "blocks", total: 60, pct: 15, unit: "" }} vals={{ block: 6, half: 3, part: 9 }} />,
          say: "A block and half a block: 6 + 3 = 9. So 15% of 60 is 9. With blocks and half blocks you can build almost any percent in your head.",
        },
      ],
      make: () => [blocksP(15, 60), ...shuffle([blocksP(5, pick1([80, 40, 120])), blocksP(25, pick1([40, 80, 120])), blocksP(15, pick1([40, 80, 20])), blocksP(pick1([35, 45]), pick1([20, 40, 60]))])],
    },
    {
      id: "sale",
      title: "Sale prices and extras",
      subtitle: "Take the blocks off, or add them on",
      intro: [
        {
          art: <Pic data={{ t: "blocks", total: 50, pct: 20, unit: "$", sale: "off" }} vals={{ block: 5, whole: 10 }} />,
          say: "A $50 game is 20% off. One block is $5. Two blocks are $10. That is how much comes OFF the price.",
        },
        {
          art: <Pic data={{ t: "blocks", total: 50, pct: 20, unit: "$", sale: "off" }} vals={{ block: 5, whole: 10, end: 40 }} />,
          say: "50 − 10 = 40. You pay $40. A tip or a tax works the other way: find the blocks, then ADD them on. Blocks first. Then decide whether to take them off or put them on.",
        },
      ],
      make: () => [
        blocksP(20, 50, "$", "off"),
        ...shuffle([
          blocksP(pick1([30, 40]), pick1([70, 60, 90]), "$", "off"),
          blocksP(25, pick1([80, 40, 120]), "$", "off"),
          blocksP(pick1([10, 20]), pick1([40, 30, 60]), "$", "more"),
          blocksP(15, pick1([40, 60, 20]), "$", "more"),
        ]),
      ],
    },
  ],
  notes: [
    {
      title: "Ratios",
      art: <Pic data={{ t: "table", top: "lemons", bot: "cups", cols: lemon }} vals={{ c1: 6, c2: 9 }} />,
      body: "A ratio says how two amounts go together: 2 lemons for every 3 cups. In a ratio table, whatever you do to one row you do to the other. Double both, halve both, times both by 7. The recipe stays the same.",
    },
    {
      title: "Find one first",
      art: <Pic data={{ t: "table", top: "pencils", bot: "cents", cols: pencils }} vals={{ c1: 3, c2: 21 }} />,
      body: "If you cannot see how to get from one amount to another, go through 1. Share both rows to find what goes with 1. Then times both rows to get what you want. Grown-ups call the 1 column the unit rate.",
    },
    {
      title: "Percent",
      art: <Pic data={{ t: "grid", n: 25 }} vals={{ p: 25, rest: 75 }} />,
      body: "Percent means out of 100. 25% is 25 out of every 100. The whole is always 100%. Worth knowing by heart: 50% is half, 25% is a quarter, 10% is a tenth.",
    },
    {
      title: "Ten percent blocks",
      art: <Pic data={{ t: "blocks", total: 60, pct: 15, unit: "" }} vals={{ block: 6, half: 3, part: 9 }} />,
      body: "To find a percent of something, cut it into ten equal blocks by dividing by 10. Each block is 10%. Count as many blocks as you need. 5% is half a block. 1% is a tenth of a block.",
    },
    {
      title: "Off and on",
      art: <Pic data={{ t: "blocks", total: 50, pct: 20, unit: "$", sale: "off" }} vals={{ block: 5, whole: 10, end: 40 }} />,
      body: "A sale takes the percent off: find the blocks, then subtract. A tip or a tax puts the percent on: find the blocks, then add. Either way, the blocks come first.",
    },
  ],
};

export default function Ratios({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
