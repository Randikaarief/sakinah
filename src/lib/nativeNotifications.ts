import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import {
  PRAYER_LABELS,
  computePrayerSchedule,
  formatPrayerTime,
} from './prayerEngine';
import type { PrayerKey, PrayerSettings } from '../types/ibadah';

const CHANNEL_ID = 'sakinah-sholat';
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
  body: string
): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      const granted = await requestPrayerNotificationPermission();
      if (!granted) return false;
      await LocalNotifications.createChannel({
        id: CHANNEL_ID,
        name: 'Pengingat Waktu Sholat',
        description: 'Notifikasi adzan & waktu sholat harian Sakinah',
        importance: 4,
        visibility: 1,
      }).catch(() => {});

      await LocalNotifications.schedule({
        notifications: [
          {
            id: 9999,
            title,
            body,
            channelId: CHANNEL_ID,
            schedule: { at: new Date(Date.now() + 1000) },
          },
        ],
      });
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

/**
 * Schedules native Android LocalNotifications for the next 3 days (up to 15 prayers)
 * so prayer reminders still fire even when the app is completely closed.
 */
export async function syncNativePrayerNotifications(
  settings: PrayerSettings
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({
        notifications: pending.notifications.map((n) => ({ id: n.id })),
      });
    }

    if (!settings.notificationsEnabled) return;

    const perms = await LocalNotifications.checkPermissions();
    if (perms.display !== 'granted') return;

    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'Pengingat Waktu Sholat',
      description: 'Notifikasi adzan & waktu sholat harian Sakinah',
      importance: 4,
      visibility: 1,
    }).catch(() => {});

    const now = Date.now();
    const notifications: Array<{
      id: number;
      title: string;
      body: string;
      channelId: string;
      schedule: { at: Date; allowWhileIdle: boolean };
    }> = [];

    let notifId = 1001;
    for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + dayOffset);
      const sched = computePrayerSchedule(settings, targetDate);

      for (const key of PRAYER_KEYS) {
        if (!settings.enabledPrayers[key]) continue;
        const at = sched.times[key];
        if (at.getTime() <= now + 5000) continue;

        const hm = formatPrayerTime(at, sched.timezone);
        notifications.push({
          id: notifId++,
          title: `Waktu ${PRAYER_LABELS[key]} Telah Tiba`,
          body: `Pukul ${hm} ${sched.tzLabel} — ${sched.locationName}`,
          channelId: CHANNEL_ID,
          schedule: {
            at,
            allowWhileIdle: true,
          },
        });
      }
    }

    if (notifications.length > 0) {
      await LocalNotifications.schedule({ notifications });
    }
  } catch {
    // Ignore native scheduling error if permission/channel unavailable
  }
}
