import { formatFullAnswer, maxDotsDuring } from "./solver";

const cases: [number, number, { decimalPlaces?: number; remainder?: "none" | "r" | "fraction" }, string][] = [
  [8, 2, {}, "4"],
  [9, 3, {}, "3"],
  [12, 4, {}, "3"],
  [15, 5, {}, "3"],
  [10, 2, {}, "5"],
  [6, 3, {}, "2"],
  [40, 2, {}, "20"],
  [60, 3, {}, "20"],
  [80, 4, {}, "20"],
  [46, 2, {}, "23"],
  [63, 3, {}, "21"],
  [84, 4, {}, "21"],
  [55, 5, {}, "11"],
  [64, 2, {}, "32"],
  [42, 3, {}, "14"],
  [52, 4, {}, "13"],
  [26, 2, {}, "13"],
  [92, 4, {}, "23"],
  [70, 5, {}, "14"],
  [246, 2, {}, "123"],
  [639, 3, {}, "213"],
  [484, 4, {}, "121"],
  [606, 3, {}, "202"],
  [808, 4, {}, "202"],
  [505, 5, {}, "101"],
  [315, 3, {}, "105"],
  [420, 4, {}, "105"],
  [24, 12, {}, "2"],
  [36, 12, {}, "3"],
  [22, 11, {}, "2"],
  [33, 11, {}, "3"],
  [26, 13, {}, "2"],
  [44, 22, {}, "2"],
  [48, 12, {}, "4"],
  [39, 13, {}, "3"],
  [132, 12, {}, "11"],
  [242, 11, {}, "22"],
  [144, 12, {}, "12"],
  [156, 12, {}, "13"],
  [484, 22, {}, "22"],
  [363, 11, {}, "33"],
  [120, 12, {}, "10"],
  [220, 11, {}, "20"],
  [330, 11, {}, "30"],
  [240, 12, {}, "20"],
  [130, 13, {}, "10"],
  [260, 13, {}, "20"],
  [75, 25, {}, "3"],
  [96, 24, {}, "4"],
  [72, 24, {}, "3"],
  [84, 21, {}, "4"],
  [168, 12, {}, "14"],
  [100, 25, {}, "4"],
  [125, 25, {}, "5"],
  [7, 2, { remainder: "r" }, "3 R 1"],
  [13, 5, { remainder: "r" }, "2 R 3"],
  [11, 3, { remainder: "r" }, "3 R 2"],
  [15, 4, { remainder: "r" }, "3 R 3"],
  [25, 12, { remainder: "r" }, "2 R 1"],
  [17, 5, { remainder: "r" }, "3 R 2"],
  [7, 2, { remainder: "fraction" }, "3 1/2"],
  [13, 5, { remainder: "fraction" }, "2 3/5"],
  [11, 3, { remainder: "fraction" }, "3 2/3"],
  [15, 4, { remainder: "fraction" }, "3 3/4"],
  [25, 12, { remainder: "fraction" }, "2 1/12"],
  [127, 12, { remainder: "fraction" }, "10 7/12"],
  [19, 5, { remainder: "fraction" }, "3 4/5"],
  [10, 4, { remainder: "fraction" }, "2 1/2"],
  [9, 6, { remainder: "fraction" }, "1 1/2"],
  [14, 4, { remainder: "fraction" }, "3 1/2"],
  [15, 6, { remainder: "fraction" }, "2 1/2"],
  [39, 12, { remainder: "fraction" }, "3 1/4"],
  [50, 12, { remainder: "fraction" }, "4 1/6"],
  [130, 12, { remainder: "fraction" }, "10 5/6"],
  [1, 2, { decimalPlaces: 1 }, "0.5"],
  [1, 5, { decimalPlaces: 1 }, "0.2"],
  [2, 5, { decimalPlaces: 1 }, "0.4"],
  [3, 2, { decimalPlaces: 1 }, "1.5"],
  [5, 2, { decimalPlaces: 1 }, "2.5"],
  [7, 5, { decimalPlaces: 1 }, "1.4"],
  [11, 5, { decimalPlaces: 1 }, "2.2"],
  [6, 5, { decimalPlaces: 1 }, "1.2"],
  [1, 4, { decimalPlaces: 2 }, "0.25"],
  [5, 4, { decimalPlaces: 2 }, "1.25"],
  [9, 4, { decimalPlaces: 2 }, "2.25"],
  [1, 25, { decimalPlaces: 2 }, "0.04"],
  [3, 12, { decimalPlaces: 2 }, "0.25"],
  [6, 12, { decimalPlaces: 1 }, "0.5"],
  [6, 15, { decimalPlaces: 1 }, "0.4"],
  [2, 8, { decimalPlaces: 2 }, "0.25"],
  [3328, 104, {}, "32"],
  [145824, 112, {}, "1302"],
];

let failed = 0;
for (const [a, b, opts, expect] of cases) {
  try {
    const run = maxDotsDuring(a, b, opts);
    const got = formatFullAnswer(run.solved);
    const flag = got === expect ? "ok" : "MISMATCH";
    if (got !== expect) failed++;
    console.log(`${flag} ${a}/${b} => ${got} (want ${expect}) steps=${run.steps} maxDots=${run.max}`);
  } catch (err) {
    failed++;
    console.log(`ERR ${a}/${b}`, err instanceof Error ? err.message : err);
  }
}
if (failed) {
  console.error(`FAILED ${failed}`);
  process.exit(1);
}
console.log("all good");
