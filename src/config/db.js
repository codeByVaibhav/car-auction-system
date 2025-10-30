const fs = require('fs');
const path = require('path');
const config = require('./env');

const dbFile = path.resolve(config.databaseFile);
const dbDir = path.dirname(dbFile);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

class JsonDB {
  constructor(file) {
    this.file = file;
    this.data = { car: [], dealer: [], auction: [], bid: [] };
    this.counters = { car: 0, dealer: 0, auction: 0, bid: 0 };
    this._load();
  }

  _load() {
    if (fs.existsSync(this.file)) {
      try {
        const raw = JSON.parse(fs.readFileSync(this.file, 'utf-8'));
        this.data = Object.assign({ car: [], dealer: [], auction: [], bid: [] }, raw.data || raw);
        this.counters = Object.assign({ car: 0, dealer: 0, auction: 0, bid: 0 }, raw.counters || {});
        // Recompute counters if missing
        for (const key of Object.keys(this.data)) {
          const maxId = this.data[key].reduce((m, r) => (r.id && r.id > m ? r.id : m), 0);
          if (!this.counters[key] || this.counters[key] < maxId) this.counters[key] = maxId;
        }
      } catch (e) {
        console.warn('Failed to read DB file, starting fresh:', e.message);
      }
    }
    this._save();
  }

  _save() {
    const payload = { data: this.data, counters: this.counters };
    fs.writeFileSync(this.file, JSON.stringify(payload, null, 2), 'utf-8');
  }

  insert(table, record) {
    this.counters[table] = (this.counters[table] || 0) + 1;
    const withId = Object.assign({}, record, { id: this.counters[table] });
    this.data[table].push(withId);
    this._save();
    return withId;
  }

  getById(table, id) {
    return this.data[table].find((r) => r.id === id) || null;
  }

  update(table, id, updater) {
    const idx = this.data[table].findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const updated = Object.assign({}, this.data[table][idx], updater);
    this.data[table][idx] = updated;
    this._save();
    return updated;
  }

  find(table, predicate) {
    return this.data[table].find(predicate) || null;
  }

  filter(table, predicate) {
    return this.data[table].filter(predicate);
  }

  max(table, predicate, field) {
    const rows = this.filter(table, predicate);
    if (!rows.length) return null;
    return rows.reduce((m, r) => (r[field] > m ? r[field] : m), rows[0][field]);
  }
}

const db = new JsonDB(dbFile);

module.exports = db;
