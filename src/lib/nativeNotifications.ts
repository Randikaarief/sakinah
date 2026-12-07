import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import {
  PRAYER_LABELS,
  computePrayerSchedule,
  formatPrayerTime,
} from './prayerEngine';
import type { PrayerKey, PrayerSettings } from '../types/ibadah';

interface NativeAlarmItem {
  id: number;
  atMs: number;
  title: string;
  body: string;
  soundMode: 'adzan' | 'chime' | 'silent';
}

interface SakinahAdzanPlugin {
  schedulePrayers(options: { alarms: NativeAlarmItem[] }): Promise<{ scheduled: number }>;
  cancelAll(): Promise<void>;
  playTestAdzan(options: {
    title: string;
    body: string;
    soundMode: 'adzan' | 'chime' | 'silent';
  }): Promise<void>;
  stopAdzan(): Promise<void>;
}

const SakinahAdzan = registerPlugin<SakinahAdzanPlugin>('SakinahAdzan');

const PRAYER_KEYS: Exclude<PrayerKey, 'sunrise'>[] = [
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
];

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function requestPrayerNotificationPermission(): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      const status = await LocalNotifications.requestPermissions();
      return status.display === 'granted';
    } catch {
      return false;
    }
  }
  if ('Notification' in window) {
    const perm = await Notification.requestPermission();
    return perm === 'granted';
  }
  return false;
}

export async function sendTestNativeNotification(
  title: string,
  body: string,
  soundMode: 'adzan' | 'chime' | 'silent' = 'adzan'
): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      const granted = await requestPrayerNotificationPermission();
      if (!granted) return false;
      await SakinahAdzan.playTestAdzan({ title, body, soundMode });
      return true;
    } catch {
      return false;
    }
  }
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/favicon.svg' });
    return true;
  }
  return false;
}

export async function stopNativeAdzan(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await SakinahAdzan.stopAdzan();
    } catch {
      // ignore
    }
  }
}

/**
 * Schedules native Android AlarmManager alarms for the next 5 days (up to 25 prayers)
 * so full Adzan audio & notification still trigger even when the app is completely closed.
 */
export async function syncNativePrayerNotifications(
  settings: PrayerSettings
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    if (!settings.notificationsEnabled) {
      await SakinahAdzan.cancelAll();
      return;
    }

    const perms = await LocalNotifications.checkPermissions();
    if (perms.display !== 'granted') return;

    const now = Date.now();
    const alarms: NativeAlarmItem[] = [];

    let alarmId = 2001;
    for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + dayOffset);
      const sched = computePrayerSchedule(settings, targetDate);

      for (const key of PRAYER_KEYS) {
        if (!settings.enabledPrayers[key]) continue;
        const at = sched.times[key];
        if (at.getTime() <= now + 5000) continue;

        const hm = formatPrayerTime(at, sched.timezone);
        alarms.push({
          id: alarmId++,
          atMs: at.getTime(),
          title: `Waktu ${PRAYER_LABELS[key]} Telah Tiba`,
          body: `Pukul ${hm} ${sched.tzLabel} — ${sched.locationName}`,
          soundMode: settings.adzanSound,
        });
      }
    }

    await SakinahAdzan.schedulePrayers({ alarms });
  } catch {
    // Ignore native scheduling error if permission/alarm unavailable
  }
}
