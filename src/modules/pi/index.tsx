import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { sample } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { PiBoard } from "./board";
import { digitsP, gapP, hexP, pizzaP, squareP, talkP, useP, wrapP, type PiData, type PiProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: PiData; index?: number; vals?: BoardProps<PiData>["vals"] }) => (
  <PiBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);

export const def: KitModuleDef<PiProblem> = {
  id: "pi",
  title: "The Circle's Secret",
  host: "Lāilakh",
  color: "#0F9B8E",
  kicker: "Where π comes from",
  blurb:
    "Lāilakh here, spyglass out. Every circle in the world is hiding the same number. Big circles, tiny circles, all of them. Nobody can write that number down exactly. But I found a lazy way to trap it. Want to see?",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={PiBoard} host="Lāilakh" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "wrap",
      title: "Three and a bit",
      subtitle: "Around a circle, measured in acrosses",
      intro: [
        { art: <Pic data={{ t: "wrap", d: 10 }} />, say: "Take any circle. Cut a string exactly as long as the circle is wide. Now lay that string along the edge. How many strings does it take to go all the way around?" },
        {
          art: <Pic data={{ t: "wrap", d: 10 }} vals={{ k: 3 }} index={3} />,
          say: "Three, and a little bit more. Here is the secret: it is three and a bit for EVERY circle. A coin. A bike wheel. The moon. Same number. Let us find out what the bit is.",
        },
      ],
      make: () => [wrapP(10), ...sample([4, 20, 100, 6], 2).map(wrapP)],
    },
    {
      id: "hex",
      title: "A shape inside",
      subtitle: "The circle is more than 3 acrosses",
      intro: [
        {
          art: <Pic data={{ t: "hex", r: 5 }} />,
          say: "A curved edge is hard to measure. Straight edges are easy. So I put a six-sided shape inside the circle. It is made of six triangles, and every one has three equal sides.",
        },
        {
          art: <Pic data={{ t: "hex", r: 5 }} vals={{ side: 5, around: 30, times: 3 }} />,
          say: "Each edge is as long as a spoke: 5. Six edges: 30. The circle is 10 across. So the walk around my shape is exactly 3 acrosses. The circle bulges outside it, so the circle is a bit MORE than 3.",
        },
      ],
      make: () => [hexP(5), ...sample([10, 4, 50, 3, 20], 2).map(hexP)],
    },
    {
      id: "square",
      title: "A box outside",
      subtitle: "The circle is less than 4 acrosses",
      intro: [
        {
          art: <Pic data={{ t: "square", d: 10 }} vals={{ side: 10, around: 40, times: 4 }} />,
          say: "Now a shape OUTSIDE. A box that just touches the circle. Each side is one across, so the walk around the box is exactly 4 acrosses. The circle cuts the corners. So it is LESS than 4.",
        },
        {
          art: <Pic data={{ t: "squeeze", goal: "digits", digits: "3.1" }} />,
          say: "More than 3. Less than 4. The circle's number is trapped! I did not measure anything curved. I just trapped it between two shapes with straight sides. Next we make the trap tighter.",
        },
      ],
      make: () => [squareP(10), ...sample([8, 20, 6, 50, 4], 2).map(squareP)],
    },
    {
      id: "squeeze",
      title: "Tighten the trap",
      subtitle: "More sides, closer numbers",
      intro: [
        {
          art: <Pic data={{ t: "squeeze", goal: "digits", digits: "3.1" }} vals={{ n: 12 }} />,
          say: "A shape with more sides hugs the circle more closely. So I double the sides. 6 becomes 12. Inside says 3.1058. Outside says 3.2154. The circle is between them.",
        },
        {
          art: <Pic data={{ t: "squeeze", goal: "digits", digits: "3.14" }} vals={{ n: 96 }} />,
          say: "Keep doubling. At 96 sides both numbers start with 3.14. A man called Archimedes did exactly this, by hand, over two thousand years ago. He stopped at 96 too. I think he got tired.",
        },
      ],
      make: () => [digitsP("3.1"), digitsP("3.14"), gapP(0.1)],
    },
    {
      id: "use",
      title: "The number is called π",
      subtitle: "Around = π × across",
      intro: [
        {
          art: <Pic data={{ t: "use", d: 10 }} index={2} />,
          say: "The number the trap closes in on got a name. π. It is a Greek letter, and you say it like pie. It is about 3.14. It is just a number. A slightly odd one, between 3 and 4.",
        },
        {
          art: <Pic data={{ t: "use", d: 10 }} vals={{ est: 30 }} />,
          say: "So the way around ANY circle is π times the way across. Lazy trick: guess with plain 3 first. A circle 10 across is about 30 around. Then the real answer, 31.4, is no surprise.",
        },
      ],
      make: () => [useP(10), ...sample([100, 2, 5, 20, 1, 50], 3).map(useP)],
    },
    {
      id: "limit",
      title: "As close as you like",
      subtitle: "The squeeze never ends. That is the point.",
      intro: [
        {
          art: <Pic data={{ t: "squeeze", goal: "gap", gap: 0.01 }} vals={{ n: 48 }} />,
          say: "Here is the part grown-ups find hard, and you already understand it. The two numbers never actually meet. There is always a gap. But the gap can be made as small as anybody dares to ask for.",
        },
        {
          art: <Pic data={{ t: "squeeze", goal: "talk" }} />,
          say: "A number you can get as close to as you like, without ever landing on it, is called a LIMIT. π is the limit of the squeeze. That one idea is the front door to a whole kind of math called calculus.",
        },
      ],
      make: () => [gapP(0.01), gapP(0.001), talkP()],
    },
    {
      id: "pizza",
      title: "Pizza slices",
      subtitle: "The room inside a circle",
      intro: [
        { art: <Pic data={{ t: "pizza", r: 10 }} />, say: "One more squeeze. How much room is inside a circle? That is hard, because of the curve. So cut the pizza into slices." },
        {
          art: <Pic data={{ t: "pizza", r: 10 }} vals={{ tall: 10, wide: 0, area: 1 }} index={5} />,
          say: "Line the slices up, pointing up, down, up, down. It is almost a rectangle! As tall as the radius. As wide as half the crust. Thinner slices make it closer and closer. It is a limit again.",
        },
      ],
      make: () => [pizzaP(10), ...sample([1, 2, 100, 20], 2).map(pizzaP)],
    },
  ],
  notes: [
    {
      title: "Three and a bit",
      art: <Pic data={{ t: "wrap", d: 10 }} vals={{ k: 3 }} index={3} />,
      body: "The distance around a circle is called the circumference. The distance across, through the middle, is the diameter. For every circle, the circumference is the diameter times the same number: a little more than 3.",
    },
    {
      title: "Trapping it",
      art: <Pic data={{ t: "squeeze", goal: "digits", digits: "3.1" }} vals={{ n: 12 }} />,
      body: "A shape with straight sides inside the circle is a bit shorter than the circle. A shape outside is a bit longer. The circle is trapped between them. More sides make both shapes hug the circle, and the two numbers squeeze together.",
    },
    {
      title: "π",
      art: <Pic data={{ t: "use", d: 10 }} index={2} />,
      body: "The number the squeeze closes in on is called π, said like pie. π is about 3.14. Its digits go on forever without repeating: 3.14159265… For school, 3.14 is nearly always enough. Circumference = π × diameter.",
    },
    {
      title: "Limits",
      art: <Pic data={{ t: "squeeze", goal: "gap", gap: 0.001 }} vals={{ n: 192 }} />,
      body: "The two shapes never become the circle, and the two numbers never become π. But you can get as close as you like by adding sides. A number you can close in on forever is called a limit.",
    },
    {
      title: "Room inside",
      art: <Pic data={{ t: "pizza", r: 10 }} vals={{ tall: 10, wide: 0, area: 1 }} index={5} />,
      body: "Cut a circle into thin slices and line them up. They make a rectangle as tall as the radius and as wide as half the circumference. So the area is π × radius × radius.",
    },
  ],
};

export default function Pi({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
