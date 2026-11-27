import { KitModule, type KitModuleDef } from "../../kit/KitModule";
import { StepPlay, type BoardProps } from "../../kit/StepPlay";
import { pick } from "../../kit/util";
import type { ModuleProps } from "../registry";
import { LtBoard } from "./board";
import { deltaP, epsP, gaussP, iP, infP, nP, piP, rootP, sigmaP, thetaP, type LtData, type LtProblem } from "./problems";

const Pic = ({ data, index = 0, vals = {} }: { data: LtData; index?: number; vals?: BoardProps<LtData>["vals"] }) => (
  <LtBoard data={data} vals={vals} index={index} step={null} submit={() => {}} />
);

export const def: KitModuleDef<LtProblem> = {
  id: "letters",
  title: "The Little Letters",
  host: "Lāilakh",
  color: "#DB2777",
  kicker: "What the funny symbols mean",
  blurb:
    "Lāilakh here. Grown-up math is full of funny little letters: n, π, θ, Δ, Σ, ε, i. They look scary. They are not. Every one is a lazy nickname for an idea you can draw. I looked ahead and collected them. Meet them now and they can never surprise you.",
  Play: ({ problem, last, onDone }) => <StepPlay problem={problem} Board={LtBoard} host="Lāilakh" last={last} onDone={onDone} />,
  lessons: [
    {
      id: "n",
      title: "n: any number",
      subtitle: "One rule for every number at once",
      intro: [
        {
          art: <Pic data={{ t: "n", a: 2, b: 1, ns: [3, 10, 100] }} />,
          say: "Math people are lazy, like me. They do not want to write a rule a million times, once for every number. So they write it once, with a box called n. n can hold ANY number.",
        },
        {
          art: <Pic data={{ t: "n", a: 2, b: 1, ns: [3, 10, 100] }} vals={{ v0: 7, v1: 21, v2: 201 }} index={3} />,
          say: "The rule 2n + 1 means: double the number in the box, then add 1. A number stuck right next to a letter means times. Put in 3, get 7. Put in 100, get 201. Same rule every time.",
        },
      ],
      make: () => [nP(2, 1, [3, 10, 100]), nP(pick([3, 4]), 0, [2, 5, 20]), nP(pick([5, 10]), pick([2, 3]), [1, 6, 10]), nP(1, 7, [3, 20, 93])],
    },
    {
      id: "pi",
      title: "π: the circle number",
      subtitle: "A number with a letter for a name",
      intro: [
        {
          art: <Pic data={{ t: "pi", q: "what", k: 1 }} />,
          say: "This one is different. n can be any number. π is always the SAME number: about 3.14. It only has a letter for a name because its digits never end, and nobody wants to write forever.",
        },
        {
          art: <Pic data={{ t: "pi", q: "use", k: 2 }} index={2} />,
          say: "So you can treat π like any other number. It lives on the number line, a little past 3. And 2π just means 2 times π: two hops, landing near 6.28.",
        },
      ],
      make: () => [piP("what"), piP("where"), piP("use", 2), piP("use", pick([3, 5, 10]))],
    },
    {
      id: "theta",
      title: "θ: an angle",
      subtitle: "The x of the angle world",
      intro: [
        {
          art: <Pic data={{ t: "theta", kind: "tri", known: [60, 70] }} />,
          say: "This is theta, said thay-ta. It is a Greek letter. When people do not know an angle yet, they call it θ. That is all. It is x, but for corners.",
        },
        {
          art: <Pic data={{ t: "theta", kind: "tri", known: [60, 70] }} vals={{ x: 50 }} />,
          say: "You already know how to chase a missing angle. The three corners make 180. Two of them are 60 and 70, which is 130. So θ gets the other 50. A letter did not make it harder.",
        },
      ],
      make: () => [thetaP("tri", [60, 70]), thetaP("line", [pick([130, 110, 145])]), thetaP("tri", pick([[90, 35], [90, 50]])), thetaP("tri", pick([[45, 80], [30, 40], [75, 75]]))],
    },
    {
      id: "delta",
      title: "Δ: the change",
      subtitle: "End take away start",
      intro: [
        {
          art: <Pic data={{ t: "delta", from: 3, to: 10, what: "temperature" }} />,
          say: "This triangle is delta, another Greek letter. It means: the change in. How far did something move? It is always the same sum. Where it ended, take away where it started.",
        },
        {
          art: <Pic data={{ t: "delta", from: 2, to: -3, what: "temperature" }} index={1} />,
          say: "A change can go down, too. From 2 down to dark 3 is five steps the dark way. So Δ is −5. On the slider you can just count the steps and look which way the arrow points.",
        },
      ],
      make: () => [
        deltaP(3, 10, "temperature"),
        deltaP(pick([12, 15]), pick([20, 24]), "score"),
        deltaP(pick([8, 9]), pick([2, 3]), "height"),
        deltaP(pick([-4, -3]), pick([2, 3]), "temperature"),
        deltaP(pick([1, 2]), pick([-3, -4]), "temperature"),
      ],
    },
    {
      id: "sigma",
      title: "Σ: add them all",
      subtitle: "A big sign for plain adding",
      intro: [
        {
          art: <Pic data={{ t: "sigma", list: [3, 7, 5], gauss: false }} vals={{ s: 15 }} />,
          say: "This zig-zag is sigma, the Greek capital S. S for sum. When you see it, it only means: add up everything in the list. It looks like the scariest sign in math. It is just adding.",
        },
        {
          art: <Pic data={{ t: "sigma", list: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], gauss: true }} vals={{ p: 11, k: 5, s: 55 }} index={3} />,
          say: "And adding has a lazy way. A boy called Gauss was told to add 1 to 100. He paired the ends: first and last, second and second-last. Every pair made the same number. He was done in a minute.",
        },
      ],
      make: () => [sigmaP(pick([[3, 7, 5], [6, 4, 8]])), sigmaP(pick([[4, 6, 8, 2], [9, 1, 5, 5]])), gaussP(10), gaussP(20), gaussP(100)],
    },
    {
      id: "root",
      title: "√: the side of a square",
      subtitle: "Squares, backwards",
      intro: [
        {
          art: <Pic data={{ t: "root", n: 25, between: false }} vals={{ s: 5 }} />,
          say: "This tick is the square root sign. √25 asks one question: if 25 little squares make one big square, how long is its side? Five. Because 5 times 5 is 25.",
        },
        {
          art: <Pic data={{ t: "root", n: 20, between: true }} />,
          say: "What about √20? Twenty squares do not make a perfect square. More than 4 by 4. Less than 5 by 5. So √20 is a number trapped between 4 and 5. Trapping again! Just like π.",
        },
      ],
      make: () => [rootP(pick([9, 16])), rootP(pick([25, 36])), rootP(pick([49, 64, 81])), rootP(pick([20, 18])), rootP(pick([10, 12, 30, 40]))],
    },
    {
      id: "inf",
      title: "∞: no last step",
      subtitle: "Half, then half of what is left",
      intro: [
        {
          art: <Pic data={{ t: "inf", k: 3 }} vals={{ k: 3 }} />,
          say: "This sideways eight is infinity. It is not a number. It means: keep going, there is no last step. Watch. Shade half a square. Then half of what is left. Then half of that.",
        },
        {
          art: <Pic data={{ t: "inf", k: 6 }} vals={{ k: 6 }} />,
          say: "You never run out of halves, and you never spill over the edge. The shaded part closes in on the whole square. Forever closer. Never past it.",
        },
      ],
      make: () => [infP(3), infP(4), infP(pick([5, 6]))],
    },
    {
      id: "eps",
      title: "ε: as tiny as you dare",
      subtitle: "The dare game",
      intro: [
        {
          art: <Pic data={{ t: "eps", den: 10 }} vals={{ k: 2 }} />,
          say: "This curly e is epsilon. It means a tiny amount. Here is a game. I pick an ε, as tiny as I dare. You win if you can make the white part even smaller than my ε.",
        },
        {
          art: <Pic data={{ t: "eps", den: 10 }} vals={{ k: 4 }} />,
          say: "My ε is one tenth. After four halvings the white part is one sixteenth. That is smaller. You win! And if you can win against EVERY ε I could ever pick, grown-ups say the limit is 1.",
        },
      ],
      make: () => [epsP(10), epsP(pick([50, 100])), epsP(1000)],
    },
    {
      id: "i",
      title: "i: a quarter turn",
      subtitle: "The number that steps sideways",
      intro: [
        {
          art: <Pic data={{ t: "i", start: 1, turns: 2 }} vals={{ t: 2 }} />,
          say: "Last one, and it is my favorite. Times −1 flips a number to the other side of zero. You can see that as a half turn around zero. So here is a strange question: what is HALF of a flip?",
        },
        {
          art: <Pic data={{ t: "i", start: 1, turns: 1 }} vals={{ t: 1 }} />,
          say: "A quarter turn! It lifts the number right off the line, into a new direction. That quarter turn is called i. Do it twice and you have made a flip. So i times i is −1. Not scary. Just turning.",
        },
      ],
      make: () => [iP(1, 1), iP(1, 2), iP(pick([2, 3]), 2), iP(1, 4)],
    },
  ],
  notes: [
    { title: "n", art: <Pic data={{ t: "n", a: 2, b: 1, ns: [3, 10, 100] }} vals={{ v0: 7, v1: 21, v2: 201 }} index={3} />, body: "n is a box that can hold any number. A rule written with n works for every number at once. A number written right next to a letter means times: 2n is 2 × n." },
    { title: "π", art: <Pic data={{ t: "pi", q: "where", k: 1 }} />, body: "π (pi) is one fixed number, about 3.14: how many acrosses fit around any circle. It has a letter for a name because its digits never end." },
    { title: "θ", art: <Pic data={{ t: "theta", kind: "tri", known: [60, 70] }} vals={{ x: 50 }} />, body: "θ (theta) is the usual name for an angle you do not know yet. It works exactly like x." },
    { title: "Δ", art: <Pic data={{ t: "delta", from: 3, to: 10, what: "temperature" }} index={1} />, body: "Δ (delta) means the change in something: end take away start. If it went down, the change is negative." },
    { title: "Σ", art: <Pic data={{ t: "sigma", list: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], gauss: true }} vals={{ p: 11, k: 5, s: 55 }} index={3} />, body: "Σ (sigma) means add them all up. To add 1 to n the lazy way, pair the ends: every pair makes n + 1, and there are n ÷ 2 pairs." },
    { title: "√", art: <Pic data={{ t: "root", n: 20, between: true }} />, body: "√ (square root) asks for the side of a square made of that many little squares. √25 = 5. √20 is not a whole number, but it is trapped between 4 and 5." },
    { title: "∞ and ε", art: <Pic data={{ t: "eps", den: 10 }} vals={{ k: 4 }} />, body: "∞ (infinity) is not a number. It means there is no last step. ε (epsilon) is a tiny amount, as tiny as anyone dares to pick. If you can always get closer than ε, whatever ε is, you have found a limit." },
    { title: "i", art: <Pic data={{ t: "i", start: 1, turns: 2 }} vals={{ t: 2 }} />, body: "Multiplying by i is a quarter turn around zero. Two quarter turns make a flip, so i × i = −1. Four bring you home." },
  ],
};

export default function Letters({ onHome }: ModuleProps) {
  return <KitModule def={def} onHome={onHome} />;
}
