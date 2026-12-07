import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AppSettings,
  BackupPayload,
  LastRead,
  PrayerSettings,
  QuranBookmark,
  TasbihHistoryEntry,
} from '../types/ibadah';

interface AudioBlobRecord {
  key: string; // `${qariId}:${surahNumber}:${ayahNumber}`
  qariId: string;
  surahNumber: number;
  ayahNumber: number;
  blob: Blob;
  savedAt: number;
}

interface SakinahDB extends DBSchema {
  kv: {
    key: string;
    value: unknown;
  };
  bookmarks: {
    key: string;
    value: QuranBookmark;
    indexes: { 'by-surah': number };
  };
  audioCache: {
    key: string;
    value: AudioBlobRecord;
    indexes: { 'by-surah': [string, number] };
  };
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'system',
  language: 'id',
  arabicFontSize: 30,
  translationFontSize: 15,
  showTranslation: true,
  showTransliteration: false,
  showTafsir: false,
  qariId: 'alafasy',
};

export const DEFAULT_PRAYER_SETTINGS: PrayerSettings = {
  locationMode: 'manual',
  cityId: 'jakarta',
  method: 'Kemenag',
  madhab: 'shafi',
  adjustments: {
    fajr: 0,
    sunrise: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  },
  notificationsEnabled: false,
  enabledPrayers: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  adzanSound: 'adzan',
};

let dbPromise: Promise<IDBPDatabase<SakinahDB>> | null = null;

function getDb(): Promise<IDBPDatabase<SakinahDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SakinahDB>('sakinah-ibadah-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
        if (!db.objectStoreNames.contains('bookmarks')) {
          const store = db.createObjectStore('bookmarks', { keyPath: 'id' });
          store.createIndex('by-surah', 'surahNumber');
        }
        if (!db.objectStoreNames.contains('audioCache')) {
          const audioStore = db.createObjectStore('audioCache', { keyPath: 'key' });
          audioStore.createIndex('by-surah', ['qariId', 'surahNumber']);
        }
      },
    });
  }
  return dbPromise;
}

export async function getKV<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await getDb();
    const val = await db.get('kv', key);
    return (val as T | undefined) ?? fallback;
  } catch {
    return fallback;
  }
}

export async function setKV<T>(key: string, value: T): Promise<void> {
  const db = await getDb();
  await db.put('kv', value, key);
}

export async function getAllBookmarks(): Promise<QuranBookmark[]> {
  try {
    const db = await getDb();
    const items = await db.getAll('bookmarks');
    return items.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function saveBookmark(bookmark: QuranBookmark): Promise<void> {
  const db = await getDb();
  await db.put('bookmarks', bookmark);
}

export async function removeBookmark(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('bookmarks', id);
}

export async function saveAudioBlob(
  qariId: string,
  surahNumber: number,
  ayahNumber: number,
  blob: Blob
): Promise<void> {
  const db = await getDb();
  const key = `${qariId}:${surahNumber}:${ayahNumber}`;
  await db.put('audioCache', {
    key,
    qariId,
    surahNumber,
    ayahNumber,
    blob,
    savedAt: Date.now(),
  });
}

export async function getAudioBlob(
  qariId: string,
  surahNumber: number,
  ayahNumber: number
): Promise<Blob | null> {
  try {
    const db = await getDb();
    const rec = await db.get('audioCache', `${qariId}:${surahNumber}:${ayahNumber}`);
    return rec?.blob ?? null;
  } catch {
    return null;
  }
}

export async function getDownloadedSurahKeys(qariId: string): Promise<Record<number, number>> {
  try {
    const db = await getDb();
    const all = await db.getAll('audioCache');
    const counts: Record<number, number> = {};
    for (const item of all) {
      if (item.qariId === qariId) {
        counts[item.surahNumber] = (counts[item.surahNumber] ?? 0) + 1;
      }
    }
    return counts;
  } catch {
    return {};
  }
}

export async function deleteDownloadedSurah(qariId: string, surahNumber: number): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('audioCache', 'readwrite');
  const index = tx.store.index('by-surah');
  let cursor = await index.openCursor([qariId, surahNumber]);
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  await tx.done;
}

export async function exportAllData(): Promise<BackupPayload> {
  const [
    settings,
    prayerSettings,
    lastRead,
    bookmarks,
    favoritePanduanIds,
    favoriteDoaIds,
    tasbihCount,
    tasbihPresetId,
    tasbihHistory,
  ] = await Promise.all([
    getKV<AppSettings>('settings', DEFAULT_APP_SETTINGS),
    getKV<PrayerSettings>('prayerSettings', DEFAULT_PRAYER_SETTINGS),
    getKV<LastRead | null>('lastRead', null),
    getAllBookmarks(),
    getKV<string[]>('favoritePanduanIds', []),
    getKV<string[]>('favoriteDoaIds', []),
    getKV<number>('tasbihCount', 0),
    getKV<string>('tasbihPresetId', 'subhanallah'),
    getKV<TasbihHistoryEntry[]>('tasbihHistory', []),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    prayerSettings,
    lastRead,
    bookmarks,
    favoritePanduanIds,
    favoriteDoaIds,
    tasbihCount,
    tasbihPresetId,
    tasbihHistory,
  };
}

export async function importAllData(payload: BackupPayload): Promise<void> {
  if (!payload || payload.version !== 1) {
    throw new Error('Format cadangan tidak valid.');
  }
  const db = await getDb();
  await Promise.all([
    setKV('settings', { ...DEFAULT_APP_SETTINGS, ...payload.settings }),
    setKV('prayerSettings', { ...DEFAULT_PRAYER_SETTINGS, ...payload.prayerSettings }),
    setKV('lastRead', payload.lastRead ?? null),
    setKV('favoritePanduanIds', payload.favoritePanduanIds ?? []),
    setKV('favoriteDoaIds', payload.favoriteDoaIds ?? []),
    setKV('tasbihCount', payload.tasbihCount ?? 0),
    setKV('tasbihPresetId', payload.tasbihPresetId ?? 'subhanallah'),
    setKV('tasbihHistory', payload.tasbihHistory ?? []),
  ]);

  const tx = db.transaction('bookmarks', 'readwrite');
  await tx.store.clear();
  for (const bm of payload.bookmarks ?? []) {
    await tx.store.put(bm);
  }
  await tx.done;
}
