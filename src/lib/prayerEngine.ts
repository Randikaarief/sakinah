import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  type CalculationParameters,
} from 'adhan';
import { findCityById } from '../data/cities';
import type { CalculationMethodId, PrayerKey, PrayerSettings } from '../types/ibadah';

export interface ComputedPrayerSchedule {
  date: Date;
  times: Record<PrayerKey, Date>;
  nextPrayer: Exclude<PrayerKey, 'sunrise'>;
  nextPrayerTime: Date;
  qiblaDegrees: number;
  locationName: string;
  timezone: string;
  tzLabel: string;
  lat: number;
  lng: number;
}

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  fajr: 'Subuh',
  sunrise: 'Syuruq',
  dhuhr: 'Dzuhur',
  asr: 'Ashar',
  maghrib: 'Maghrib',
  isha: 'Isya',
};

export const CALCULATION_METHOD_INFO: Record<
  CalculationMethodId,
  { label: string; detail: string }
> = {
  Kemenag: {
    label: 'Kemenag RI (Standar Indonesia)',
    detail: 'Fajr 20°, Isya 18° + ikhtiyat 2 menit',
  },
  Singapore: {
    label: 'MABIMS / Singapura',
    detail: 'Fajr 20°, Isya 18°',
  },
  MuslimWorldLeague: {
    label: 'Muslim World League (MWL)',
    detail: 'Fajr 18°, Isya 17°',
  },
  UmmAlQura: {
    label: 'Umm Al-Qura (Makkah)',
    detail: 'Fajr 18.5°, Isya 90 menit setelah Maghrib',
  },
  Egyptian: {
    label: 'Egyptian General Authority',
    detail: 'Fajr 19.5°, Isya 17.5°',
  },
  NorthAmerica: {
    label: 'ISNA (Amerika Utara)',
    detail: 'Fajr 15°, Isya 15°',
  },
};

export function buildCalculationParams(settings: PrayerSettings): CalculationParameters {
  let params: CalculationParameters;
  switch (settings.method) {
    case 'Kemenag':
      params = CalculationMethod.Singapore();
      // Kemenag RI uses 20 deg Fajr, 18 deg Isha + 2 min ihtiyati
      params.fajrAngle = 20;
      params.ishaAngle = 18;
      params.methodAdjustments = {
        fajr: 2,
        sunrise: 0,
        dhuhr: 2,
        asr: 2,
        maghrib: 2,
        isha: 2,
      };
      break;
    case 'Singapore':
      params = CalculationMethod.Singapore();
      break;
    case 'MuslimWorldLeague':
      params = CalculationMethod.MuslimWorldLeague();
      break;
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'NorthAmerica':
      params = CalculationMethod.NorthAmerica();
      break;
  }

  params.madhab = settings.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  params.adjustments = {
    fajr: settings.adjustments.fajr ?? 0,
    sunrise: settings.adjustments.sunrise ?? 0,
    dhuhr: settings.adjustments.dhuhr ?? 0,
    asr: settings.adjustments.asr ?? 0,
    maghrib: settings.adjustments.maghrib ?? 0,
    isha: settings.adjustments.isha ?? 0,
  };
  return params;
}

export function resolveLocation(settings: PrayerSettings) {
  const city = findCityById(settings.cityId);
  if (
    settings.locationMode === 'gps' &&
    typeof settings.customLat === 'number' &&
    typeof settings.customLng === 'number'
  ) {
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || city.timezone;
    return {
      lat: settings.customLat,
      lng: settings.customLng,
      locationName: settings.customCityName || 'Lokasi GPS Anda',
      timezone: localTz,
      tzLabel: city.tzLabel,
    };
  }
  return {
    lat: city.lat,
    lng: city.lng,
    locationName: `${city.name}, ${city.province}`,
    timezone: city.timezone,
    tzLabel: city.tzLabel,
  };
}

export function computePrayerSchedule(
  settings: PrayerSettings,
  targetDate: Date = new Date()
): ComputedPrayerSchedule {
  const loc = resolveLocation(settings);
  const coords = new Coordinates(loc.lat, loc.lng);
  const params = buildCalculationParams(settings);
  const pt = new PrayerTimes(coords, targetDate, params);

  const times: Record<PrayerKey, Date> = {
    fajr: pt.fajr,
    sunrise: pt.sunrise,
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    maghrib: pt.maghrib,
    isha: pt.isha,
  };

  const now = targetDate;
  const order: Exclude<PrayerKey, 'sunrise'>[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  let nextPrayer: Exclude<PrayerKey, 'sunrise'> = 'fajr';
  let nextPrayerTime: Date;

  const upcoming = order.find((k) => times[k].getTime() > now.getTime());
  if (upcoming) {
    nextPrayer = upcoming;
    nextPrayerTime = times[upcoming];
  } else {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowPt = new PrayerTimes(coords, tomorrow, params);
    nextPrayer = 'fajr';
    nextPrayerTime = tomorrowPt.fajr;
  }

  return {
    date: targetDate,
    times,
    nextPrayer,
    nextPrayerTime,
    qiblaDegrees: Qibla(coords),
    locationName: loc.locationName,
    timezone: loc.timezone,
    tzLabel: loc.tzLabel,
    lat: loc.lat,
    lng: loc.lng,
  };
}

export function formatPrayerTime(date: Date, timezone: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone,
    }).format(date);
  } catch {
    return date.toTimeString().slice(0, 5);
  }
}

export function formatCountdown(target: Date, now: Date = new Date()): string {
  const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
