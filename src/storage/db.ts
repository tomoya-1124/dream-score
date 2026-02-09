export type DreamEntry = {
    date: string;      // YYYY-MM-DD
    score: number;     // 0-100
    good: string;
    bad: string;
    updatedAt: string; // ISO
  };
  
  type DreamDB = {
    entriesByDate: Record<string, DreamEntry>;
  };
  
  const KEY = "dream-score-db";
  
  function loadDB(): DreamDB {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { entriesByDate: {} };
    try {
      const parsed = JSON.parse(raw) as DreamDB;
      return parsed?.entriesByDate ? parsed : { entriesByDate: {} };
    } catch {
      return { entriesByDate: {} };
    }
  }
  
  function saveDB(db: DreamDB) {
    localStorage.setItem(KEY, JSON.stringify(db));
  }
  
  export function getEntry(date: string): DreamEntry | null {
    const db = loadDB();
    return db.entriesByDate[date] ?? null;
  }
  
  export function upsertEntry(entry: Omit<DreamEntry, "updatedAt">) {
    const db = loadDB();
    db.entriesByDate[entry.date] = {
      ...entry,
      updatedAt: new Date().toISOString(),
    };
    saveDB(db);
  }
  
  export function listEntriesInMonth(yyyymm: string): DreamEntry[] {
    const db = loadDB();
    const prefix = `${yyyymm}-`; // "2026-02-"
    return Object.values(db.entriesByDate)
      .filter(e => e.date.startsWith(prefix))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  
  export function getMonthAverage(yyyymm: string): number | null {
    const items = listEntriesInMonth(yyyymm);
    if (items.length === 0) return null;
    const sum = items.reduce((acc, x) => acc + (Number.isFinite(x.score) ? x.score : 0), 0);
    return Math.round(sum / items.length);
  }
  