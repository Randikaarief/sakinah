import type { QariInfo } from '../types/ibadah';

export const QARI_LIST: QariInfo[] = [
  {
    id: 'alafasy',
    name: 'Mishary Rashid Alafasy',
    style: 'Murattal — Jernih & Populer',
    everyAyahFolder: 'Alafasy_128kbps',
    islamicNetworkEdition: 'ar.alafasy',
  },
  {
    id: 'abdulbasit',
    name: 'Abdul Basit Abdus Samad',
    style: 'Murattal — Klasik Mesir',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    islamicNetworkEdition: 'ar.abdulbasitmurattal',
  },
  {
    id: 'husary',
    name: 'Mahmoud Khalil Al-Husary',
    style: 'Murattal — Tajwid Tepat untuk Belajar',
    everyAyahFolder: 'Husary_128kbps',
    islamicNetworkEdition: 'ar.husary',
  },
  {
    id: 'minshawi',
    name: 'Muhammad Siddiq Al-Minshawi',
    style: 'Murattal — Khusyuk & Mendalam',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    islamicNetworkEdition: 'ar.minshawi',
  },
  {
    id: 'sudais',
    name: 'Abdurrahman As-Sudais',
    style: 'Imam Masjidil Haram',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    islamicNetworkEdition: 'ar.abdurrahmaansudais',
  },
];

export function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function getAyahAudioUrl(qari: QariInfo, surahNumber: number, ayahNumber: number): string {
  return `https://everyayah.com/data/${qari.everyAyahFolder}/${pad3(surahNumber)}${pad3(ayahNumber)}.mp3`;
}

export function getSurahAudioUrl(qari: QariInfo, surahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio-surah/128/${qari.islamicNetworkEdition}/${surahNumber}.mp3`;
}
