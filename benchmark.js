require.extensions['.html'] = function (module, filename) {
  module.exports = require('node:fs').readFileSync(filename, 'utf8');
};

const { loadSettings } = require('./src/lib/settings');

const iters = 10000;
const start = performance.now();
for (let i = 0; i < iters; i++) {
  loadSettings();
}
const end = performance.now();
console.log(`loadSettings: ${end - start}ms for ${iters} iterations`);
