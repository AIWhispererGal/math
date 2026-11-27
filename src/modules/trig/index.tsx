import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { TgBoard } from "./board";
import { angleP, halfP, nameP, ratioP, scaleP, sideP, type Fn, type Side, type TgData, type TgProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: TgData; index?: number; vals?: BoardProps<TgData>["vals"] }) => (
  <TgBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);
const pick1 = <T,>(list: T[]) => sample(list, 1)[0];
type T3 = [number, number, number];

export const def: KitModuleDef<TgProblem> = {
  id: "trig",
  title: "Oscar's Triangles",
  host: "Lāilakh",
  color: "#EA580C",
  kicker: "sin, cos and tan, without the fear",
  blurb:
    "Lāilakh here. I peeked at trigonometry. Big scary word. It only means measuring triangles. And the whole thing rests on one lazy fact: triangles with the same angles are the same shape. Oh, and a boy called Oscar who had a heap of apples.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={TgBoard} host="Lāilakh" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "scale",
      title: "Same shape, bigger size",
      subtitle: "Every side grows the same number of times",
      intro: [
        {
          art: <Pic data={{ t: "scale", sides: [3, 4, 5], k: 2 }} />,
          say: "Two triangles with the same angles are the same shape. One is a blown-up copy of the other, like a photo made bigger. Nothing gets stretched.",
        },
        {
          art: <Pic data={{ t: "scale", sides: [3, 4, 5], k: 2 }} vals={{ k: 2, o: 6, a: 8 }} />,
          say: "So if one side is 2 times bigger, every side is 2 times bigger. 3, 4, 5 becomes 6, 8, 10. It is a ratio table with three rows. You already know how those work.",
        },
      ],
      make: () => [scaleP([3, 4, 5], 2), ...sample<[T3, number]>([[[3, 4, 5], 10], [[5, 12, 13], 2], [[3, 4, 5], 4], [[8, 15, 17], 2], [[5, 12, 13], 3], [[4, 3, 5], 6]], 3).map(([s, k]) => scaleP(s, k))],
    },
    {
      id: "half",
      title: "Same angle, same ratio",
      subtitle: "The 30° corner always gives one half",
      intro: [
        {
          art: <Pic data={{ t: "half", hyp: 10 }} />,
          say: "Here is the big idea. Take a triangle with three sides of 10. Cut it down the middle. You get a triangle with a square corner and a 30° corner at the top.",
        },
        {
          art: <Pic data={{ t: "half", hyp: 10 }} vals={{ o: 5, big: 1 }} index={2} />,
          say: "The side across from the 30° is 5. Half of the slanted side. And because same angles means same shape, that is true for EVERY triangle with a 30° corner. The angle decides the ratio. One half.",
        },
      ],
      make: () => [halfP(10), ...sample([8, 12, 20, 6, 30], 2).map(halfP), ...sample<T3>([[6, 8, 10], [9, 12, 15], [10, 24, 26]], 1).map((s) => ratioP(s, "sin"))],
    },
    {
      id: "name",
      title: "Name the sides",
      subtitle: "Hypotenuse, opposite, adjacent",
      intro: [
        {
          art: <Pic data={{ t: "name", sides: [3, 4, 5], corner: "A", target: "hyp" }} index={1} />,
          say: "To talk about ratios, the three sides need names. The long slanted one, across from the square corner, is the hypotenuse. Silly word. It is always that one.",
        },
        {
          art: <Pic data={{ t: "name", sides: [3, 4, 5], corner: "A", target: "opp" }} index={1} />,
          say: "The other two names depend on where you stand. Pick a corner. The side straight across from you, not touching you, is the opposite.",
        },
        {
          art: <Pic data={{ t: "name", sides: [3, 4, 5], corner: "A", target: "adj" }} index={1} />,
          say: "The side that touches your corner, and is not the hypotenuse, is the adjacent. Adjacent just means next to. Move to the other corner and those two names swap.",
        },
      ],
      make: () => {
        const mk = (corner: "A" | "B", target: Side) => nameP(pick1<T3>([[3, 4, 5], [5, 12, 13], [4, 3, 5]]), corner, target);
        return [mk("A", "hyp"), mk("A", "opp"), ...shuffle([mk("A", "adj"), mk("B", "opp"), mk("B", "adj")])];
      },
    },
    {
      id: "oscar",
      title: "Oscar Had A Heap Of Apples",
      subtitle: "sin, cos and tan are three ratios",
      intro: [
        {
          art: <Pic data={{ t: "ratio", sides: [3, 4, 5], fn: "sin" }} index={1} />,
          say: "A triangle has three sides, so there are three useful ratios. They got short names. sin is Opposite over Hypotenuse. Here: 3 over 5. Remember it as Oscar Had.",
        },
        {
          art: <Pic data={{ t: "ratio", sides: [3, 4, 5], fn: "cos" }} index={1} />,
          say: "cos is Adjacent over Hypotenuse. A Heap. Here: 4 over 5.",
        },
        {
          art: <Pic data={{ t: "ratio", sides: [3, 4, 5], fn: "tan" }} index={1} />,
          say: "tan is Opposite over Adjacent. Of Apples. Here: 3 over 4. Oscar Had A Heap Of Apples. O over H, A over H, O over A. Say it three times and you know trigonometry's whole vocabulary.",
        },
      ],
      make: () => {
        const t = sample<T3>([[5, 12, 13], [8, 15, 17], [4, 3, 5], [6, 8, 10], [12, 5, 13]], 3);
        const f = shuffle<Fn>(["sin", "cos", "tan"]);
        return [ratioP([3, 4, 5], "sin"), ratioP([3, 4, 5], "cos"), ratioP([3, 4, 5], "tan"), ...t.map((s, i) => ratioP(s, f[i]))];
      },
    },
    {
      id: "card",
      title: "The ratio card",
      subtitle: "Find a side from an angle",
      intro: [
        {
          art: <Pic data={{ t: "side", angle: 37, fn: "sin", len: 20 }} />,
          say: "The ratio only depends on the angle. So somebody worked the ratios out for every angle and wrote them down. Your calculator has the whole list. Here is a small card of it.",
        },
        {
          art: <Pic data={{ t: "side", angle: 37, fn: "sin", len: 20 }} vals={{ fn: 0, x: 12 }} />,
          say: "A 37° corner, and the hypotenuse is 20. I want the opposite. Opposite and hypotenuse: Oscar Had, sin. The card says sin 37° is 0.6. So the opposite is 0.6 of 20. That is 12. No measuring.",
        },
      ],
      make: () => [
        sideP(37, "sin", 20),
        ...shuffle([
          sideP(30, "sin", pick1([10, 12, 8, 40])),
          sideP(37, "cos", pick1([10, 20, 5, 15])),
          sideP(60, "cos", pick1([14, 6, 30])),
          sideP(53, pick1<Fn>(["sin", "cos"]), pick1([10, 5, 20])),
        ]),
      ],
    },
    {
      id: "shadows",
      title: "Shadows and ladders",
      subtitle: "Measuring things you cannot reach",
      intro: [
        {
          art: <Pic data={{ t: "side", angle: 37, fn: "tan", len: 8, story: "x" }} vals={{ fn: 2, x: 6 }} />,
          say: "This is what trigonometry is FOR. A tree's shadow is 8 steps long, and the sun is 37° up. The shadow is the adjacent. The tree is the opposite. Of Apples: tan. 8 × 0.75 = 6. The tree is 6 steps tall, and I never climbed it.",
        },
      ],
      make: () => [
        sideP(37, "tan", 8, "A tree's shadow is 8 steps long. The sun is 37° up in the sky. How tall is the tree?"),
        ...shuffle([
          sideP(45, "tan", pick1([7, 12, 9]), "You stand some steps from a flagpole and look up at 45° to see the top. The distance to the pole is the adjacent. How tall is the pole?"),
          sideP(53, "sin", pick1([10, 5]), "A ladder leans on a wall at 53° to the ground. The ladder is the hypotenuse. How high up the wall does it reach?"),
          sideP(30, "sin", pick1([20, 60, 14]), "A ramp rises at 30°. The ramp itself is the hypotenuse. How high is the top of the ramp?"),
          sideP(37, "tan", pick1([4, 12, 20]), "A kite string's shadow on the ground is the adjacent. The string goes up at 37°. How high is the kite?"),
        ]),
      ],
    },
    {
      id: "angle",
      title: "Backwards: find the angle",
      subtitle: "Read the card the other way",
      intro: [
        {
          art: <Pic data={{ t: "angle", angle: 30, fn: "sin", num: 5, den: 10 }} vals={{ fn: 0, r: 0 }} />,
          say: "It works backwards too. I know two sides: opposite 5, hypotenuse 10. Oscar Had, so sin. 5 ÷ 10 is 0.5. Now I look for 0.5 in the sin column of the card.",
        },
        {
          art: <Pic data={{ t: "angle", angle: 30, fn: "sin", num: 5, den: 10 }} vals={{ fn: 0, r: 0, a: 30 }} />,
          say: "There it is, next to 30°. So the corner is 30°. Two sides in, an angle out. A calculator does that lookup for you with a button marked sin⁻¹. Now you know what the button is doing.",
        },
      ],
      make: () => [
        angleP(30, "sin", 5, 10),
        ...shuffle([
          angleP(45, "tan", ...pick1<[number, number]>([[7, 7], [9, 9]])),
          angleP(37, pick1<Fn>(["sin"]), ...pick1<[number, number]>([[6, 10], [12, 20], [3, 5]])),
          angleP(60, "cos", ...pick1<[number, number]>([[4, 8], [10, 20]])),
          angleP(53, "sin", ...pick1<[number, number]>([[8, 10], [16, 20], [4, 5]])),
        ]),
      ],
    },
  ],
  notes: [
    {
      title: "Same shape",
      art: <Pic data={{ t: "scale", sides: [3, 4, 5], k: 2 }} vals={{ k: 2, o: 6, a: 8 }} />,
      body: "Triangles with the same angles are called similar. One is a scaled copy of the other, so every side is multiplied by the same number. That means the ratio between any two sides stays the same, however big the triangle is.",
    },
    {
      title: "The three sides",
      art: <Pic data={{ t: "name", sides: [3, 4, 5], corner: "A", target: "opp" }} index={1} />,
      body: "In a triangle with a right angle, the hypotenuse is the longest side, across from the right angle. From the corner you are looking at, the opposite side is across from you, and the adjacent side is the one next to you.",
    },
    {
      title: "Oscar Had A Heap Of Apples",
      art: <Pic data={{ t: "ratio", sides: [3, 4, 5], fn: "tan" }} index={1} />,
      body: "sin = Opposite ÷ Hypotenuse. cos = Adjacent ÷ Hypotenuse. tan = Opposite ÷ Adjacent. The first letters spell O H, A H, O A: Oscar Had A Heap Of Apples. The full names are sine, cosine and tangent.",
    },
    {
      title: "Finding a side",
      art: <Pic data={{ t: "side", angle: 37, fn: "sin", len: 20 }} vals={{ fn: 0, x: 12 }} />,
      body: "Decide which two sides the problem is about. That tells you sin, cos or tan. Look up the ratio for your angle, and multiply. If sin 37° is 0.6, the opposite side is 0.6 of the hypotenuse.",
    },
    {
      title: "Finding an angle",
      art: <Pic data={{ t: "angle", angle: 45, fn: "tan", num: 7, den: 7 }} vals={{ fn: 2, r: 0, a: 45 }} />,
      body: "If you know two sides, divide them to get the ratio. Then find which angle has that ratio. On a calculator those lookups are the buttons sin⁻¹, cos⁻¹ and tan⁻¹.",
    },
  ],
};

export default function Trig({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
