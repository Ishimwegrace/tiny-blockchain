const { Blockchain, merkleRoot } = require("./blockchain");

const coop = new Blockchain(3);
coop.addBlock(["Uwase delivered 12 L", "Habimana delivered 18 L"]);
coop.addBlock(["Mukamana delivered 9 L", "Niyonzima delivered 15 L"]);
coop.addBlock(["Uwase delivered 11 L", "Mukamana delivered 10 L", "Habimana delivered 17 L"]);

for (const b of coop.chain) {
  console.log(`Block ${b.index} nonce=${b.nonce}\n  prev=${b.previousHash}\n  hash=${b.hash}`);
}
console.log("\nOriginal chain valid:", coop.isChainValid(true));

console.log("\nTamper: change the data in block 2");
coop.chain[2].data[0] = "Mukamana delivered 90 L";
console.log("Chain valid:", coop.isChainValid(true));

console.log("\nAttacker re-mines block 2 only");
const b = coop.chain[2];
b.merkleRoot = merkleRoot(b.data);
b.nonce = 0;
b.hash = b.calculateHash();
b.mine(coop.difficulty);
console.log("Chain valid:", coop.isChainValid(true));
