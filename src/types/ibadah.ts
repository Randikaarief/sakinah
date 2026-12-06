export type TabId =
  | 'beranda'
  | 'quran'
  | 'sholat'
  | 'panduan'
  | 'doa'
  | 'fitur';

export type LanguageCode = 'id' | 'en';
export type ThemeMode = 'light' | 'dark' | 'system';

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type CalculationMethodId =
  | 'Kemenag'
  | 'Singapore'
  | 'MuslimWorldLeague'
  | 'UmmAlQura'
  | 'Egyptian'
  | 'NorthAmerica';

export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameLatin: string;
  meaningId: string;
  revelationPlace: 'Mekah' | 'Madinah';
  ayahCount: number;
  juzStart: number;
  pageStart: number;
}

export interface AyahItem {
  numberInSurah: number;
  numberGlobal: number;
  juz: number;
  page: number;
  arabicUthmani: string;
  transliterationLatin: string;
  translationId: string;
  tafsirShort?: string;
}

export interface SurahData {
  meta: SurahMeta;
  ayahs: AyahItem[];
}

export interface QuranSearchEntry {
  s: number; // surah number
  a: number; // ayah number
  sn: string; // surah name latin
  tr: string; // translation id
  lt: string; // transliteration
}

export interface QuranBookmark {
  id: string; // `${surahNumber}:${ayahNumber}`
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  arabicPreview: string;
  translationPreview: string;
  note?: string;
  createdAt: number;
}

export interface LastRead {
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  page: number;
  juz: number;
  updatedAt: number;
}

export interface QariInfo {
  id: string;
  name: string;
  style: string;
  everyAyahFolder: string;
  islamicNetworkEdition: string;
}

export interface CityLocation {
  id: string;
  name: string;
  province: string;
  lat: number;
  lng: number;
  timezone: 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura';
  tzLabel: 'WIB' | 'WITA' | 'WIT';
}

export interface PrayerSettings {
  locationMode: 'gps' | 'manual';
  cityId: string;
  customLat?: number;
  customLng?: number;
  customCityName?: string;
  method: CalculationMethodId;
  madhab: 'shafi' | 'hanafi';
  adjustments: Record<PrayerKey, number>;
  notificationsEnabled: boolean;
  enabledPrayers: Record<Exclude<PrayerKey, 'sunrise'>, boolean>;
  adzanSound: 'chime' | 'adzan' | 'silent';
}

export type PanduanCategory =
  | 'wudhu'
  | 'sholat-fardhu'
  | 'sholat-sunnah'
  | 'puasa'
  | 'zakat'
  | 'haji-umrah';

export interface PanduanStep {
  stepNumber: number;
  title: string;
  description: string;
  arabic?: string;
  latin?: string;
  translation?: string;
  note?: string;
}

export interface PanduanGuide {
  id: string;
  category: PanduanCategory;
  title: string;
  subtitle: string;
  summary: string;
  estimatedMinutes: number;
  sources: string[];
  steps: PanduanStep[];
}

export type DoaCategory =
  | 'harian'
  | 'sholat-ibadah'
  | 'perjalanan'
  | 'perlindungan'
  | 'dzikir-pagi'
  | 'dzikir-petang';

export interface DoaItem {
  id: string;
  category: DoaCategory;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  source: string;
  fadilah?: string;
  repeatTarget?: number;
}

export interface TasbihPreset {
  id: string;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  defaultTarget: number;
}

export interface TasbihHistoryEntry {
  id: string;
  title: string;
  count: number;
  completedAt: number;
}

export interface AppSettings {
  theme: ThemeMode;
  language: LanguageCode;
  arabicFontSize: number;
  translationFontSize: number;
  showTranslation: boolean;
  showTransliteration: boolean;
  showTafsir: boolean;
  qariId: string;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  settings: AppSettings;
  prayerSettings: PrayerSettings;
  lastRead: LastRead | null;
  bookmarks: QuranBookmark[];
  favoritePanduanIds: string[];
  favoriteDoaIds: string[];
  tasbihCount: number;
  tasbihPresetId: string;
  tasbihHistory: TasbihHistoryEntry[];
}
