require.extensions['.html'] = function (module, filename) {
  module.exports = require('node:fs').readFileSync(filename, 'utf8');
};

const fs = require('fs');
const path = require('path');
const os = require('os');
const { loadSettings } = require('./src/lib/settings');

const dir = path.join(os.homedir(), '.supermemory-claude');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SETTINGS_FILE = path.join(dir, 'settings.json');
fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ debug: true }));

async function run() {
  const concurrentRequests = 1000;

  // Test Async Event Loop Lag
  let maxLagAsync = 0;
  let lastAsync = performance.now();
  const asyncInterval = setInterval(() => {
    const now = performance.now();
    const lag = now - lastAsync - 5;
    if (lag > maxLagAsync) maxLagAsync = lag;
    lastAsync = now;
  }, 5);

  const startAsync = performance.now();
  const asyncPromises = [];
  for (let i = 0; i < concurrentRequests; i++) {
    asyncPromises.push(loadSettings());
  }
  await Promise.all(asyncPromises);
  const endAsync = performance.now();
  clearInterval(asyncInterval);

  console.log(`Async settings loading (current state) - Time: ${(endAsync - startAsync).toFixed(2)}ms, Max Lag: ${maxLagAsync.toFixed(2)}ms`);
}

run();
