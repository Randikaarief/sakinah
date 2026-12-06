import { describe, expect, it } from 'vitest';
import { getHijriDate } from '../hijri';
import {
  computePrayerSchedule,
  formatCountdown,
  formatPrayerTime,
} from '../prayerEngine';
import { DEFAULT_PRAYER_SETTINGS } from '../storage';

describe('Prayer Engine (WIB, WITA, WIT & Qibla)', () => {
  const fixedDate = new Date('2026-12-06T05:00:00Z'); // 12:00 WIB

  it('computes Jakarta (WIB) prayer schedule and Qibla direction accurately', () => {
    const schedule = computePrayerSchedule(
      { ...DEFAULT_PRAYER_SETTINGS, cityId: 'jakarta' },
      fixedDate
    );

    expect(schedule.tzLabel).toBe('WIB');
    expect(schedule.qiblaDegrees).toBeGreaterThan(290);
    expect(schedule.qiblaDegrees).toBeLessThan(298);
    expect(schedule.times.fajr.getTime()).toBeLessThan(schedule.times.dhuhr.getTime());
    expect(schedule.times.dhuhr.getTime()).toBeLessThan(schedule.times.asr.getTime());
    expect(schedule.times.asr.getTime()).toBeLessThan(schedule.times.maghrib.getTime());
    expect(schedule.times.maghrib.getTime()).toBeLessThan(schedule.times.isha.getTime());

    const subuhStr = formatPrayerTime(schedule.times.fajr, schedule.timezone);
    expect(subuhStr).toMatch(/^\d{2}[:.]\d{2}$/);
  });

  it('computes Makassar (WITA) and Jayapura (WIT) schedules with correct timezone labels', () => {
    const makassar = computePrayerSchedule(
      { ...DEFAULT_PRAYER_SETTINGS, cityId: 'makassar' },
      fixedDate
    );
    const jayapura = computePrayerSchedule(
      { ...DEFAULT_PRAYER_SETTINGS, cityId: 'jayapura' },
      fixedDate
    );

    expect(makassar.tzLabel).toBe('WITA');
    expect(jayapura.tzLabel).toBe('WIT');
    // Jayapura is east of Jakarta, so solar noon (Dhuhr) occurs earlier in UTC
    const jakarta = computePrayerSchedule(
      { ...DEFAULT_PRAYER_SETTINGS, cityId: 'jakarta' },
      fixedDate
    );
    expect(jayapura.times.dhuhr.getTime()).toBeLessThan(makassar.times.dhuhr.getTime());
    expect(makassar.times.dhuhr.getTime()).toBeLessThan(jakarta.times.dhuhr.getTime());
  });

  it('formats countdowns cleanly', () => {
    const t1 = new Date('2026-12-06T00:00:00Z');
    const t2 = new Date('2026-12-06T01:05:09Z');
    expect(formatCountdown(t2, t1)).toBe('01:05:09');
  });

  it('formats Hijri date cleanly', () => {
    const h = getHijriDate(fixedDate);
    expect(h.year).toBeGreaterThan(1440);
    expect(h.month).toBeGreaterThanOrEqual(1);
    expect(h.month).toBeLessThanOrEqual(12);
    expect(h.formatted).toContain('H');
  });
});
