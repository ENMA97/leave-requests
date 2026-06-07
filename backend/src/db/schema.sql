PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS users (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  name     TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role     TEXT NOT NULL CHECK(role IN ('admin','manager','tech')),
  active   INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inventory (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  name    TEXT NOT NULL,
  ar      TEXT NOT NULL,
  cat     TEXT NOT NULL,
  brand   TEXT NOT NULL DEFAULT '-',
  qty     REAL NOT NULL DEFAULT 0,
  min     REAL NOT NULL DEFAULT 1,
  unit    TEXT NOT NULL DEFAULT 'كيت',
  exp     TEXT NOT NULL,
  loc     TEXT NOT NULL DEFAULT 'المخزن',
  lot     TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inventory_moves (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
  type    TEXT NOT NULL CHECK(type IN ('issue','add')),
  amount  REAL NOT NULL,
  before  REAL NOT NULL,
  after   REAL NOT NULL,
  note    TEXT,
  by_user INTEGER REFERENCES users(id),
  date    TEXT DEFAULT (date('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  order_num  TEXT UNIQUE NOT NULL,
  title      TEXT NOT NULL,
  items_count INTEGER DEFAULT 0,
  status     TEXT NOT NULL DEFAULT 'بانتظار الاعتماد'
             CHECK(status IN ('بانتظار الاعتماد','معتمد','مرفوض','تم الاستلام')),
  total      REAL DEFAULT 0,
  by_user    INTEGER REFERENCES users(id),
  approved_by INTEGER REFERENCES users(id),
  reject_reason TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS maintenance (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  eq      TEXT NOT NULL,
  type    TEXT NOT NULL CHECK(type IN ('وقائية','تصحيحية','معايرة')),
  status  TEXT NOT NULL DEFAULT 'مجدول'
          CHECK(status IN ('مكتمل','تحت التنفيذ','مجدول','مؤجل')),
  date    TEXT NOT NULL,
  next    TEXT,
  tech    TEXT,
  cost    REAL DEFAULT 0,
  notes   TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS devices (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  loc  TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'محلل'
);

CREATE TABLE IF NOT EXISTS inspection_rounds (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  round_date  TEXT NOT NULL DEFAULT (date('now')),
  approved_by INTEGER REFERENCES users(id),
  approved_at TEXT,
  created_by  INTEGER REFERENCES users(id),
  created_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inspection_items (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  item      TEXT NOT NULL,
  section   TEXT NOT NULL DEFAULT 'عام',
  device_id INTEGER REFERENCES devices(id) ON DELETE SET NULL,
  reads     INTEGER DEFAULT 0,
  active    INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS inspection_checks (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  round_id INTEGER NOT NULL REFERENCES inspection_rounds(id) ON DELETE CASCADE,
  item_id  INTEGER NOT NULL REFERENCES inspection_items(id),
  val      TEXT,
  ok       INTEGER DEFAULT 1,
  done     INTEGER DEFAULT 0
);
