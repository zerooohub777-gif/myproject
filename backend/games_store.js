const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

async function readHistory() {
  ensureDataDir();
  try {
    const content = await fs.promises.readFile(HISTORY_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeHistory(data) {
  ensureDataDir();
  await fs.promises.writeFile(HISTORY_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

async function getAll() {
  return await readHistory();
}

async function add(entry) {
  const history = await readHistory();
  const newEntry = Object.assign({ id: Date.now() }, entry, { savedAt: Date.now() });
  history.push(newEntry);
  await writeHistory(history);
  return newEntry;
}

module.exports = { getAll, add };
