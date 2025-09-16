// block.js
const crypto = require('crypto');

class Block {
  constructor(index, timestamp, data, previousHash = '0') {
    this.index = index;                //position in chain
    this.timestamp = timestamp;        // Block creation time
    this.data = data;                  // transaction payload
    this.previousHash = previousHash;  // hash of provious block
    this.nonce = 0;
    this.hash = this.calculateHash();   //initial hash
  }

  calculateHash() {
    const payload = [
      this.index,
      this.previousHash,
      this.timestamp,
      JSON.stringify(this.data),
      this.nonce
    ].join('|');
    return crypto.createHash('sha256').update(payload).digest('hex');
  }

  mineBlock(difficulty = 0) {
    if (!Number.isInteger(difficulty) || difficulty < 0) {
      throw new Error('difficulty must be a non-negative integer');
    }
    const prefix = '0'.repeat(difficulty);
    while (!this.hash.startsWith(prefix)) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    console.log(`✅ Block mined: ${this.hash}`);
  }
}

module.exports = Block;
