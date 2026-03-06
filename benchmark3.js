require.extensions['.html'] = function (module, filename) {
  module.exports = require('node:fs').readFileSync(filename, 'utf8');
};

const fs = require('fs');
const path = require('path');
const os = require('os');
const dir = path.join(os.homedir(), '.supermemory-claude');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ debug: true }));

const { loadSettings } = require('./src/lib/settings');

const iters = 10000;
const start = performance.now();
for (let i = 0; i < iters; i++) {
  loadSettings();
}
const end = performance.now();
console.log(`loadSettings sync: ${end - start}ms for ${iters} iterations`);
