import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, 'farm.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    bird_capacity INTEGER DEFAULT 0,
    current_bird_count INTEGER DEFAULT 0,
    flock_type TEXT DEFAULT '',
    flock_age TEXT DEFAULT '',
    active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS workers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    pin TEXT NOT NULL,
    active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS room_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    worker_id INTEGER NOT NULL,
    room_id INTEGER NOT NULL,
    assigned_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (worker_id) REFERENCES workers(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    UNIQUE(worker_id, room_id)
  );

  CREATE TABLE IF NOT EXISTS daily_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id INTEGER NOT NULL,
    worker_id INTEGER NOT NULL,
    shift TEXT NOT NULL,
    log_date TEXT NOT NULL,

    -- Eggs
    egg_trays INTEGER DEFAULT 0,
    egg_loose INTEGER DEFAULT 0,
    egg_total INTEGER DEFAULT 0,
    eggs_good INTEGER DEFAULT 0,
    eggs_dirty INTEGER DEFAULT 0,

    -- Broken eggs
    broken_eggs INTEGER DEFAULT 0,
    broken_reasons TEXT DEFAULT '[]',

    -- Mortality
    dead_birds INTEGER DEFAULT 0,
    mortality_causes TEXT DEFAULT '[]',

    -- Feed
    feed_bags REAL DEFAULT 0,
    feed_kg REAL DEFAULT 0,
    feed_type TEXT DEFAULT '',

    -- Water
    water_checked INTEGER DEFAULT 0,
    water_liters REAL DEFAULT 0,
    water_type TEXT DEFAULT 'clean',

    -- Sick/Isolated
    sick_birds INTEGER DEFAULT 0,
    sick_symptoms TEXT DEFAULT '',

    -- Medication
    medication_given INTEGER DEFAULT 0,
    medication_name TEXT DEFAULT '',
    medication_dosage TEXT DEFAULT '',

    -- Environment
    litter_condition TEXT DEFAULT '',
    ventilation TEXT DEFAULT '',

    -- Notes
    notes TEXT DEFAULT '',
    photo_path TEXT DEFAULT '',

    submitted_at TEXT DEFAULT (datetime('now')),
    synced INTEGER DEFAULT 1,

    FOREIGN KEY (room_id) REFERENCES rooms(id),
    FOREIGN KEY (worker_id) REFERENCES workers(id)
  );

  CREATE INDEX IF NOT EXISTS idx_logs_date ON daily_logs(log_date);
  CREATE INDEX IF NOT EXISTS idx_logs_room ON daily_logs(room_id);
  CREATE INDEX IF NOT EXISTS idx_logs_worker ON daily_logs(worker_id);

  CREATE TABLE IF NOT EXISTS flocks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    batch_name TEXT NOT NULL,
    breed TEXT NOT NULL,
    bird_type TEXT DEFAULT 'layer' CHECK(bird_type IN ('layer','broiler')),
    house TEXT DEFAULT '',
    hatch_date TEXT NOT NULL,
    initial_count INTEGER NOT NULL DEFAULT 0,
    status TEXT DEFAULT 'active' CHECK(status IN ('active','harvested','sold')),
    harvest_date TEXT DEFAULT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS flock_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    flock_id INTEGER NOT NULL,
    log_date TEXT NOT NULL,
    mortality INTEGER DEFAULT 0,
    culled INTEGER DEFAULT 0,
    feed_kg REAL DEFAULT 0,
    recorded_by INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (flock_id) REFERENCES flocks(id),
    UNIQUE(flock_id, log_date)
  );

  CREATE INDEX IF NOT EXISTS idx_flock_logs_flock ON flock_logs(flock_id);
  CREATE INDEX IF NOT EXISTS idx_flock_logs_date ON flock_logs(log_date);
`);

// --- Migrations for existing databases ---
try {
  const cols = db.prepare("PRAGMA table_info(daily_logs)").all().map(c => c.name);
  if (!cols.includes('water_type')) {
    db.exec("ALTER TABLE daily_logs ADD COLUMN water_type TEXT DEFAULT 'clean'");
  }
} catch {}

for (const table of ['admins', 'workers']) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
  if (!cols.includes('avatar')) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN avatar TEXT DEFAULT ''`);
  }
}

// Remove the old CHECK constraint on shift by recreating the table
try {
  const tableInfo = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='daily_logs'").get();
  if (tableInfo && tableInfo.sql && tableInfo.sql.includes("CHECK(shift IN")) {
    db.exec(`
      CREATE TABLE daily_logs_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_id INTEGER NOT NULL,
        worker_id INTEGER NOT NULL,
        shift TEXT NOT NULL,
        log_date TEXT NOT NULL,
        egg_trays INTEGER DEFAULT 0,
        egg_loose INTEGER DEFAULT 0,
        egg_total INTEGER DEFAULT 0,
        eggs_good INTEGER DEFAULT 0,
        eggs_dirty INTEGER DEFAULT 0,
        broken_eggs INTEGER DEFAULT 0,
        broken_reasons TEXT DEFAULT '[]',
        dead_birds INTEGER DEFAULT 0,
        mortality_causes TEXT DEFAULT '[]',
        feed_bags REAL DEFAULT 0,
        feed_kg REAL DEFAULT 0,
        feed_type TEXT DEFAULT '',
        water_checked INTEGER DEFAULT 0,
        water_liters REAL DEFAULT 0,
        water_type TEXT DEFAULT 'clean',
        sick_birds INTEGER DEFAULT 0,
        sick_symptoms TEXT DEFAULT '',
        medication_given INTEGER DEFAULT 0,
        medication_name TEXT DEFAULT '',
        medication_dosage TEXT DEFAULT '',
        litter_condition TEXT DEFAULT '',
        ventilation TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        photo_path TEXT DEFAULT '',
        submitted_at TEXT DEFAULT (datetime('now')),
        synced INTEGER DEFAULT 1,
        FOREIGN KEY (room_id) REFERENCES rooms(id),
        FOREIGN KEY (worker_id) REFERENCES workers(id)
      );
      INSERT INTO daily_logs_new SELECT
        id, room_id, worker_id, shift, log_date,
        egg_trays, egg_loose, egg_total, eggs_good, eggs_dirty,
        broken_eggs, broken_reasons, dead_birds, mortality_causes,
        feed_bags, feed_kg, feed_type,
        water_checked, water_liters, 'clean',
        sick_birds, sick_symptoms,
        medication_given, medication_name, medication_dosage,
        litter_condition, ventilation,
        notes, photo_path, submitted_at, synced
      FROM daily_logs;
      DROP TABLE daily_logs;
      ALTER TABLE daily_logs_new RENAME TO daily_logs;
      CREATE INDEX IF NOT EXISTS idx_logs_date ON daily_logs(log_date);
      CREATE INDEX IF NOT EXISTS idx_logs_room ON daily_logs(room_id);
      CREATE INDEX IF NOT EXISTS idx_logs_worker ON daily_logs(worker_id);
    `);
  }
} catch {}

export default db;
