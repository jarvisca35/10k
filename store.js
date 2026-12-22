// Saves everything the bot remembers in one JSON file.
// On Render, attach a disk and set DATA_DIR to its mount path so this survives deploys.
const fs = require('fs');
const path = require('path');

const DEFAULTS = {
  lastUpdateId: 0, fired: {}, checkins: {}, pending: null,
  math: [], checkpoints: {}, ideas: [], paused: false,
};

class Store {
  constructor(dir) {
    this.file = path.join(dir, 'data.json');
    fs.mkdirSync(dir, { recursive: true });
    let loaded = {};
    try { loaded = JSON.parse(fs.readFileSync(this.file, 'utf8')); } catch (e) { /* first run */ }
    this.data = { ...DEFAULTS, ...loaded };
  }
  save() {
    const tmp = this.file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2));
    fs.renameSync(tmp, this.file);
  }
}

module.exports = { Store };
