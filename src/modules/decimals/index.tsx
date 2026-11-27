import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { DcBoard } from "./board";
import { addP, cmpP, gridP, readP, sameP, slideP, wholeP, zeroP, type DcData, type DcProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: DcData; index?: number; vals?: BoardProps<DcData>["vals"] }) => (
  <DcBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);
const pick1 = <T,>(list: T[]) => sample(list, 1)[0];

export const def: KitModuleDef<DcProblem> = {
  id: "decimals",
  title: "The Fence Stays",
  host: "Louie",
  color: "#DB2777",
  kicker: "Decimals, where the dot never moves",
  blurb:
    "Louie again. You know the decimal fence from Connect the Dots Division. People say the dot jumps around when you multiply. It does not. Moving a fence is hard work. The fence stays. The digits slide. That is so much easier to remember.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={DcBoard} host="Louie" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "read",
      title: "Past the fence",
      subtitle: "Tenths and hundredths",
      intro: [
        {
          art: <Pic data={{ t: "read", h: 130 }} index={1} />,
          say: "The columns do not stop at the ones. Cut a one into 10 equal pieces and you get tenths. They live just past the fence, in pink. This is 1 one and 3 tenths: 1.3.",
        },
        {
          art: <Pic data={{ t: "read", h: 125 }} index={1} />,
          say: "Cut a tenth into 10 pieces and you get hundredths. Cyan. This is 1.25. The fence, the little dot, just marks where the whole ones end. It never moves.",
        },
      ],
      make: () => [readP(130), readP(125), ...shuffle([readP(pick1([240, 320, 410])), readP(pick1([236, 152, 341])), readP(pick1([60, 80, 40]))])],
    },
    {
      id: "zero",
      title: "Zero holds the spot",
      subtitle: "0.4, 0.40 and 0.04",
      intro: [
        {
          art: <Pic data={{ t: "read", h: 4 }} index={1} />,
          say: "This is 4 hundredths. No ones. No tenths. If I just wrote 4, nobody could tell. So zeros hold the empty spots: 0.04. You met this zero in division.",
        },
        {
          art: <Pic data={{ t: "zero", h: 40 }} index={1} />,
          say: "A zero in the MIDDLE matters. It pushes the 4 into smaller pieces. A zero on the END changes nothing. 0.4 and 0.40 are the same: 4 tenths and no hundredths.",
        },
      ],
      make: () => [readP(4), zeroP(40), ...shuffle([readP(pick1([205, 108, 306])), readP(pick1([7, 9, 3])), zeroP(pick1([70, 130, 250]))])],
    },
    {
      id: "bigger",
      title: "Which is bigger?",
      subtitle: "Line up the fence, read from the left",
      intro: [
        {
          art: <Pic data={{ t: "cmp", a: 50, b: 45 }} />,
          say: "0.5 or 0.45? Lots of people say 0.45, because 45 is more than 5. Do not count digits. Line the numbers up at the fence.",
        },
        {
          art: <Pic data={{ t: "cmp", a: 50, b: 45 }} vals={{ col: -1 }} index={2} />,
          say: "Read from the left. Ones: both 0. Tenths: 5 against 4. Done. 0.5 is bigger. The first column that is different decides, and I stop reading. That is the lazy part.",
        },
      ],
      make: () => [cmpP(50, 45), ...shuffle([cmpP(...pick1<[number, number]>([[30, 12], [60, 9], [20, 15]])), cmpP(...pick1<[number, number]>([[120, 119], [230, 203], [145, 150]])), cmpP(...pick1<[number, number]>([[8, 10], [7, 30], [90, 100]])), cmpP(...pick1<[number, number]>([[356, 365], [41, 14], [208, 280]]))])],
    },
    {
      id: "times-ten",
      title: "Times ten: slide left",
      subtitle: "The digits move. The fence does not.",
      intro: [
        {
          art: <Pic data={{ t: "slide", h: 340, steps: 1, dir: "×" }} />,
          say: "3.4 × 10. Ten of anything is worth one column more. Ten tenths make a one. Ten ones make a ten. So every digit slides one column to the left.",
        },
        {
          art: <Pic data={{ t: "slide", h: 340, steps: 1, dir: "×" }} vals={{ way: 1, n: 1 }} index={3} />,
          say: "The 3 slid into the tens. The 4 slid across the fence into the ones. 34. The fence did not move at all. Times 100 is two slides, because 100 is ten tens.",
        },
      ],
      make: () => [slideP(340, 1, "×"), ...shuffle([slideP(pick1([25, 75, 45]), 1, "×"), slideP(pick1([120, 250, 360]), 1, "×"), slideP(pick1([120, 230, 45]), 2, "×"), slideP(pick1([7, 9, 5]), 2, "×")])],
    },
    {
      id: "divide-ten",
      title: "Divide by ten: slide right",
      subtitle: "Same slide, other way",
      intro: [
        {
          art: <Pic data={{ t: "slide", h: 3400, steps: 1, dir: "÷" }} />,
          say: "34 ÷ 10. Sharing by ten makes every digit worth one column less. So the digits slide to the right.",
        },
        {
          art: <Pic data={{ t: "slide", h: 3400, steps: 1, dir: "÷" }} vals={{ way: 2, n: 1 }} index={3} />,
          say: "The 4 slid across the fence into the tenths. 3.4. If a digit slides away from the ones, a zero holds its old spot: 5 ÷ 100 is 0.05.",
        },
      ],
      make: () => [slideP(3400, 1, "÷"), ...shuffle([slideP(pick1([700, 300, 900]), 1, "÷"), slideP(pick1([250, 480, 160]), 1, "÷"), slideP(pick1([500, 800, 200]), 2, "÷"), slideP(pick1([4500, 2300, 1200]), 2, "÷")])],
    },
    {
      id: "add",
      title: "Line up the fence",
      subtitle: "Adding and taking away",
      intro: [
        {
          art: <Pic data={{ t: "add", a: 250, b: 134, op: "+" }} />,
          say: "2.5 + 1.34. Line the two fences up, one right above the other. Now every column holds the same kind of piece. An empty spot counts as 0.",
        },
        {
          art: <Pic data={{ t: "add", a: 250, b: 134, op: "+" }} vals={{ "c-2": 4, "c-1": 8, c0: 3 }} />,
          say: "Add each column, starting on the right. Hundredths 4. Tenths 8. Ones 3. Answer 3.84. If a column makes more than 9, trade ten of them for 1 in the next column, just like always.",
        },
      ],
      make: () => [
        addP(250, 134, "+"),
        ...shuffle([
          addP(...pick1<[number, number]>([[120, 340], [410, 250], [230, 160]]), "+"),
          addP(...pick1<[number, number]>([[260, 170], [380, 250], [145, 270]]), "+"),
          addP(...pick1<[number, number]>([[480, 230], [395, 142], [670, 250]]), "−"),
          addP(...pick1<[number, number]>([[275, 60], [348, 125], [590, 380]]), "−"),
        ]),
      ],
    },
    {
      id: "times",
      title: "A piece of a piece",
      subtitle: "0.3 × 0.4 and 3 × 0.4",
      intro: [
        {
          art: <Pic data={{ t: "whole", k: 3, tenths: 4 }} vals={{ n: 12 }} />,
          say: "3 × 0.4 is 3 groups of 4 tenths. That is 12 tenths. Ten tenths make a whole, so 12 tenths is 1.2. Multiply as if the fence was not there, then see what kind of pieces you have.",
        },
        {
          art: <Pic data={{ t: "grid", a: 3, b: 4 }} vals={{ n: 12 }} index={2} />,
          say: "0.3 × 0.4 is 0.4 OF 0.3. Pink is 0.3. Blue cuts off 0.4 of it. 12 little squares get both colors, and each one is a hundredth. 0.12. Tenths times tenths make hundredths.",
        },
      ],
      make: () => [wholeP(3, 4), gridP(3, 4), ...shuffle([wholeP(...pick1<[number, number]>([[4, 6], [5, 3], [2, 7]])), gridP(...pick1<[number, number]>([[2, 6], [5, 5], [7, 2]])), gridP(...pick1<[number, number]>([[4, 4], [6, 3], [8, 5]]))])],
    },
    {
      id: "names",
      title: "One amount, three names",
      subtitle: "0.25 = 25/100 = 25%",
      intro: [
        {
          art: <Pic data={{ t: "same", h: 25 }} vals={{ f: 25, p: 25 }} />,
          say: "A decimal, a fraction and a percent are three names for the same thing. 0.25 is 25 hundredths. As a fraction: 25/100. Percent means out of 100, so 25%.",
        },
        {
          art: <Pic data={{ t: "same", h: 50 }} vals={{ f: 50, p: 50 }} />,
          say: "And fractions can shrink. 50/100 is 1/2. So 0.5, 50% and one half are all the same amount. Learn a few of these by heart and you can be lazy forever.",
        },
      ],
      make: () => [sameP(25), ...sample([50, 75, 10, 20, 40, 5, 60, 80], 3).map(sameP), sameP(pick1([37, 9, 63]))],
    },
  ],
  notes: [
    {
      title: "The fence",
      art: <Pic data={{ t: "read", h: 236 }} index={1} />,
      body: "The decimal point is a fence between the ones and the tenths. Left of it are whole things. Right of it are pieces: tenths (pink), then hundredths (cyan). Each column is ten times smaller than the one on its left.",
    },
    {
      title: "Zeros",
      art: <Pic data={{ t: "zero", h: 40 }} index={1} />,
      body: "A zero between the fence and a digit holds a spot: 0.04 is not 0.4. A zero on the far right end changes nothing: 0.4 is 0.40.",
    },
    {
      title: "Comparing",
      art: <Pic data={{ t: "cmp", a: 120, b: 119 }} vals={{ col: -1 }} index={2} />,
      body: "Line the numbers up at the fence and read from the left. The first column where the digits differ decides. More digits does not mean a bigger number.",
    },
    {
      title: "Times and divide by 10",
      art: <Pic data={{ t: "slide", h: 25, steps: 1, dir: "×" }} vals={{ way: 1, n: 1 }} index={3} />,
      body: "Multiplying by 10 slides every digit one column left. Dividing by 10 slides every digit one column right. For 100, slide two columns. The fence never moves.",
    },
    {
      title: "Adding and taking away",
      art: <Pic data={{ t: "add", a: 260, b: 170, op: "+" }} vals={{ "c-1": 13, c0: 4 }} />,
      body: "Line up the fences so each column holds the same kind of piece. Then add or subtract column by column from the right, trading ten for one when you need to.",
    },
    {
      title: "Multiplying",
      art: <Pic data={{ t: "grid", a: 5, b: 5 }} vals={{ n: 25 }} index={2} />,
      body: "Multiply the numbers as if there were no fence. Then ask what kind of pieces you made. Whole times tenths gives tenths. Tenths times tenths gives hundredths. 0.5 × 0.5 = 0.25.",
    },
  ],
};

export default function Decimals({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
