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
    // try to access stat instead of existsSync
    await fsPromises.stat(SETTINGS_FILE);
    const fileContent = await fsPromises.readFile(SETTINGS_FILE, 'utf-8');
    Object.assign(settings, JSON.parse(fileContent));
  } catch (err) {}
  return settings;
}

async function run() {
  const concurrentRequests = 1000;

  // Test Sync Event Loop Lag
  let maxLagSync = 0;
  let lastSync = performance.now();
  const syncInterval = setInterval(() => {
    const now = performance.now();
    const lag = now - lastSync - 5;
    if (lag > maxLagSync) maxLagSync = lag;
    lastSync = now;
  }, 5);

  const startSync = performance.now();
  const syncPromises = [];
  for (let i = 0; i < concurrentRequests; i++) {
    syncPromises.push(Promise.resolve(loadSettingsSync()));
  }
  await Promise.all(syncPromises);
  const endSync = performance.now();
  clearInterval(syncInterval);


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
    asyncPromises.push(loadSettingsAsync());
  }
  await Promise.all(asyncPromises);
  const endAsync = performance.now();
  clearInterval(asyncInterval);

  console.log(`Sync - Time: ${(endSync - startSync).toFixed(2)}ms, Max Lag: ${maxLagSync.toFixed(2)}ms`);
  console.log(`Async - Time: ${(endAsync - startAsync).toFixed(2)}ms, Max Lag: ${maxLagAsync.toFixed(2)}ms`);
}

run();
