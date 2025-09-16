// blockchain.js
const Block = require('./block');

class Blockchain {
  constructor(difficulty = 3) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty; // PoW difficulty (leading zeros)
  }

  // Create the first block with a deterministic numeric timestamp
  createGenesisBlock() {
    const ts = Date.now(); // numeric timestamp
    const genesis = new Block(0, ts, { note: 'Genesis Block' }, '0');
    return genesis;
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }
  //add new block
  addBlock(newBlock) {
    const latest = this.getLatestBlock();
    newBlock.index = latest.index + 1;
    newBlock.previousHash = latest.hash;

    newBlock.mineBlock(this.difficulty);

    this.chain.push(newBlock);
  }

  isChainValid() {
    // basic genesis sanity check
    const genesis = this.chain[0];
    if (!genesis || genesis.index !== 0 || genesis.previousHash !== '0') return false;

    const prefix = '0'.repeat(this.difficulty);

    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      // Hash must match computed hash
      if (current.hash !== current.calculateHash()) {
        return false;
      }

      // Must meet PoW requirement
      if (!current.hash.startsWith(prefix)) {
        return false;
      }

      // Proper linking
      if (current.previousHash !== previous.hash) {
        return false;
      }

      // Index monotonicity
      if (current.index !== previous.index + 1) {
        return false;
      }

      // Timestamp should be numeric and non-decreasing
      if (typeof current.timestamp !== 'number' || current.timestamp < previous.timestamp) {
        return false;
      }
    }
    return true;
  }

  // Re-mine every block from index 1 onward to repair the chain.
  // WARNING: demo-only. Real networks require distributed consensus.
  repairChain() {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      // Ensure proper linkage
      current.previousHash = previous.hash;

      // Reset nonce and recompute hash before mining
      current.nonce = 0;
      current.hash = current.calculateHash();

      // Re-mine to satisfy difficulty
      current.mineBlock(this.difficulty);
    }
  }
}

module.exports = Blockchain;
