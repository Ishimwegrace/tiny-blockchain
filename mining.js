const { Block } = require("./blockchain");
const RUNS = 20;

console.log("difficulty | average time (ms) | average attempts");
for (const difficulty of [3, 4, 5]) {
  let time = 0, attempts = 0;
  for (let run = 0; run < RUNS; run++) {
    const block = new Block(1, [`test ${run}`], "0");
    const start = process.hrtime.bigint();
    block.mine(difficulty);
    time += Number(process.hrtime.bigint() - start) / 1e6;
    attempts += block.nonce + 1;
  }
  console.log(`${difficulty} | ${(time / RUNS).toFixed(1)} | ${Math.round(attempts / RUNS)}`);
}
