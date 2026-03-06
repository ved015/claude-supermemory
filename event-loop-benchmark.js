require.extensions['.html'] = function (module, filename) {
  module.exports = require('node:fs').readFileSync(filename, 'utf8');
};

const fs = require('fs');
const fsPromises = require('fs/promises');
const path = require('path');
const os = require('os');

const dir = path.join(os.homedir(), '.supermemory-claude');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const SETTINGS_FILE = path.join(dir, 'settings.json');
fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ debug: true }));

const DEFAULT_SETTINGS = {};

function loadSettingsSync() {
  const settings = { ...DEFAULT_SETTINGS };
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const fileContent = fs.readFileSync(SETTINGS_FILE, 'utf-8');
      Object.assign(settings, JSON.parse(fileContent));
    }
  } catch (err) {}
  return settings;
}

async function loadSettingsAsync() {
  const settings = { ...DEFAULT_SETTINGS };
  try {
    const fileContent = await fsPromises.readFile(SETTINGS_FILE, 'utf-8');
    Object.assign(settings, JSON.parse(fileContent));
  } catch (err) {}
  return settings;
}

async function measureLag(fn, iters) {
  return new Promise((resolve) => {
    let maxLag = 0;
    let lastTick = performance.now();

    const interval = setInterval(() => {
      const now = performance.now();
      const lag = now - lastTick - 10;
      if (lag > maxLag) maxLag = lag;
      lastTick = now;
    }, 10);

    const start = performance.now();

    const run = async () => {
      if (fn.constructor.name === 'AsyncFunction') {
        const promises = [];
        for (let i = 0; i < iters; i++) {
          promises.push(fn());
        }
        await Promise.all(promises);
      } else {
        for (let i = 0; i < iters; i++) {
          fn();
        }
      }
      const end = performance.now();
      clearInterval(interval);
      resolve({ time: end - start, maxLag });
    };

    run();
  });
}

async function run() {
  const iters = 10000;

  // Warmup
  for(let i=0; i<100; i++) loadSettingsSync();
  for(let i=0; i<100; i++) await loadSettingsAsync();

  const syncResult = await measureLag(loadSettingsSync, iters);
  console.log(`Sync - Total Time: ${syncResult.time.toFixed(2)}ms, Max Event Loop Lag: ${syncResult.maxLag.toFixed(2)}ms`);

  const asyncResult = await measureLag(loadSettingsAsync, iters);
  console.log(`Async - Total Time: ${asyncResult.time.toFixed(2)}ms, Max Event Loop Lag: ${asyncResult.maxLag.toFixed(2)}ms`);
}

run();
