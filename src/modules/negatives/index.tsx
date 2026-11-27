import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { sample, shuffle } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { NgBoard } from "./board";
import { chipsP, cmpP, dashP, flipP, hopP, readP, setP, takeP, timesP, type NgData, type NgProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: NgData; index?: number; vals?: BoardProps<NgData>["vals"] }) => (
  <NgBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);

export const def: KitModuleDef<NgProblem> = {
  id: "negatives",
  title: "Light and Dark Numbers",
  host: "Louie",
  color: "#6B6475",
  kicker: "Negative numbers, minus the scary part",
  blurb:
    "Louie here. People say negative numbers are hard. I think the little minus sign just looks grumpy. So forget it for now. There are light numbers and dark numbers, and grey zero sits in the middle. That is the whole secret.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={NgBoard} host="Louie" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "slider",
      title: "Two sides of zero",
      subtitle: "Light numbers, dark numbers, grey zero",
      intro: [
        {
          art: <Pic data={{ t: "spot", n: 3, mode: "set" }} />,
          say: "Here is a slider. Grey zero is in the middle. Slide toward the light and you get the numbers you know: 1, 2, 3. This is light 3.",
        },
        {
          art: <Pic data={{ t: "spot", n: -3, mode: "set" }} />,
          say: "Slide the other way and the numbers keep going, into the dark. This is dark 3. It is 3 steps from zero too. Just on the other side.",
        },
        {
          art: <Pic data={{ t: "spot", n: -5, mode: "set" }} />,
          say: "Dark numbers are for things below zero. 5 degrees below freezing. 5 floors under the ground. Owing somebody 5 dollars. Same number, dark side.",
        },
      ],
      make: () => [
        setP(-3),
        setP(sample([4, 5, 6], 1)[0]),
        ...shuffle([
          readP(sample([-5, -2, -6], 1)[0]),
          setP(...sample<[number, string]>([[-4, "It is 4 degrees below zero."], [-2, "The car is parked 2 floors under the ground."], [-6, "Sam owes his sister 6 dollars."]], 1)[0]),
          setP(...sample<[number, string]>([[5, "It is 5 degrees above zero."], [3, "The cat sits 3 floors above the ground."], [-1, "The fish swims 1 meter under the water."]], 1)[0]),
        ]),
      ],
    },
    {
      id: "more",
      title: "Which is more?",
      subtitle: "Toward the light is more",
      intro: [
        {
          art: <Pic data={{ t: "cmp", a: -2, b: 3 }} index={1} />,
          say: "Which is more, dark 2 or light 3? Easy rule. The further toward the light, the more. So light 3 wins. Any light number beats any dark number.",
        },
        {
          art: <Pic data={{ t: "cmp", a: -2, b: -6 }} index={1} />,
          say: "Now the sneaky one. Dark 2 or dark 6? Six looks bigger. But dark 6 is deeper in the dark. Dark 2 is closer to the light, so dark 2 is more. Owing 2 dollars beats owing 6.",
        },
      ],
      make: () => [
        cmpP(-2, 3),
        cmpP(-2, -6),
        ...shuffle([
          cmpP(...sample<[number, number, string]>([[-7, -3, "Which is warmer: 7 below zero or 3 below zero?"], [-5, -1, "Which is higher: 5 floors under the ground or 1 floor under?"]], 1)[0]),
          cmpP(...sample<[number, number]>([[0, -4], [-3, 0], [1, -5]], 1)[0]),
          cmpP(...sample<[number, number]>([[-4, 2], [4, -6], [-1, -8]], 1)[0]),
        ]),
      ],
    },
    {
      id: "chips",
      title: "Light and dark cancel",
      subtitle: "One of each makes grey zero",
      intro: [
        {
          art: <Pic data={{ t: "chips", light: 5, dark: 3 }} />,
          say: "Chips work like the slider. White chips are light. Dark chips are dark. Here are 5 light and 3 dark, all in one pile.",
        },
        {
          art: <Pic data={{ t: "chips", light: 5, dark: 3 }} vals={{ pairs: 3 }} />,
          say: "A light chip and a dark chip cancel. Like 1 dollar in your pocket and 1 dollar you owe. Together: grey zero. Three pairs cancel. Two light chips are left. Light 2.",
        },
      ],
      make: () => [chipsP(5, 3), ...shuffle([chipsP(...sample<[number, number]>([[2, 6], [3, 7], [1, 5]], 1)[0]), chipsP(...sample<[number, number]>([[4, 4], [3, 3]], 1)[0]), chipsP(...sample<[number, number]>([[7, 2], [6, 4], [8, 5]], 1)[0]), chipsP(...sample<[number, number]>([[4, 6], [2, 5], [5, 8]], 1)[0])])],
    },
    {
      id: "dash",
      title: "The lazy dash",
      subtitle: "− is just a quick way to write dark",
      intro: [
        {
          art: <Pic data={{ t: "dash", n: -4 }} />,
          say: "I like the colors. But coloring every number takes forever. Grown-ups are lazy too. So they invented a shortcut.",
        },
        {
          art: <Pic data={{ t: "dash", n: -4 }} index={1} />,
          say: "A little dash in front means dark. Dark 4 is written −4. No dash means light. That is all the minus sign ever was. People call these negative and positive numbers.",
        },
        {
          art: <Pic data={{ t: "chips", light: 5, dark: 3, dash: true }} vals={{ pairs: 3 }} />,
          say: "So 5 + (−3) just means: 5 light chips and 3 dark chips in one pile. Cancel the pairs. 2 light left. 5 + (−3) = 2.",
        },
      ],
      make: () => [dashP(-4), dashP(sample([6, 3], 1)[0]), chipsP(5, 3, true), ...shuffle([chipsP(...sample<[number, number]>([[2, 7], [3, 8], [1, 6]], 1)[0], true), chipsP(...sample<[number, number]>([[6, 6], [9, 4], [7, 3]], 1)[0], true)])],
    },
    {
      id: "hop",
      title: "Adding is hopping",
      subtitle: "Add light, hop light. Add dark, hop dark.",
      intro: [
        {
          art: <Pic data={{ t: "hop", a: -2, b: 5 }} vals={{ dir: 1 }} index={3} />,
          say: "Adding on the slider is hopping. −2 + 5. Start on −2. Adding a light number hops toward the light. 5 steps. You land on 3.",
        },
        {
          art: <Pic data={{ t: "hop", a: 3, b: -7 }} vals={{ dir: -1 }} index={3} />,
          say: "3 + (−7). Start on 3. Adding a dark number hops toward the dark. 7 steps. Past grey zero and on to −4. No new rules. Just which way to hop.",
        },
      ],
      make: () => [hopP(-2, 5), hopP(3, -7), ...shuffle([hopP(...sample<[number, number]>([[-4, 4], [-6, 2], [-5, 8]], 1)[0]), hopP(...sample<[number, number]>([[-1, -4], [-3, -2], [-2, -5]], 1)[0]), hopP(...sample<[number, number]>([[6, -2], [2, -6], [5, -9]], 1)[0])])],
    },
    {
      id: "take",
      title: "Taking away",
      subtitle: "Not enough chips? Add zero pairs.",
      intro: [
        {
          art: <Pic data={{ t: "take", a: -5, b: -2 }} index={1} />,
          say: "Taking away is taking chips out of the pile. −5 − (−2): you have 5 dark chips. Take 2 dark chips away. 3 dark chips are left. −3.",
        },
        {
          art: <Pic data={{ t: "take", a: 3, b: -2 }} vals={{ added: 2 }} index={1} />,
          say: "Now 3 − (−2). Take away 2 dark chips. But there are no dark chips! Lazy fix: add 2 zero pairs. A light and a dark are worth nothing together, so the pile is still worth 3.",
        },
        {
          art: <Pic data={{ t: "take", a: 3, b: -2 }} vals={{ added: 2 }} index={2} />,
          say: "Now take the 2 dark chips away. 5 light chips are left. So 3 − (−2) = 5. Taking away dark makes the pile lighter. That is why two minus signs make a plus.",
        },
      ],
      make: () => [takeP(-5, -2), takeP(3, -2), ...shuffle([takeP(...sample<[number, number]>([[2, 5], [1, 4], [3, 7]], 1)[0]), takeP(...sample<[number, number]>([[-2, 3], [-1, 4], [-3, 2]], 1)[0]), takeP(...sample<[number, number]>([[4, -3], [-2, -6], [1, -5]], 1)[0])])],
    },
    {
      id: "flip",
      title: "The lazy flip",
      subtitle: "Taking away = adding the opposite",
      intro: [
        {
          art: <Pic data={{ t: "hop", a: 3, b: 2, flip: true }} vals={{ dir: 1 }} index={4} />,
          say: "Adding zero pairs works every time. But I found a shortcut. Taking away a dark number always ends up the same as adding a light one. 3 − (−2) = 3 + 2.",
        },
        {
          art: <Pic data={{ t: "hop", a: 2, b: -5, flip: true }} vals={{ dir: -1 }} index={4} />,
          say: "It works the other way too. Taking away light is adding dark. 2 − 5 = 2 + (−5). So I never subtract. I flip the second number's color, and then I just hop.",
        },
      ],
      make: () => [flipP(3, -2), flipP(2, 5), ...shuffle([flipP(...sample<[number, number]>([[-4, -6], [-2, -5], [-1, -3]], 1)[0]), flipP(...sample<[number, number]>([[-3, 4], [-5, 2], [-2, 6]], 1)[0]), flipP(...sample<[number, number]>([[6, -3], [1, 7], [4, -4]], 1)[0])])],
    },
    {
      id: "times",
      title: "Times a dark number",
      subtitle: "Every dash flips the color once",
      intro: [
        {
          art: <Pic data={{ t: "times", a: 3, b: -2 }} vals={{ kind: -1 }} index={3} />,
          say: "3 × (−2) is 3 groups of dark 2. Six dark chips. −6. Lazy way: do 3 × 2 = 6 first. Then count the dashes. One dash flips light to dark.",
        },
        {
          art: <Pic data={{ t: "times", a: -3, b: -2 }} vals={{ kind: 1 }} index={3} />,
          say: "(−3) × (−2) has two dashes. So flip twice. Light to dark. Dark back to light. The answer is light 6. Two flips always bring you home. Dividing works exactly the same way.",
        },
      ],
      make: () => [timesP(3, -2), timesP(-3, -2), ...shuffle([timesP(...sample<[number, number]>([[-4, 3], [-2, 5], [-5, 2]], 1)[0]), timesP(...sample<[number, number]>([[-2, -4], [-5, -3], [-4, -4]], 1)[0]), timesP(...sample<[number, number]>([[4, -5], [3, 4], [-1, 6]], 1)[0])])],
    },
  ],
  notes: [
    {
      title: "Light, dark and grey",
      art: <Pic data={{ t: "cmp", a: -4, b: 4 }} />,
      body: "Numbers do not stop at zero. They carry on the other side. Light numbers are above zero. Dark numbers are below zero. Light 4 and dark 4 are both 4 steps from zero, on opposite sides. They are called opposites.",
    },
    {
      title: "The dash",
      art: <Pic data={{ t: "dash", n: -6 }} index={1} />,
      body: "The minus sign in front of a number is a quick way to write dark. −6 is dark 6. Grown-ups say negative 6. A number with no dash is light, or positive.",
    },
    {
      title: "Which is more",
      art: <Pic data={{ t: "cmp", a: -1, b: -5, dash: true }} index={1} />,
      body: "More always means further toward the light. So −1 is more than −5, even though 5 looks bigger. It is warmer at 1 below zero than at 5 below.",
    },
    {
      title: "Adding",
      art: <Pic data={{ t: "hop", a: 2, b: -6 }} vals={{ dir: -1 }} index={3} />,
      body: "Adding a light number hops toward the light. Adding a dark number hops toward the dark. With chips: put them in one pile and cancel every light-and-dark pair.",
    },
    {
      title: "Taking away",
      art: <Pic data={{ t: "take", a: 2, b: -3 }} vals={{ added: 3 }} index={2} />,
      body: "Taking away is the same as adding the opposite color. 2 − (−3) = 2 + 3 = 5. And 2 − 5 = 2 + (−5) = −3. Flip the second number, then add.",
    },
    {
      title: "Multiplying and dividing",
      art: <Pic data={{ t: "times", a: -2, b: -3 }} vals={{ kind: 1 }} index={3} />,
      body: "Work out the size first, as if everything were light. Then count the dashes. One dash: the answer is dark. Two dashes: they flip back, and the answer is light.",
    },
  ],
};

export default function Negatives({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
