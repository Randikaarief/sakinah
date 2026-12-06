import type { LanguageCode } from '../types/ibadah';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    beranda: string;
    quran: string;
    sholat: string;
    panduan: string;
    doa: string;
    fitur: string;
  };
  offlineReady: string;
  offlineBadge: string;
  onlineBadge: string;
  settingsTitle: string;
  continueReading: string;
  nextPrayer: string;
  prayerToday: string;
  dailyPrayerQuote: string;
}

const ID_DICT: Translations = {
  appName: 'Sakinah',
  tagline: 'Platform Ibadah Digital',
  nav: {
    beranda: 'Beranda',
    quran: 'Al-Qur’an',
    sholat: 'Sholat',
    panduan: 'Panduan',
    doa: 'Doa & Dzikir',
    fitur: 'Lainnya',
  },
  offlineReady: 'Siap Offline',
  offlineBadge: 'Mode Offline Aktif',
  onlineBadge: 'Terhubung',
  settingsTitle: 'Pengaturan & Cadangan',
  continueReading: 'Lanjutkan Bacaan',
  nextPrayer: 'Menuju Waktu Sholat',
  prayerToday: 'Jadwal Sholat Hari Ini',
  dailyPrayerQuote: 'Doa Pilihan Hari Ini',
};

const EN_DICT: Translations = {
  appName: 'Sakinah',
  tagline: 'Digital Worship Platform',
  nav: {
    beranda: 'Home',
    quran: 'Al-Qur’an',
    sholat: 'Prayer',
    panduan: 'Guides',
    doa: 'Duas & Dhikr',
    fitur: 'More',
  },
  offlineReady: 'Offline Ready',
  offlineBadge: 'Offline Mode',
  onlineBadge: 'Online',
  settingsTitle: 'Settings & Backup',
  continueReading: 'Continue Reading',
  nextPrayer: 'Next Prayer Countdown',
  prayerToday: 'Today’s Prayer Schedule',
  dailyPrayerQuote: 'Daily Selected Dua',
};

export function getTranslations(lang: LanguageCode): Translations {
  return lang === 'en' ? EN_DICT : ID_DICT;
}
