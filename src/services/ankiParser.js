import JSZip from 'jszip';
import initSqlJs from 'sql.js';

// SQL.js WASM URL from CDN
const SQL_WASM_URL = 'https://sql.js.org/dist/sql-wasm.wasm';

let SQL = null;

async function getSql() {
  if (!SQL) {
    SQL = await initSqlJs({ locateFile: () => SQL_WASM_URL });
  }
  return SQL;
}

function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

function parseFields(fieldsStr, fieldNames) {
  const values = fieldsStr.split('\x1f');
  const result = {};
  fieldNames.forEach((name, i) => {
    result[name] = values[i] || '';
  });
  return result;
}

export async function parseApkgFile(file) {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);

  // Find the SQLite database file (collection.anki2 or collection.anki21)
  let dbFile = zip.file('collection.anki2') || zip.file('collection.anki21');

  if (!dbFile) {
    // Try to find any .anki2 file
    const files = Object.keys(zip.files);
    const anki2File = files.find(f => f.endsWith('.anki2') || f.endsWith('.anki21'));
    if (anki2File) {
      dbFile = zip.file(anki2File);
    }
  }

  if (!dbFile) {
    throw new Error('Fichier de collection Anki introuvable dans le paquet .apkg');
  }

  const dbData = await dbFile.async('uint8array');
  const SqlJs = await getSql();
  const db = new SqlJs.Database(dbData);

  try {
    return extractDeckData(db);
  } finally {
    db.close();
  }
}

function extractDeckData(db) {
  // Get collection metadata
  const colResult = db.exec('SELECT models, decks FROM col');
  if (!colResult.length) {
    throw new Error('Collection vide');
  }

  const models = JSON.parse(colResult[0].values[0][0]);
  const decksInfo = JSON.parse(colResult[0].values[0][1]);

  // Build model field map
  const modelFieldMap = {};
  for (const [mid, model] of Object.entries(models)) {
    modelFieldMap[mid] = model.flds.map(f => f.name);
  }

  // Get all notes
  const notesResult = db.exec('SELECT id, mid, flds, tags FROM notes');
  if (!notesResult.length) {
    return { decks: [], cards: [] };
  }

  const notes = {};
  for (const row of notesResult[0].values) {
    const [id, mid, flds, tags] = row;
    const fieldNames = modelFieldMap[mid] || ['Front', 'Back'];
    notes[id] = {
      id,
      mid,
      fields: parseFields(flds, fieldNames),
      tags: tags ? tags.trim().split(' ').filter(Boolean) : [],
    };
  }

  // Get all cards and map to notes
  const cardsResult = db.exec('SELECT id, nid, did, ord, type, queue, due, ivl, factor, reps, lapses FROM cards');
  if (!cardsResult.length) {
    return { decks: [], cards: [] };
  }

  const cardsByDeck = {};
  for (const row of cardsResult[0].values) {
    const [id, nid, did, ord, type, queue, due, ivl, factor, reps, lapses] = row;
    const note = notes[nid];
    if (!note) continue;

    const fieldEntries = Object.entries(note.fields);
    // For a basic card, front is first field, back is second
    const front = fieldEntries[0] ? stripHtml(fieldEntries[0][1]) : '';
    const back = fieldEntries[1] ? stripHtml(fieldEntries[1][1]) : '';

    if (!front && !back) continue;

    if (!cardsByDeck[did]) {
      cardsByDeck[did] = [];
    }

    cardsByDeck[did].push({
      id: String(id),
      front,
      back,
      tags: note.tags,
    });
  }

  // Build deck list
  const decks = [];
  for (const [did, deckInfo] of Object.entries(decksInfo)) {
    if (did === '1' && !cardsByDeck[did]) continue; // Skip default empty deck
    const cards = cardsByDeck[did] || [];
    if (cards.length === 0) continue;

    decks.push({
      id: crypto.randomUUID(),
      ankiDeckId: did,
      name: deckInfo.name,
      cards,
      cardCount: cards.length,
      importedAt: new Date().toISOString(),
    });
  }

  return { decks };
}
