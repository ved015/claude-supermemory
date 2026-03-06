require.extensions['.html'] = function (module, filename) {
  module.exports = require('node:fs').readFileSync(filename, 'utf8');
};

const fs = require('fs');
const fsPromises = require('fs/promises');
const path = require('path');
const os = require('os');
const dir = path.join(os.homedir(), '.supermemory-claude');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ debug: true }));
const SETTINGS_FILE = path.join(dir, 'settings.json');

const DEFAULT_SETTINGS = {
  includeTools: [],
  maxProfileItems: 5,
  debug: false,
  injectProfile: true,
  signalExtraction: false,
  signalKeywords: [
    'remember',
    'implementation',
    'refactor',
  ],
  signalTurnsBefore: 3,
};

function loadSettingsSync() {
  const settings = { ...DEFAULT_SETTINGS };
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const fileContent = fs.readFileSync(SETTINGS_FILE, 'utf-8');
      Object.assign(settings, JSON.parse(fileContent));
    }
  } catch (err) {
  }
  return settings;
}

async function loadSettingsAsync() {
  const settings = { ...DEFAULT_SETTINGS };
  try {
    const fileContent = await fsPromises.readFile(SETTINGS_FILE, 'utf-8');
    Object.assign(settings, JSON.parse(fileContent));
  } catch (err) {
    // If file doesn't exist, we just ignore
  }
  return settings;
}

async function run() {
  const iters = 10000;

  const startSync = performance.now();
  for (let i = 0; i < iters; i++) {
    loadSettingsSync();
  }
  const endSync = performance.now();
  console.log(`loadSettingsSync: ${endSync - startSync}ms for ${iters} iterations`);

  const startAsync = performance.now();
  for (let i = 0; i < iters; i++) {
    await loadSettingsAsync();
  }
  const endAsync = performance.now();
  console.log(`loadSettingsAsync: ${endAsync - startAsync}ms for ${iters} iterations`);
}

run();
