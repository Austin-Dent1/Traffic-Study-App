import initSqlJs from 'sql.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.resolve(process.cwd(), 'database.sqlite');

// Thin wrapper matching the better-sqlite3 synchronous API shape
class SqliteDb {
  private _db: initSqlJs.Database;

  constructor(db: initSqlJs.Database) {
    this._db = db;
  }

  exec(sql: string): void {
    this._db.exec(sql);
    this._persist();
  }

  prepare(sql: string) {
    const self = this;
    return {
      get: (...args: unknown[]): Record<string, unknown> | undefined => {
        const stmt = self._db.prepare(sql);
        stmt.bind(args.flat() as initSqlJs.BindParams);
        const row = stmt.step() ? stmt.getAsObject() : undefined;
        stmt.free();
        return row;
      },
      all: (...args: unknown[]): Record<string, unknown>[] => {
        const stmt = self._db.prepare(sql);
        if (args.length) stmt.bind(args.flat() as initSqlJs.BindParams);
        const rows: Record<string, unknown>[] = [];
        while (stmt.step()) rows.push(stmt.getAsObject());
        stmt.free();
        return rows;
      },
      run: (...args: unknown[]): { lastInsertRowid: number } => {
        self._db.run(sql, args.flat() as initSqlJs.BindParams);
        const result = self._db.exec('SELECT last_insert_rowid() AS id');
        const lastInsertRowid = (result[0]?.values[0]?.[0] as number) ?? 0;
        self._persist();
        return { lastInsertRowid };
      },
    };
  }

  private _persist(): void {
    fs.writeFileSync(DB_PATH, Buffer.from(this._db.export()));
  }
}

let instance: SqliteDb;

export async function initDatabase(): Promise<void> {
  const SQL = await initSqlJs();

  const rawDb = fs.existsSync(DB_PATH)
    ? new SQL.Database(fs.readFileSync(DB_PATH))
    : new SQL.Database();

  instance = new SqliteDb(rawDb);

  instance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      dxf_name TEXT NOT NULL,
      dxf_size INTEGER NOT NULL,
      pdf_name TEXT NOT NULL,
      pdf_size INTEGER NOT NULL,
      submitted_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  const existing = instance.prepare('SELECT id FROM users WHERE username = ?').get('test');
  if (!existing) {
    const hash = bcrypt.hashSync('test', 10);
    instance.prepare('INSERT INTO users (username, password) VALUES (?, ?)').run('test', hash);
    console.log('Seeded test user — username: test, password: test');
  }
}

export default function getDb(): SqliteDb {
  return instance;
}
