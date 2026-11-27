import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { AgBoard } from "./board";
import { crossP, kindP, lineP, parP, pointP, triP, turnP, type AgData, type AgProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: AgData; index?: number; vals?: BoardProps<AgData>["vals"] }) => (
  <AgBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);
const pick1 = <T,>(list: T[]) => sample(list, 1)[0];
type Tri = [number, number, number];

export const def: KitModuleDef<AgProblem> = {
  id: "angles",
  title: "The Angle Chase",
  host: "Lāilakh",
  color: "#7C3AED",
  kicker: "Angles, without a protractor",
  blurb:
    "Hi, I'm Lāilakh. I peeked ahead at geometry so you do not have to worry about it. Good news. You almost never measure an angle. You know three or four facts, and you chase the missing angle down. It is a treasure hunt.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={AgBoard} host="Lāilakh" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "turn",
      title: "An angle is a turn",
      subtitle: "Full turn 360, half turn 180, quarter turn 90",
      intro: [
        {
          art: <Pic data={{ t: "turn", deg: 90, mode: "read" }} />,
          say: "An angle is not a pointy shape. It is a TURN. Stand still and turn until you face your left. That is a quarter turn. It makes the square corner you see on every book.",
        },
        {
          art: <Pic data={{ t: "turn", deg: 180, mode: "read" }} />,
          say: "Long ago people cut a full turn into 360 tiny steps called degrees. So a half turn is 180 degrees. A quarter turn is 90. A half turn looks like a straight line. Remember that one. We will use it a lot.",
        },
      ],
      make: () => [turnP(90), turnP(180), ...shuffle([turnP(pick1([270, 45])), turnP(pick1([60, 30, 360])), kindP(pick1([40, 65, 120, 150]))])],
    },
    {
      id: "line",
      title: "On a straight line",
      subtitle: "The angles share 180",
      intro: [
        {
          art: <Pic data={{ t: "line", parts: [70, 110] }} />,
          say: "A straight line is a half turn: 180. Now a stick pokes out of it. That cuts the half turn into two angles. One is 70. I do not need to measure the other one.",
        },
        {
          art: <Pic data={{ t: "line", parts: [70, 110] }} vals={{ x: 110 }} />,
          say: "They share 180 between them. So the other one is 180 − 70 = 110. First clue for the treasure hunt: angles on a straight line add up to 180.",
        },
      ],
      make: () => [lineP([70, 110]), ...sample<number[]>([[40, 140], [65, 115], [135, 45], [112, 68], [28, 152]], 2).map(lineP), ...sample<number[]>([[50, 60, 70], [90, 35, 55], [20, 45, 115], [30, 80, 70]], 2).map(lineP)],
    },
    {
      id: "cross",
      title: "Across the X",
      subtitle: "Opposite angles always match",
      intro: [
        {
          art: <Pic data={{ t: "cross", a: 70, want: "both" }} vals={{ n: 110 }} />,
          say: "Two lines cross and make an X. One angle is 70. The angle next door is on a straight line with it, so it is 110. You know that clue already.",
        },
        {
          art: <Pic data={{ t: "cross", a: 70, want: "both" }} vals={{ n: 110, x: 70 }} />,
          say: "Now the angle across the X. It is on a straight line with the 110 too. So it is 180 − 110 = 70. Same as where we started! Second clue: angles across an X always match. No sums needed.",
        },
      ],
      make: () => {
        const a = sample([35, 50, 65, 80, 100, 125, 140, 155], 4);
        return [crossP(70, "both"), crossP(a[0], "both"), ...shuffle([crossP(a[1], "across"), crossP(a[2], "next"), crossP(a[3], "across")])];
      },
    },
    {
      id: "point",
      title: "All the way round",
      subtitle: "Angles around a point share 360",
      intro: [
        {
          art: <Pic data={{ t: "point", parts: [120, 140, 100] }} vals={{ x: 100 }} />,
          say: "All the way around a point is a full turn: 360. So if you know every angle but one, the last one is whatever is left of the 360. Same idea as the straight line, with a bigger number.",
        },
      ],
      make: () => [pointP([120, 140, 100]), ...sample<number[]>([[150, 110, 100], [200, 90, 70], [80, 70, 60, 150], [130, 95, 135], [90, 90, 120, 60], [45, 135, 180]], 3).map(pointP)],
    },
    {
      id: "parallel",
      title: "Parallel lines copy",
      subtitle: "Two Xs, only two different angles",
      intro: [
        {
          art: <Pic data={{ t: "par", a: 60, given: 0, want: 0 }} />,
          say: "Parallel lines never meet, like train tracks. A third line cuts across both and makes two Xs. Because the tracks point the same way, the bottom X is an exact copy of the top X.",
        },
        {
          art: <Pic data={{ t: "par", a: 60, given: 0, want: 3 }} vals={{ x: 120 }} />,
          say: "So the whole picture has only two different angles: 60, and its neighbor 120. Every sharp angle is 60. Every wide angle is 120. I just look at the shape and pick. That is the laziest clue of all.",
        },
      ],
      make: () => [
        parP(60, 0, 0),
        ...shuffle([
          parP(...pick1<[number, number, number]>([[70, 0, 2], [50, 2, 0], [65, 0, 2]])),
          parP(...pick1<[number, number, number]>([[65, 0, 1], [55, 2, 3], [75, 0, 3]])),
          parP(...pick1<[number, number, number]>([[55, 1, 2], [40, 3, 0], [70, 1, 0]])),
          parP(...pick1<[number, number, number]>([[75, 3, 1], [50, 1, 3], [60, 3, 1]])),
        ]),
      ],
    },
    {
      id: "triangle",
      title: "Triangle corners make a line",
      subtitle: "Three corners, 180 every time",
      intro: [
        { art: <Pic data={{ t: "tri", angles: [60, 70, 50], mode: "tear", hide: 2 }} />, say: "Draw any triangle on paper. Any one you like. Now tear off its three corners." },
        {
          art: <Pic data={{ t: "tri", angles: [60, 70, 50], mode: "tear", hide: 2 }} index={1} />,
          say: "Push the corners together, point to point. They make a straight line. Every single time. Third clue: the three corners of a triangle add up to 180. Know two, and the third is whatever is left.",
        },
      ],
      make: () => [
        triP([60, 70, 50], "tear"),
        triP([50, 60, 70], "third", 2),
        ...sample<[Tri, number]>([[[55, 45, 80], 2], [[30, 70, 80], 1], [[65, 75, 40], 0], [[100, 30, 50], 2], [[40, 85, 55], 1]], 3).map(([t, h]) => triP(t, "third", h)),
      ],
    },
    {
      id: "special",
      title: "Triangles with a twin",
      subtitle: "Matching sides, matching corners",
      intro: [
        {
          art: <Pic data={{ t: "tri", angles: [70, 70, 40], mode: "iso-apex", hide: 0 }} vals={{ x: 70 }} />,
          say: "If two sides of a triangle are the same length, the two corners at the bottom are twins. Top is 40. That leaves 140 for the twins. Share it: 70 each.",
        },
        {
          art: <Pic data={{ t: "tri", angles: [35, 90, 55], mode: "right", hide: 2 }} vals={{ x: 55 }} />,
          say: "And if a triangle has a square corner, that corner eats 90 of the 180. So the other two corners share 90. One is 35, so the other is 55. Half the work is already done for you.",
        },
      ],
      make: () => [
        triP([70, 70, 40], "iso-apex"),
        triP([35, 90, 55], "right"),
        ...shuffle([
          triP(pick1<Tri>([[65, 65, 50], [55, 55, 70], [75, 75, 30], [60, 60, 60]]), "iso-apex"),
          triP(pick1<Tri>([[40, 40, 100], [50, 50, 80], [30, 30, 120]]), "iso-base"),
          triP(pick1<Tri>([[25, 90, 65], [40, 90, 50], [60, 90, 30]]), "right"),
        ]),
      ],
    },
    {
      id: "chase",
      title: "The angle chase",
      subtitle: "Two clues in a row",
      intro: [
        {
          art: <Pic data={{ t: "tri", angles: [50, 70, 60], mode: "ext", hide: 1 }} />,
          say: "Now the real treasure hunt. The angle I want is OUTSIDE the triangle. I cannot get it in one hop. So I chase it. First the corner inside: 180 − 50 − 60 = 70.",
        },
        {
          art: <Pic data={{ t: "tri", angles: [50, 70, 60], mode: "ext", hide: 1 }} vals={{ in: 70, x: 110 }} />,
          say: "That 70 sits on a straight line with my angle. So mine is 110. Two easy clues, one after the other. That is all geometry problems are. Find an angle you CAN get, and let it lead you to the next.",
        },
      ],
      make: () => [
        triP([50, 70, 60], "ext"),
        triP([60, 50, 70], "vert"),
        ...shuffle([triP(pick1<Tri>([[40, 80, 60], [65, 60, 55], [30, 100, 50]]), "ext"), triP(pick1<Tri>([[45, 65, 70], [80, 40, 60], [55, 75, 50]]), "vert"), triP(pick1<Tri>([[70, 65, 45], [35, 85, 60]]), "ext")]),
      ],
    },
  ],
  notes: [
    {
      title: "Degrees",
      art: <Pic data={{ t: "turn", deg: 90, mode: "read" }} />,
      body: "An angle measures a turn. A full turn is 360 degrees, a half turn is 180, a quarter turn is 90. Smaller than 90 is called acute. Exactly 90 is a right angle. Bigger than 90 is obtuse.",
    },
    {
      title: "On a straight line",
      art: <Pic data={{ t: "line", parts: [50, 60, 70] }} vals={{ x: 70 }} />,
      body: "Angles that sit together on a straight line add up to 180, because a straight line is a half turn. Angles all the way around a point add up to 360.",
    },
    {
      title: "Across an X",
      art: <Pic data={{ t: "cross", a: 65, want: "both" }} vals={{ n: 115, x: 65 }} />,
      body: "When two lines cross, the angles opposite each other are equal. Grown-ups call them vertical angles. The angles next to each other add up to 180.",
    },
    {
      title: "Parallel lines",
      art: <Pic data={{ t: "par", a: 60, given: 0, want: 2 }} vals={{ x: 60 }} />,
      body: "A line across two parallel lines makes the same X twice. So there are only two different angles in the picture, and they add up to 180. All the sharp ones match. All the wide ones match.",
    },
    {
      title: "Triangles",
      art: <Pic data={{ t: "tri", angles: [60, 70, 50], mode: "tear", hide: 2 }} index={1} />,
      body: "The three corners of any triangle add up to 180. If two sides are equal, the two corners opposite them are equal. If one corner is a right angle, the other two add up to 90.",
    },
    {
      title: "Chasing",
      art: <Pic data={{ t: "tri", angles: [50, 70, 60], mode: "ext", hide: 1 }} vals={{ in: 70, x: 110 }} />,
      body: "When you cannot get the angle you want in one step, find any angle you can get. It usually leads to the next one. Lazy shortcut: the outside angle of a triangle equals the two far corners added together.",
    },
  ],
};

export default function Angles({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
