import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { JumpsBoard } from "./board";
import { WAYS, addP, overP, pickP, sameP, upP, type JumpsData, type JumpsProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: JumpsData; index?: number; vals?: BoardProps<JumpsData>["vals"] }) => (
  <JumpsBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);

export const def: KitModuleDef<JumpsProblem> = {
  id: "jumps",
  title: "Friendly Jumps",
  host: "Louie",
  color: "#0F9B8E",
  kicker: "Adding and subtracting without the borrowing",
  blurb:
    "Hi. I am Louie. Carrying and borrowing make me sleepy. So I hop along a number line and land on friendly numbers. Tens. Hundreds. Easy spots.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={JumpsBoard} host="Louie" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "to-ten",
      title: "Hop to a ten",
      subtitle: "38 + 7 is 38 + 2 + 5",
      intro: [
        {
          art: <Pic data={{ t: "add", a: 38, b: 7, style: "bridge" }} vals={{ h0: 2, l0: 40 }} />,
          say: "38 + 7. I do not count seven fingers. I hop 2 and land on 40. Tens are friendly places to stand.",
        },
        {
          art: <Pic data={{ t: "add", a: 38, b: 7, style: "bridge" }} vals={{ h0: 2, l0: 40, h1: 5, l1: 45 }} />,
          say: "I used 2 of the 7. So 5 are left. 40 + 5 is 45. Two tiny hops instead of one hard one. You pick the hops. I just say which ones are friendly.",
        },
      ],
      make: () => [addP(38, 7), ...sample([addP(47, 8), addP(56, 9), addP(68, 5), addP(29, 6), addP(75, 8), addP(87, 6)], 4)],
    },
    {
      id: "tens-first",
      title: "Tens, then ones",
      subtitle: "Big hops first",
      intro: [
        {
          art: <Pic data={{ t: "add", a: 46, b: 37, style: "tens" }} vals={{ h0: 30, l0: 76 }} />,
          say: "46 + 37. Hop the tens first. 30 is 3 tens, so only the tens digit changes. 46, 56, 66, 76. Green hops are tens.",
        },
        {
          art: <Pic data={{ t: "add", a: 46, b: 37, style: "tens" }} vals={{ h0: 30, l0: 76, h1: 4, l1: 80, h2: 3, l2: 83 }} />,
          say: "7 are left. Hop 4 to land on 80. Then the last 3. 83. I never carried anything. Orange hops are ones.",
        },
      ],
      make: () => [addP(46, 37, "tens"), ...sample([addP(25, 48, "tens"), addP(54, 29, "tens"), addP(37, 45, "tens"), addP(63, 28, "tens"), addP(48, 36, "tens")], 4)],
    },
    {
      id: "too-far",
      title: "Hop too far, hop back",
      subtitle: "+29 is +30, then back 1",
      intro: [
        {
          art: <Pic data={{ t: "over", a: 56, b: 29, round: 30, op: "+" }} index={1} />,
          say: "56 + 29. Ugh, 29. But 29 is almost 30, and adding 30 is easy. 56 + 30 = 86.",
        },
        {
          art: <Pic data={{ t: "over", a: 56, b: 29, round: 30, op: "+" }} index={2} />,
          say: "I hopped 1 too far. So I hop back 1. 85. It works for taking away too: take away 30, then put 1 back.",
        },
      ],
      make: () => [
        overP(56, 29, "+"),
        ...shuffle([
          ...sample([overP(37, 49, "+"), overP(64, 19, "+"), overP(45, 38, "+")], 1),
          ...sample([overP(145, 98, "+"), overP(238, 199, "+"), overP(326, 97, "+")], 1),
          ...sample([overP(83, 19, "-"), overP(72, 29, "-"), overP(64, 38, "-")], 1),
          ...sample([overP(345, 98, "-"), overP(520, 199, "-"), overP(431, 97, "-")], 1),
        ]),
      ],
    },
    {
      id: "count-up",
      title: "Count up to subtract",
      subtitle: "How far from 47 to 83?",
      intro: [
        {
          art: <Pic data={{ t: "up", from: 47, to: 83 }} vals={{ l0: 50, h0: 3 }} />,
          say: "83 − 47 asks: how far apart are they? So I start at 47 and hop UP to 83. First hop: 3, to land on 50.",
        },
        {
          art: <Pic data={{ t: "up", from: 47, to: 83 }} vals={{ l0: 50, h0: 3, l1: 80, h1: 30, l2: 83, h2: 3 }} />,
          say: "Then 30 to reach 80. Then 3 more. My hops were 3, 30 and 3. Add them: 36. That is 83 − 47. This is how people count change at a shop.",
        },
      ],
      make: () => [upP(83, 47), ...sample([upP(62, 28), upP(71, 36), upP(54, 19), upP(90, 63), upP(85, 47), upP(73, 38)], 4)],
    },
    {
      id: "slide",
      title: "Slide both numbers",
      subtitle: "83 − 47 is the same as 86 − 50",
      intro: [
        {
          art: <Pic data={{ t: "same", a: 83, b: 47, goal: "ten" }} />,
          say: "Here is a sneaky one. 83 − 47 is the gap between 47 and 83. If I slide both numbers up by 3, the gap does not change.",
        },
        {
          art: <Pic data={{ t: "same", a: 83, b: 47, goal: "ten" }} vals={{ s: 3 }} />,
          say: "Now it is 86 − 50. Taking away 50 is easy. 36. Same answer, no borrowing. Think of two kids. They both get 3 years older. One is still the same number of years older than the other.",
        },
      ],
      make: () => [
        sameP(83, 47, "ten"),
        ...sample([sameP(62, 28, "ten"), sameP(74, 36, "ten"), sameP(91, 59, "ten"), sameP(55, 17, "ten")], 2),
        ...sample([sameP(250, 98, "hundred"), sameP(503, 198, "hundred"), sameP(431, 297, "hundred")], 2),
      ],
    },
    {
      id: "zeros",
      title: "Across the zeros",
      subtitle: "1,000 − 387 with nothing to borrow",
      intro: [
        {
          art: <Pic data={{ t: "same", a: 1000, b: 387, goal: "nines" }} />,
          say: "1,000 − 387. The school way borrows across three zeros. That is where everybody slips. So slide both numbers down by 1.",
        },
        {
          art: <Pic data={{ t: "same", a: 1000, b: 387, goal: "nines" }} vals={{ s: -1, d2: 6, d1: 1, d0: 3 }} />,
          say: "999 − 386. Every column is 9 take away something. Nothing to borrow. 6, 1, 3. The answer is 613. Same gap as before.",
        },
      ],
      make: () => [sameP(1000, 387, "nines"), ...sample([sameP(500, 164, "nines"), sameP(400, 237, "nines"), sameP(2000, 756, "nines"), sameP(800, 246, "nines"), sameP(1000, 528, "nines"), sameP(700, 359, "nines")], 4)],
    },
    {
      id: "big-up",
      title: "Big count-ups",
      subtitle: "Hop to a ten, then a hundred",
      intro: [
        {
          art: <Pic data={{ t: "up", from: 278, to: 503 }} vals={{ l0: 280, h0: 2, l1: 300, h1: 20 }} />,
          say: "503 − 278. Count up from 278. Hop 2 to reach 280. Hop 20 to reach 300. Small hops get you to friendly ground.",
        },
        {
          art: <Pic data={{ t: "up", from: 278, to: 503 }} vals={{ l0: 280, h0: 2, l1: 300, h1: 20, l2: 500, h2: 200, l3: 503, h3: 3 }} />,
          say: "Then one big blue hop of 200 to reach 500. Then 3 more. Add the hops: 200 + 20 + 2 + 3 = 225. Blue hops are hundreds.",
        },
      ],
      make: () => [upP(503, 278), ...sample([upP(620, 385), upP(400, 163), upP(912, 547), upP(705, 468), upP(830, 276)], 4)],
    },
    {
      id: "pick",
      title: "Pick your way",
      subtitle: "Every way works. Choose the lazy one.",
      intro: [
        {
          art: <Pic data={{ t: "pick", a: 452, b: 199, ways: ["up", "over", "same"] }} vals={{ way: WAYS.indexOf("over") }} index={3} />,
          say: "You know four easy ways to subtract now. They all give the same answer. So look at the numbers first, and pick the way that is least work.",
        },
        {
          art: <Pic data={{ t: "same", a: 600, b: 275, goal: "nines" }} vals={{ s: -1, d2: 3, d1: 2, d0: 5 }} />,
          say: "Almost a round number? Take the round number away and fix it. Lots of zeros on top? Slide down 1. Not sure? Count up. Counting up always works.",
        },
      ],
      make: () =>
        shuffle([
          pickP(81, 49, ["up", "over", "same"]),
          pickP(452, 199, ["up", "over", "same"]),
          pickP(600, 275, ["up", "nines"]),
          ...sample([pickP(73, 38, ["up", "over", "same"]), pickP(92, 57, ["up", "over", "same"])], 1),
          ...sample([pickP(1000, 428, ["up", "nines"]), pickP(900, 463, ["up", "nines"])], 1),
        ]),
    },
  ],
  notes: [
    {
      title: "Friendly numbers",
      art: <Pic data={{ t: "add", a: 47, b: 8, style: "bridge" }} vals={{ h0: 3, l0: 50, h1: 5, l1: 55 }} />,
      body: "Tens and hundreds are easy to add to and easy to start from. So break a hard hop into small hops that land on them. 47 + 8 is 47 + 3 + 5.",
    },
    {
      title: "Hop colors",
      art: <Pic data={{ t: "up", from: 278, to: 503 }} vals={{ l0: 280, h0: 2, l1: 300, h1: 20, l2: 500, h2: 200, l3: 503, h3: 3 }} />,
      body: "The color of a hop tells its size. Orange hops are ones. Green hops are tens. Blue hops are hundreds. They are the same colors as everywhere else in The Easy Way.",
    },
    {
      title: "Hop too far, hop back",
      art: <Pic data={{ t: "over", a: 64, b: 19, round: 20, op: "+" }} index={2} />,
      body: "If a number is almost round, use the round number and then fix the little bit. Adding 19 is adding 20, then back 1. Taking away 98 is taking away 100, then putting 2 back.",
    },
    {
      title: "Subtracting is finding a gap",
      art: <Pic data={{ t: "up", from: 36, to: 71 }} vals={{ l0: 40, h0: 4, l1: 70, h1: 30, l2: 71, h2: 1 }} />,
      body: "71 − 36 asks how far it is from 36 to 71. Start at the small number and hop up to the big one. Add your hops. You never borrow.",
    },
    {
      title: "Slide both",
      art: <Pic data={{ t: "same", a: 62, b: 28, goal: "ten" }} vals={{ s: 2 }} />,
      body: "If you add the same amount to both numbers, the gap between them stays the same. So make the second number friendly. 62 − 28 is the same as 64 − 30.",
    },
    {
      title: "Across the zeros",
      art: <Pic data={{ t: "same", a: 500, b: 164, goal: "nines" }} vals={{ s: -1, d2: 3, d1: 3, d0: 6 }} />,
      body: "When the top number is all zeros, slide both numbers down by 1. 500 − 164 becomes 499 − 163. Now every column can be done by itself.",
    },
  ],
};

export default function Jumps({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
