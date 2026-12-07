import {
  Bell,
  BellOff,
  CalendarDays,
  Compass,
  Download,
  Info,
  LocateFixed,
  MapPin,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { INDONESIA_CITIES } from '../data/cities';
import { playReminderChime, stopAdzanAudio } from '../lib/audioService';
import { getHijriDate } from '../lib/hijri';
import {
  isNativeAndroid,
  requestPrayerNotificationPermission,
  sendTestNativeNotification,
  stopNativeAdzan,
} from '../lib/nativeNotifications';
import {
  CALCULATION_METHOD_INFO,
  PRAYER_LABELS,
  computePrayerSchedule,
  formatCountdown,
  formatPrayerTime,
} from '../lib/prayerEngine';
import type {
  CalculationMethodId,
  PrayerKey,
  PrayerSettings,
} from '../types/ibadah';

interface PrayerQiblaViewProps {
  prayerSettings: PrayerSettings;
  onUpdatePrayerSettings: (patch: Partial<PrayerSettings>) => void;
}

export function PrayerQiblaView({
  prayerSettings,
  onUpdatePrayerSettings,
}: PrayerQiblaViewProps) {
  const [subTab, setSubTab] = useState<'jadwal' | 'kiblat' | 'bulanan' | 'pengaturan'>('jadwal');
  const [now, setNow] = useState(() => new Date());
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [compassActive, setCompassActive] = useState(false);
  const [compassStatus, setCompassStatus] = useState<string | null>(null);
  const [manualBearingPreview, setManualBearingPreview] = useState(0);
  const [adjDrafts, setAdjDrafts] = useState<Partial<Record<PrayerKey, string>>>({});

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const schedule = computePrayerSchedule(prayerSettings, now);
  const hijri = getHijriDate(now);
  const countdown = formatCountdown(schedule.nextPrayerTime, now);

  // Device orientation listener for Qibla compass
  useEffect(() => {
    if (!compassActive) return;
    function onOrientation(ev: DeviceOrientationEvent) {
      const webkitHeading = (ev as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setHeading(webkitHeading);
      } else if (typeof ev.alpha === 'number') {
        setHeading((360 - ev.alpha) % 360);
      }
    }
    window.addEventListener('deviceorientationabsolute', onOrientation as EventListener);
    window.addEventListener('deviceorientation', onOrientation);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrientation as EventListener);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, [compassActive]);

  async function handleEnableCompass() {
    setCompassStatus(null);
    if (compassActive) {
      setCompassActive(false);
      setHeading(null);
      return;
    }
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (DevOrient && typeof DevOrient.requestPermission === 'function') {
      try {
        const res = await DevOrient.requestPermission();
        if (res === 'granted') {
          setCompassActive(true);
        } else {
          setCompassStatus('Izin sensor kompas ditolak. Gunakan slider simulasi arah di bawah.');
        }
      } catch {
        setCompassStatus('Sensor kompas tidak tersedia pada perangkat ini.');
      }
    } else if ('DeviceOrientationEvent' in window) {
      setCompassActive(true);
    } else {
      setCompassStatus('Browser tidak mendukung sensor kompas. Gunakan slider simulasi arah.');
    }
  }

  function handleUseGps() {
    if (!('geolocation' in navigator)) {
      setGpsStatus('Browser tidak mendukung geolokasi.');
      return;
    }
    setGpsStatus('Mengambil koordinat GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onUpdatePrayerSettings({
          locationMode: 'gps',
          customLat: pos.coords.latitude,
          customLng: pos.coords.longitude,
          customCityName: `GPS (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
        });
        setGpsStatus('Lokasi GPS berhasil diperbarui (hanya disimpan di perangkat).');
      },
      () => {
        setGpsStatus('Izin lokasi ditolak atau GPS tidak tersedia. Gunakan pilihan kota manual.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleToggleNotifications() {
    if (!prayerSettings.notificationsEnabled) {
      const granted = await requestPrayerNotificationPermission();
      if (!granted) {
        setGpsStatus('Izin notifikasi belum diberikan.');
        return;
      }
      onUpdatePrayerSettings({ notificationsEnabled: true });
    } else {
      onUpdatePrayerSettings({ notificationsEnabled: false });
    }
  }

  async function handleTestNotification() {
    if (!isNativeAndroid()) {
      playReminderChime(prayerSettings.adzanSound);
    }
    await sendTestNativeNotification(
      'Pengingat Waktu Sholat — Sakinah',
      `Waktu ${PRAYER_LABELS[schedule.nextPrayer]} berikutnya pukul ${formatPrayerTime(
        schedule.nextPrayerTime,
        schedule.timezone
      )} ${schedule.tzLabel} (${schedule.locationName}).`,
      prayerSettings.adzanSound
    );
  }

  async function handleStopAdzan() {
    stopAdzanAudio();
    await stopNativeAdzan();
  }

  // Monthly 30-day schedule
  const monthlyRows = useMemo(() => {
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const d = new Date(year, month, i + 1, 12, 0, 0);
      return {
        day: i + 1,
        date: d,
        hijri: getHijriDate(d),
        schedule: computePrayerSchedule(prayerSettings, d),
      };
    });
  }, [now.getFullYear(), now.getMonth(), prayerSettings]);

  function handleExportCsv() {
    const header = 'Tanggal,Hijriah,Subuh,Syuruq,Dzuhur,Ashar,Maghrib,Isya\n';
    const lines = monthlyRows
      .map((r) => {
        const t = r.schedule.times;
        const tz = r.schedule.timezone;
        return [
          r.date.toLocaleDateString('id-ID'),
          r.hijri.formatted,
          formatPrayerTime(t.fajr, tz),
          formatPrayerTime(t.sunrise, tz),
          formatPrayerTime(t.dhuhr, tz),
          formatPrayerTime(t.asr, tz),
          formatPrayerTime(t.maghrib, tz),
          formatPrayerTime(t.isha, tz),
        ].join(',');
      })
      .join('\n');
    const blob = new Blob([header + lines], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jadwal-sholat-${now.getFullYear()}-${now.getMonth() + 1}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const effectiveHeading = heading ?? manualBearingPreview;
  const relativeQiblaAngle = (schedule.qiblaDegrees - effectiveHeading + 360) % 360;
  const prayerKeys: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const notifPrayerKeys: Exclude<PrayerKey, 'sunrise'>[] = [
    'fajr',
    'dhuhr',
    'asr',
    'maghrib',
    'isha',
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Jadwal Sholat & Arah Kiblat</h1>
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <MapPin className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
          <span className="font-medium">{schedule.locationName}</span>
          <span className="px-2 py-0.5 rounded-lg bg-[var(--bg-surface-soft)] font-semibold">
            {schedule.tzLabel}
          </span>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div role="tablist" aria-label="Bagian Jadwal Sholat" className="flex flex-wrap gap-1.5">
        {(
          [
            ['jadwal', 'Jadwal Hari Ini'],
            ['kiblat', 'Arah Kiblat'],
            ['bulanan', 'Jadwal Bulanan'],
            ['pengaturan', 'Metode & Notifikasi'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={subTab === id}
            onClick={() => setSubTab(id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              subTab === id
                ? 'bg-[var(--brand-primary)] text-[var(--on-brand-primary)]'
                : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Location Quick Switcher */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <label
            htmlFor="prayer-city-select"
            className="text-xs font-semibold text-[var(--text-secondary)]"
          >
            Pilih Kota:
          </label>
          <select
            id="prayer-city-select"
            value={prayerSettings.cityId}
            onChange={(e) =>
              onUpdatePrayerSettings({
                locationMode: 'manual',
                cityId: e.target.value,
              })
            }
            className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm font-medium max-w-full"
          >
            {INDONESIA_CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name} ({city.province}) — {city.tzLabel}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleUseGps}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--brand-primary)] text-[var(--brand-primary)] text-xs font-semibold hover:bg-[var(--bg-accent-soft)] transition"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>Gunakan GPS</span>
          </button>
        </div>

        <button
          type="button"
          aria-pressed={prayerSettings.notificationsEnabled}
          onClick={handleToggleNotifications}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            prayerSettings.notificationsEnabled
              ? 'bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] border border-[var(--brand-primary)]'
              : 'bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
          }`}
        >
          {prayerSettings.notificationsEnabled ? (
            <Bell className="w-3.5 h-3.5" />
          ) : (
            <BellOff className="w-3.5 h-3.5" />
          )}
          <span>
            {prayerSettings.notificationsEnabled ? 'Pengingat Aktif' : 'Aktifkan Pengingat'}
          </span>
        </button>
      </section>

      {gpsStatus && (
        <p className="text-xs px-3 py-2 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]">
          {gpsStatus}
        </p>
      )}

      {/* TAB 1: Today's Schedule */}
      {subTab === 'jadwal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-5 rounded-3xl bg-[var(--brand-hero-bg)] text-[var(--brand-hero-text)] p-6 shadow-lg flex flex-col justify-between">
            <div>
              <p className="text-xs opacity-80">{hijri.formatted}</p>
              <p className="text-sm font-medium mt-1 opacity-90">
                Menuju {PRAYER_LABELS[schedule.nextPrayer]}
              </p>
              <p className="text-4xl sm:text-5xl font-bold tabular-nums mt-2">
                {countdown}
              </p>
              <p className="text-sm mt-2 opacity-90">
                Pukul{' '}
                <strong className="tabular-nums">
                  {formatPrayerTime(schedule.nextPrayerTime, schedule.timezone)}
                </strong>{' '}
                {schedule.tzLabel}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/20 text-xs space-y-1 opacity-90">
              <p>
                Metode: <strong>{CALCULATION_METHOD_INFO[prayerSettings.method].label}</strong>
              </p>
              <p>Arah Kiblat: {schedule.qiblaDegrees.toFixed(1)}° dari Utara sejati</p>
            </div>
          </section>

          <section className="lg:col-span-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] space-y-2.5">
            {prayerKeys.map((key) => {
              const isNext = key === schedule.nextPrayer;
              const isNotifOn =
                key !== 'sunrise' &&
                prayerSettings.notificationsEnabled &&
                prayerSettings.enabledPrayers[key];

              return (
                <div
                  key={key}
                  className={`flex items-center justify-between px-4 py-3.5 rounded-2xl border transition ${
                    isNext
                      ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isNext ? 'bg-[var(--brand-primary)]' : 'bg-[var(--border-strong)]'
                      }`}
                    />
                    <div>
                      <p className="font-semibold text-sm">{PRAYER_LABELS[key]}</p>
                      {isNext && (
                        <p className="text-[11px] text-[var(--brand-primary)] font-medium">
                          Waktu sholat berikutnya
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {key !== 'sunrise' && (
                      <button
                        type="button"
                        aria-pressed={isNotifOn}
                        aria-label={`Notifikasi ${PRAYER_LABELS[key]} (${isNotifOn ? 'aktif' : 'nonaktif'})`}
                        title={
                          prayerSettings.notificationsEnabled
                            ? `Toggle notifikasi ${PRAYER_LABELS[key]}`
                            : 'Klik untuk mengaktifkan pengingat sholat ini'
                        }
                        onClick={async () => {
                          if (!prayerSettings.notificationsEnabled) {
                            const granted = await requestPrayerNotificationPermission();
                            if (!granted) {
                              setGpsStatus('Izin notifikasi belum diberikan.');
                              return;
                            }
                            onUpdatePrayerSettings({
                              notificationsEnabled: true,
                              enabledPrayers: {
                                ...prayerSettings.enabledPrayers,
                                [key]: true,
                              },
                            });
                          } else {
                            onUpdatePrayerSettings({
                              enabledPrayers: {
                                ...prayerSettings.enabledPrayers,
                                [key]: !prayerSettings.enabledPrayers[key],
                              },
                            });
                          }
                        }}
                        className={`p-2 rounded-lg transition ${
                          isNotifOn
                            ? 'text-[var(--brand-primary)] bg-[var(--bg-surface)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {isNotifOn ? (
                          <Bell className="w-4 h-4" />
                        ) : (
                          <BellOff className="w-4 h-4" />
                        )}
                      </button>
                    )}
                    <span className="text-lg font-bold tabular-nums">
                      {formatPrayerTime(schedule.times[key], schedule.timezone)}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      )}

      {/* TAB 2: Qibla Compass */}
      {subTab === 'kiblat' && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="flex flex-col items-center">
              <div className="relative w-64 h-64 rounded-full border-4 border-[var(--border-strong)] bg-[var(--bg-surface-soft)] flex items-center justify-center shadow-inner">
                {/* Cardinal markers */}
                <span className="absolute top-2.5 text-xs font-bold text-[var(--status-error-text)]">U</span>
                <span className="absolute bottom-2.5 text-xs font-bold text-[var(--text-muted)]">S</span>
                <span className="absolute right-3 text-xs font-bold text-[var(--text-muted)]">T</span>
                <span className="absolute left-3 text-xs font-bold text-[var(--text-muted)]">B</span>

                {/* Rotating Qibla Needle */}
                <div
                  className="w-44 h-44 flex items-center justify-center transition-transform duration-300"
                  style={{ transform: `rotate(${relativeQiblaAngle}deg)` }}
                >
                  <div className="relative w-2 h-36 flex flex-col items-center">
                    <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-b-[26px] border-l-transparent border-r-transparent border-b-[var(--brand-primary)]" />
                    <div className="w-1.5 flex-1 bg-[var(--brand-primary)] rounded-b-full" />
                    <div className="w-3.5 h-3.5 rounded-full bg-[var(--brand-gold)] border-2 border-white shadow -mt-16" />
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm font-semibold">
                Sudut Kiblat: <span className="text-[var(--brand-primary)] tabular-nums">{schedule.qiblaDegrees.toFixed(2)}°</span> dari Utara
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {compassActive && heading !== null
                  ? `Sensor kompas aktif (${heading.toFixed(0)}°)`
                  : 'Mode sudut geografis (atau putar kompas di ponsel)'}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--brand-primary)]">
                <Compass className="w-5 h-5" />
                <h2 className="text-lg font-bold">Penunjuk Arah Kiblat</h2>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Untuk wilayah Indonesia, arah kiblat umumnya mengarah ke{' '}
                <strong>Barat Laut (~291°–295° dari Utara sejati)</strong> menuju Ka’bah di
                Masjidil Haram, Makkah (21,4225° LU, 39,8262° BT).
              </p>

              <button
                type="button"
                aria-pressed={compassActive}
                onClick={handleEnableCompass}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-sm font-semibold hover:bg-[var(--brand-primary-hover)] transition"
              >
                <Compass className="w-4 h-4" />
                <span>
                  {compassActive ? 'Matikan Sensor Kompas' : 'Aktifkan Sensor Kompas Perangkat'}
                </span>
              </button>

              {compassStatus && (
                <p className="text-xs text-[var(--status-warning-text)]">{compassStatus}</p>
              )}

              {compassActive && heading === null && !compassStatus && (
                <p className="text-xs text-[var(--text-muted)]">
                  Menunggu pembacaan sensor magnetometer. Jika menggunakan laptop/desktop tanpa
                  sensor kompas, gunakan slider simulasi di bawah.
                </p>
              )}

              {heading === null && (
                <div className="pt-2 space-y-1.5">
                  <label
                    htmlFor="qibla-bearing-slider"
                    className="text-xs font-medium text-[var(--text-secondary)] block"
                  >
                    Simulasi arah menghadap Anda ({manualBearingPreview}°):
                  </label>
                  <input
                    id="qibla-bearing-slider"
                    type="range"
                    min={0}
                    max={359}
                    value={manualBearingPreview}
                    onChange={(e) => setManualBearingPreview(Number(e.target.value))}
                    className="w-full accent-[var(--brand-primary)]"
                  />
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Tip: Pada laptop/desktop tanpa sensor magnetometer, arahkan panah ke ~295°
                    (Barat Laut) menggunakan patokan matahari terbenam.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: Monthly Schedule */}
      {subTab === 'bulanan' && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[var(--brand-primary)]" />
              <h2 className="text-base font-bold">
                Jadwal Sholat Bulan{' '}
                {now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold hover:bg-[var(--bg-surface-soft)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2.5 px-2">Tgl</th>
                  <th className="py-2.5 px-2">Hijriah</th>
                  <th className="py-2.5 px-2">Subuh</th>
                  <th className="py-2.5 px-2">Syuruq</th>
                  <th className="py-2.5 px-2">Dzuhur</th>
                  <th className="py-2.5 px-2">Ashar</th>
                  <th className="py-2.5 px-2">Maghrib</th>
                  <th className="py-2.5 px-2">Isya</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]/60 tabular-nums">
                {monthlyRows.map((row) => {
                  const isToday = row.day === now.getDate();
                  const tz = row.schedule.timezone;
                  return (
                    <tr
                      key={row.day}
                      className={
                        isToday
                          ? 'bg-[var(--bg-accent-soft)] font-semibold text-[var(--brand-primary)]'
                          : ''
                      }
                    >
                      <td className="py-2 px-2">{row.day}</td>
                      <td className="py-2 px-2 whitespace-nowrap">{row.hijri.day} {row.hijri.monthName}</td>
                      <td className="py-2 px-2">{formatPrayerTime(row.schedule.times.fajr, tz)}</td>
                      <td className="py-2 px-2">{formatPrayerTime(row.schedule.times.sunrise, tz)}</td>
                      <td className="py-2 px-2">{formatPrayerTime(row.schedule.times.dhuhr, tz)}</td>
                      <td className="py-2 px-2">{formatPrayerTime(row.schedule.times.asr, tz)}</td>
                      <td className="py-2 px-2">{formatPrayerTime(row.schedule.times.maghrib, tz)}</td>
                      <td className="py-2 px-2">{formatPrayerTime(row.schedule.times.isha, tz)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: Calculation Method, Adjustments & Notification Guide */}
      {subTab === 'pengaturan' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center gap-2 text-[var(--brand-primary)]">
              <SlidersHorizontal className="w-4 h-4" />
              <h2 className="font-bold text-base">Metode Perhitungan & Koreksi Menit</h2>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prayer-method-select"
                className="text-xs font-semibold text-[var(--text-secondary)]"
              >
                Metode Hisab Waktu Sholat
              </label>
              <select
                id="prayer-method-select"
                value={prayerSettings.method}
                onChange={(e) =>
                  onUpdatePrayerSettings({
                    method: e.target.value as CalculationMethodId,
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm"
              >
                {(Object.keys(CALCULATION_METHOD_INFO) as CalculationMethodId[]).map((m) => (
                  <option key={m} value={m}>
                    {CALCULATION_METHOD_INFO[m].label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-[var(--text-muted)]">
                {CALCULATION_METHOD_INFO[prayerSettings.method].detail}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Mazhab Ashar
              </label>
              <div className="flex gap-2">
                {(
                  [
                    ['shafi', 'Syafi’i / Mayoritas RI'],
                    ['hanafi', 'Hanafi'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={prayerSettings.madhab === val}
                    onClick={() => onUpdatePrayerSettings({ madhab: val })}
                    className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold ${
                      prayerSettings.madhab === val
                        ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                        : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Koreksi Menit Manual (± menit)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {prayerKeys.map((k) => (
                  <label
                    key={k}
                    className="flex items-center justify-between px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-xs"
                  >
                    <span>{PRAYER_LABELS[k]}</span>
                    <input
                      type="number"
                      min={-30}
                      max={30}
                      step={1}
                      value={adjDrafts[k] ?? String(prayerSettings.adjustments[k] ?? 0)}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setAdjDrafts((prev) => ({ ...prev, [k]: raw }));
                        if (raw === '' || raw === '-') return;
                        const parsed = Number(raw);
                        if (!Number.isNaN(parsed)) {
                          const clamped = Math.max(-30, Math.min(30, Math.trunc(parsed)));
                          onUpdatePrayerSettings({
                            adjustments: {
                              ...prayerSettings.adjustments,
                              [k]: clamped,
                            },
                          });
                        }
                      }}
                      onBlur={() => {
                        setAdjDrafts((prev) => {
                          const next = { ...prev };
                          delete next[k];
                          return next;
                        });
                      }}
                      className="w-12 text-right bg-transparent font-bold tabular-nums"
                    />
                  </label>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center gap-2 text-[var(--brand-primary)]">
              <Volume2 className="w-4 h-4" />
              <h2 className="font-bold text-base">Notifikasi & Suara Pengingat</h2>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)] block">
                Nada Pengingat
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['chime', 'Nada Lembut'],
                    ['adzan', 'Suara Adzan'],
                    ['silent', 'Hening'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={prayerSettings.adzanSound === val}
                    onClick={() => onUpdatePrayerSettings({ adzanSound: val })}
                    className={`py-2 px-2 rounded-xl border text-xs font-semibold ${
                      prayerSettings.adzanSound === val
                        ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                        : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Aktifkan Pengingat per Waktu:
              </p>
              <div className="flex flex-wrap gap-2">
                {notifPrayerKeys.map((k) => {
                  const active = prayerSettings.enabledPrayers[k];
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onUpdatePrayerSettings({
                          enabledPrayers: {
                            ...prayerSettings.enabledPrayers,
                            [k]: !active,
                          },
                        })
                      }
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {PRAYER_LABELS[k]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleTestNotification}
                className="flex-1 min-w-[200px] py-2.5 px-4 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-xs font-semibold hover:bg-[var(--brand-primary-hover)] transition"
              >
                Uji Notifikasi & Suara Pengingat Sekarang
              </button>
              <button
                type="button"
                onClick={handleStopAdzan}
                className="py-2.5 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-xs font-semibold hover:bg-[var(--border-subtle)]/50 transition"
              >
                Hentikan Adzan
              </button>
            </div>

            <div className="rounded-2xl bg-[var(--bg-surface-soft)] p-3.5 border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-1">
              <p className="font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                Tips Notifikasi Andal di Ponsel
              </p>
              <p>
                1. Pasang aplikasi ke Layar Utama (Install PWA) agar izin notifikasi tetap aktif.
                <br />
                2. Izinkan notifikasi browser saat diminta.
                <br />
                3. Pada Android (Xiaomi/Samsung/Oppo), kecualikan browser/PWA dari mode
                penghemat baterai agresif agar pengingat tidak tertunda.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
