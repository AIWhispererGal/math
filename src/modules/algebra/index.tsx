import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { pick, sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { AlBoard } from "./board";
import { AhaWord, Covers } from "./heap";
import { ahaPartP, ahaPlusP, ahaTimesP, areaP, backP, giftsP, nameP, peekP, scaleP, type AlData, type AlProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: AlData; index?: number; vals?: BoardProps<AlData>["vals"] }) => (
  <AlBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);
const scale = (a: number, b: number, c: number, d: number): AlData => ({ t: "scale", a, b, c, d, x: (d - b) / (a - c), sym: "x" });
/** n different scale problems picked from a list of [a, b, c, d] */
const scales = (list: [number, number, number, number][], n: number) => sample(list, n).map((q) => scaleP(...q));

export const def: KitModuleDef<AlProblem> = {
  id: "algebra",
  title: "The Mystery Box",
  host: "Leo",
  color: "#C98A3C",
  kicker: "Algebra, where x is not scary",
  blurb:
    "Leo here. People see an x in their math and panic. I do not panic. Panicking is work. An x is just a cardboard box with a number hiding inside. I am too lazy to guess what is in it. So I use a scale and let the box tell me.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={AlBoard} host="Leo" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "heap",
      title: "The heap",
      subtitle: "A puzzle from a 3,500-year-old scroll",
      intro: [
        {
          art: <AhaWord />,
          say: "Hiding a number is an old trick. About 3,500 years ago in Egypt, a scribe named Ahmose copied math puzzles onto a long paper scroll. Many of them are about a heap. Their word for heap was aha. In their picture-writing it ended with a little heap and a little rolled-up scroll.",
        },
        {
          art: <Pic data={{ t: "aha", kind: "plus", cover: "heap", lines: ["A heap", "and 3 more", "make 10.", "How big is", "the heap?"], n: 3, total: 10, x: 7, guess: 0 }} />,
          say: "A heap is a pile nobody has counted yet. Think of grain. The puzzle gives you clues, and the clues tell you the number. A heap and 3 more make 10? Then the heap was 7. No counting grain. I like that.",
        },
        {
          art: <Covers />,
          say: "It does not have to be grain. A wrapped gift hides a number. So does my pile of laundry. Egypt wrote a whole word. About three thousand years later, people got even lazier and wrote one letter: x. Same idea.",
        },
      ],
      make: () => [
        ahaPlusP(3, 10),
        ahaTimesP(pick([3, 4]), 12, "gift"),
        ahaPlusP(pick([4, 5]), pick([9, 11]), "laundry"),
        ahaTimesP(pick([2, 5]), pick([10, 20]), "heap"),
        ahaPartP(4, 15),
        ahaPartP(...pick<[number, number]>([[2, 9], [3, 16], [5, 12], [2, 12], [3, 8]])),
      ],
    },
    {
      id: "peek",
      title: "What is in the box?",
      subtitle: "A box hides a number",
      intro: [
        {
          art: <Pic data={{ t: "peek", boxes: 1, dots: 3, x: 4, sym: "□" }} />,
          say: "This is a box. There is a number hiding in it. Next to it sit 3 loose dots. If I tell you the box holds 4, then the plate has 4 + 3 = 7 dots. Easy.",
        },
        {
          art: <Pic data={{ t: "peek", boxes: 2, dots: 1, x: 5, sym: "□" }} index={2} />,
          say: "One rule. In one problem, every box hides the SAME number. So two boxes that hold 5 each are 10. Plus 1 loose dot: 11.",
        },
      ],
      make: () => [peekP(1, 3, 4), ...sample([peekP(2, 1, 5), peekP(3, 2, 2), peekP(2, 0, 6), peekP(1, 5, 7), peekP(3, 4, 3), peekP(4, 1, 2)], 4)],
    },
    {
      id: "name",
      title: "Call it x",
      subtitle: "A lazy name for the box",
      intro: [
        {
          art: <Pic data={{ t: "peek", boxes: 2, dots: 3, x: 4, sym: "x", name: true }} index={1} />,
          say: "Drawing a box every time is work. So people gave the box a short name: x. Two boxes and 3 loose dots is written 2x + 3. The 2 is stuck to the x because it counts the boxes.",
        },
        {
          art: <Pic data={{ t: "peek", boxes: 2, dots: 3, x: 4, sym: "x", name: true }} index={2} />,
          say: "Careful. 2x + 3 is NOT 5x. Boxes and loose dots are different things, like 2 bags of apples and 3 apples. If x is 4, then 2x + 3 is 8 + 3 = 11.",
        },
        {
          art: <Pic data={{ t: "gifts", a: 2, b: 1, x: 3, y: 5 }} />,
          say: "What if two different numbers are hiding? Then use two kinds of wrapping. Red gifts are x. Blue gifts are y. Same wrapping, same number. Different wrapping, different number. Two reds and a blue: 2x + y.",
        },
      ],
      make: () => [
        nameP(2, 3, 4),
        ...shuffle([...sample([nameP(3, 1, 2), nameP(1, 4, 6), nameP(4, 2, 3)], 2), ...sample([peekP(2, 5, 3, "x"), peekP(4, 1, 2, "x"), peekP(3, 2, 5, "x")], 2)]),
        giftsP(...pick<[number, number, number, number]>([[2, 1, 3, 5], [1, 2, 4, 3], [3, 1, 2, 6], [2, 2, 5, 2]])),
      ],
    },
    {
      id: "level",
      title: "Keep the scale level",
      subtitle: "Do the same to both sides",
      intro: [
        {
          art: <Pic data={scale(1, 3, 0, 7)} />,
          say: "Now nobody tells you what is in the box. But the scale is level, so both sides weigh the same. A box and 3 dots balance 7 dots. That is what x + 3 = 7 means.",
        },
        {
          art: <Pic data={scale(1, 3, 0, 7)} vals={{ dt: 3 }} />,
          say: "Take 1 dot off each side. Still level! Do it 3 times and the box sits alone. It balances 4 dots. So x = 4. I did not guess. The scale told me.",
        },
      ],
      make: () => [scaleP(1, 3, 0, 7), ...scales([[1, 5, 0, 9], [1, 2, 0, 10], [1, 6, 0, 8], [1, 4, 0, 11], [1, 1, 0, 6], [1, 7, 0, 12]], 4)],
    },
    {
      id: "share",
      title: "Share the dots",
      subtitle: "3 boxes balance 12 dots",
      intro: [
        {
          art: <Pic data={scale(3, 0, 0, 12)} />,
          say: "3x = 12. Three boxes balance 12 dots. Every box holds the same. So share the 12 dots between the 3 boxes.",
        },
        {
          art: <Pic data={scale(3, 0, 0, 12)} vals={{ x: 4 }} />,
          say: "12 shared by 3 is 4. Each box holds 4. A number stuck to an x means times. To undo times, you share. That is all dividing ever was.",
        },
      ],
      make: () => [scaleP(3, 0, 0, 12), ...scales([[2, 0, 0, 10], [4, 0, 0, 12], [5, 0, 0, 15], [3, 0, 0, 18], [2, 0, 0, 14], [4, 0, 0, 20]], 4)],
    },
    {
      id: "two",
      title: "Two moves",
      subtitle: "Loose dots first, then share",
      intro: [
        {
          art: <Pic data={scale(2, 3, 0, 11)} />,
          say: "2x + 3 = 11. Two boxes and 3 loose dots balance 11 dots. First get the boxes alone. Take the 3 loose dots off both sides.",
        },
        {
          art: <Pic data={scale(2, 3, 0, 11)} vals={{ dt: 3, x: 4 }} />,
          say: "Now 2 boxes balance 8 dots. Share: each box holds 4. Loose dots first, sharing second. Always that order. It is the lazy order, because the numbers stay small.",
        },
      ],
      make: () => [scaleP(2, 3, 0, 11), ...scales([[3, 1, 0, 10], [2, 5, 0, 13], [4, 2, 0, 14], [3, 4, 0, 19], [2, 1, 0, 15], [5, 3, 0, 18]], 4)],
    },
    {
      id: "both",
      title: "Boxes on both sides",
      subtitle: "Take a box off each side",
      intro: [
        {
          art: <Pic data={scale(3, 2, 1, 8)} />,
          say: "3x + 2 = x + 8. Boxes on both sides. Looks nasty. But every box weighs the same, so I can take one box off EACH side and the scale stays level.",
        },
        {
          art: <Pic data={scale(3, 2, 1, 8)} vals={{ bx: 1 }} />,
          say: "Now it is 2x + 2 = 8. You know that one already. Take 2 dots off both sides, then share. x = 3. Hard problems are just easy problems with extra stuff to take off.",
        },
      ],
      make: () => [scaleP(3, 2, 1, 8), ...scales([[4, 1, 2, 7], [3, 0, 1, 6], [5, 2, 2, 11], [4, 3, 1, 15], [3, 1, 2, 6], [4, 2, 1, 11]], 4)],
    },
    {
      id: "holes",
      title: "Missing dots",
      subtitle: "x − 4 = 6: fill the holes",
      intro: [
        {
          art: <Pic data={scale(1, -4, 0, 6)} />,
          say: "x − 4 = 6. Somebody took 4 dots OUT of the box side. The dark chips are the holes they left. Remember Light and Dark Numbers? A dark chip cancels a light one.",
        },
        {
          art: <Pic data={scale(1, -4, 0, 6)} vals={{ ad: 4 }} />,
          say: "So add a dot to each side, 4 times. On the left each dot fills a hole. On the right the pile grows to 10. The box is alone. x = 10. To undo a take-away, add it back.",
        },
      ],
      make: () => [scaleP(1, -4, 0, 6), ...scales([[1, -3, 0, 5], [2, -1, 0, 7], [3, -2, 0, 10], [2, -3, 0, 5], [1, -6, 0, 2], [2, -2, 0, 8]], 4)],
    },
    {
      id: "area",
      title: "Break-apart with a box",
      subtitle: "3(x + 2) = 3x + 6",
      intro: [
        {
          art: <Pic data={{ t: "area", k: 3, n: 2, x: 4, solve: false }} />,
          say: "3(x + 2). The brackets mean: 3 rows, and each row is a box and 2 dots. It is a block that is 3 tall and x + 2 wide.",
        },
        {
          art: <Pic data={{ t: "area", k: 3, n: 2, x: 4, solve: false }} vals={{ kn: 6 }} />,
          say: "Cut it in two, the same way you cut 7 × 8. The box part is 3 boxes. The dot part is 3 × 2 = 6. So 3(x + 2) = 3x + 6. The 3 visits everything in the brackets.",
        },
      ],
      make: () => [
        areaP(3, 2, 4, false),
        ...sample([areaP(2, 5, 3, false), areaP(4, 3, 2, false), areaP(5, 2, 3, false)], 1),
        ...sample([areaP(2, 3, 4, true), areaP(3, 1, 4, true), areaP(4, 2, 3, true), areaP(5, 1, 2, true), areaP(2, 4, 5, true)], 3),
      ],
    },
    {
      id: "back",
      title: "Run it backwards",
      subtitle: "I think of a number…",
      intro: [
        {
          art: <Pic data={{ t: "back", x: 4, ops: [{ op: "×", n: 2 }, { op: "+", n: 3 }] }} />,
          say: "I think of a number. I double it. I add 3. I get 11. What was my number? You could write 2x + 3 = 11. Or you could be lazy and just walk backwards.",
        },
        {
          art: <Pic data={{ t: "back", x: 4, ops: [{ op: "×", n: 2 }, { op: "+", n: 3 }] }} vals={{ u0: 8, u1: 4 }} />,
          say: "Start at 11. Undo the last thing first: take away 3. That gives 8. Then undo the doubling: cut it in half. 4. That is all solving for x is. Undoing, in backwards order.",
        },
      ],
      make: () => [
        backP(4, [{ op: "×", n: 2 }, { op: "+", n: 3 }]),
        ...sample(
          [
            backP(5, [{ op: "+", n: 3 }, { op: "×", n: 2 }]),
            backP(6, [{ op: "×", n: 3 }, { op: "−", n: 4 }]),
            backP(8, [{ op: "÷", n: 2 }, { op: "+", n: 5 }]),
            backP(7, [{ op: "−", n: 1 }, { op: "×", n: 2 }]),
            backP(10, [{ op: "÷", n: 5 }, { op: "+", n: 6 }]),
            backP(9, [{ op: "+", n: 1 }, { op: "÷", n: 2 }]),
          ],
          3
        ),
        ...sample([backP(3, [{ op: "×", n: 4 }, { op: "+", n: 2 }, { op: "÷", n: 2 }]), backP(5, [{ op: "+", n: 1 }, { op: "×", n: 3 }, { op: "−", n: 4 }])], 1),
      ],
    },
  ],
  notes: [
    {
      title: "The heap (aha)",
      art: <AhaWord />,
      body: "The Rhind papyrus is an Egyptian scroll of math puzzles, copied by the scribe Ahmose about 3,500 years ago. It is kept in the British Museum. Many of its puzzles ask for a heap: an amount nobody has counted. One reads: a heap and its quarter together make 15. Ahmose guessed 4, got 5, saw that 15 is 3 times as much, and scaled his guess up to 12. The other heap puzzles here are made up in the same style.",
    },
    {
      title: "x is a box",
      art: <Pic data={{ t: "peek", boxes: 2, dots: 3, x: 4, sym: "x" }} />,
      body: "A letter in math is a box with a number hiding inside. In one problem, every x hides the same number. 2x means 2 boxes, so 2 times whatever is inside. 2x + 3 is 2 boxes and 3 loose dots. It is not 5x.",
    },
    {
      title: "The level scale",
      art: <Pic data={scale(2, 3, 0, 11)} />,
      body: "An equals sign is a level scale. Both sides weigh the same. If you do the same thing to both sides, it stays level. Use that to unpack the scale until one box sits alone.",
    },
    {
      title: "Undo in backwards order",
      art: <Pic data={{ t: "back", x: 5, ops: [{ op: "×", n: 3 }, { op: "−", n: 4 }] }} vals={{ u0: 15, u1: 5 }} />,
      body: "Adding undoes taking away. Sharing undoes times. Undo the last thing that happened to x first. For 2x + 3 = 11: the + 3 happened last, so take 3 off first. Then share by 2.",
    },
    {
      title: "Boxes on both sides",
      art: <Pic data={scale(3, 2, 1, 8)} />,
      body: "If both sides have boxes, take the same number of boxes off each side. All boxes weigh the same, so the scale stays level. 3x + 2 = x + 8 becomes 2x + 2 = 8.",
    },
    {
      title: "Brackets",
      art: <Pic data={{ t: "area", k: 3, n: 2, x: 4, solve: false }} vals={{ kn: 6 }} />,
      body: "3(x + 2) means 3 rows of a box and 2 dots. Cut the block in two: 3 boxes and 6 dots. 3(x + 2) = 3x + 6. The grown-up name is the distributive property. You met it in Break-Apart Facts.",
    },
    {
      title: "Always check",
      art: <Pic data={scale(2, 3, 0, 11)} vals={{ dt: 3, x: 4 }} />,
      body: "Put your answer back in the box and see if the scale is level. If x = 4, then 2x + 3 is 8 + 3 = 11. It matches. Checking takes ten seconds and saves you from doing the whole thing again.",
    },
  ],
};

export default function Algebra({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
