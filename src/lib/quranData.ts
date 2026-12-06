import type { QuranSearchEntry, SurahData, SurahMeta } from '../types/ibadah';

export interface NavIndex {
  juz: { juz: number; surah: number; ayah: number; surahName: string }[];
  pages: { page: number; surah: number; ayah: number; surahName: string }[];
}

let surahsCache: SurahMeta[] | null = null;
let navIndexCache: NavIndex | null = null;
let searchIndexCache: QuranSearchEntry[] | null = null;
const surahMapCache = new Map<number, SurahData>();

export async function loadSurahList(): Promise<SurahMeta[]> {
  if (surahsCache) return surahsCache;
  const res = await fetch('/data/quran/surahs.json');
  if (!res.ok) throw new Error('Gagal memuat daftar surah.');
  const data = (await res.json()) as SurahMeta[];
  surahsCache = data;
  return data;
}

export async function loadNavIndex(): Promise<NavIndex> {
  if (navIndexCache) return navIndexCache;
  const res = await fetch('/data/quran/nav-index.json');
  if (!res.ok) throw new Error('Gagal memuat indeks juz & halaman.');
  const data = (await res.json()) as NavIndex;
  navIndexCache = data;
  return data;
}

export async function loadSurahData(surahNumber: number): Promise<SurahData> {
  const cached = surahMapCache.get(surahNumber);
  if (cached) return cached;
  const res = await fetch(`/data/quran/surah/${surahNumber}.json`);
  if (!res.ok) throw new Error(`Gagal memuat Surah ${surahNumber}.`);
  const data = (await res.json()) as SurahData;
  surahMapCache.set(surahNumber, data);
  return data;
}

export async function loadSearchIndex(): Promise<QuranSearchEntry[]> {
  if (searchIndexCache) return searchIndexCache;
  const res = await fetch('/data/quran/search-index.json');
  if (!res.ok) throw new Error('Gagal memuat indeks pencarian Al-Qur’an.');
  const data = (await res.json()) as QuranSearchEntry[];
  searchIndexCache = data;
  return data;
}
