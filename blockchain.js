const crypto = require("crypto");
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

// Merkle root of a list of transactions (an odd last hash is paired with itself)
function merkleRoot(transactions) {
  let level = transactions.map((t) => sha256(JSON.stringify(t)));
  if (level.length === 0) return sha256("");
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      next.push(sha256(level[i] + (level[i + 1] || level[i])));
    }
    level = next;
  }
  return level[0];
}

class Block {
  constructor(index, data, previousHash = "") {
    this.index = index;
    this.timestamp = Date.now();
    this.data = data;
    this.previousHash = previousHash;
    this.merkleRoot = merkleRoot(data);
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return sha256(
      this.index + this.previousHash + this.timestamp +
      JSON.stringify(this.data) + this.merkleRoot + this.nonce
    );
  }

  mine(difficulty) {
    const target = "0".repeat(difficulty);
    while (!this.hash.startsWith(target)) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

class Blockchain {
  constructor(difficulty = 3) {
    this.difficulty = difficulty;
    const genesis = new Block(0, ["Genesis block"], "0");
    genesis.mine(difficulty);
    this.chain = [genesis];
  }

  addBlock(data) {
    const previous = this.chain[this.chain.length - 1];
    const block = new Block(this.chain.length, data, previous.hash);
    block.mine(this.difficulty);
    this.chain.push(block);
  }

  isChainValid(log = false) {
    const target = "0".repeat(this.difficulty);
    for (let i = 0; i < this.chain.length; i++) {
      const b = this.chain[i];
      let problem = "";
      if (b.merkleRoot !== merkleRoot(b.data)) problem = "Merkle root does not match data";
      else if (b.hash !== b.calculateHash()) problem = "stored hash is wrong";
      else if (!b.hash.startsWith(target)) problem = "proof of work is missing";
      else if (i > 0 && b.previousHash !== this.chain[i - 1].hash) problem = "link to previous block is broken";
      if (problem) {
        if (log) console.log(`  Block ${i}: ${problem}`);
        return false;
      }
    }
    return true;
  }
}

module.exports = { Block, Blockchain, merkleRoot };
