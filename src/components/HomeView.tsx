import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  HandHeart,
  Headphones,
  Heart,
  HeartHandshake,
  MapPin,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DOA_DZIKIR_LIST } from '../data/doaDzikir';
import { formatGregorianId, getHijriDate } from '../lib/hijri';
import {
  PRAYER_LABELS,
  computePrayerSchedule,
  formatCountdown,
  formatPrayerTime,
} from '../lib/prayerEngine';
import type {
  LastRead,
  PrayerKey,
  PrayerSettings,
  TabId,
} from '../types/ibadah';

interface HomeViewProps {
  prayerSettings: PrayerSettings;
  lastRead: LastRead | null;
  favoriteDoaIds: string[];
  onToggleFavoriteDoa: (id: string) => void;
  onNavigate: (tab: TabId) => void;
  onOpenQuranAt: (surahNumber: number, ayahNumber: number) => void;
}

export function HomeView({
  prayerSettings,
  lastRead,
  favoriteDoaIds,
  onToggleFavoriteDoa,
  onNavigate,
  onOpenQuranAt,
}: HomeViewProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const schedule = computePrayerSchedule(prayerSettings, now);
  const hijri = getHijriDate(now);
  const countdown = formatCountdown(schedule.nextPrayerTime, now);

  // Pick a deterministic daily dua based on day-of-year
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const dailyDoa = DOA_DZIKIR_LIST[dayOfYear % DOA_DZIKIR_LIST.length];
  const isDoaFav = favoriteDoaIds.includes(dailyDoa.id);

  const prayerKeys: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

  return (
    <div className="space-y-6">
      {/* Top Spiritual Greeting & Dual Date */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 shadow-[var(--shadow-card)] geo-pattern">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] text-xs font-semibold">
              <Calendar className="w-3.5 h-3.5" />
              <span>{hijri.formatted}</span>
              <span aria-hidden="true">•</span>
              <span className="text-[var(--text-secondary)] font-normal">
                {formatGregorianId(now)}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Assalamu’alaikum, selamat beribadah
            </h1>
            <p className="text-sm text-[var(--text-secondary)] max-w-xl">
              Semua kebutuhan ibadah harian Anda—Mushaf 30 juz, murrotal, jadwal sholat,
              panduan, doa, dan tasbih—tersedia dalam satu ruang yang tenang dan siap offline.
            </p>
          </div>

          {/* Next Prayer Hero Countdown */}
          <div className="rounded-2xl bg-[var(--brand-hero-bg)] text-[var(--brand-hero-text)] p-5 sm:min-w-[290px] shadow-md">
            <div className="flex items-center justify-between text-xs opacity-90">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {schedule.locationName}
              </span>
              <span className="font-semibold">{schedule.tzLabel}</span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider opacity-80">
                  Menuju {PRAYER_LABELS[schedule.nextPrayer]}
                </p>
                <p className="text-3xl font-bold tabular-nums mt-0.5">{countdown}</p>
              </div>
              <div className="text-right">
                <p className="text-xs opacity-80">Pukul</p>
                <p className="text-xl font-bold tabular-nums">
                  {formatPrayerTime(schedule.nextPrayerTime, schedule.timezone)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sholat')}
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
            >
              <span>Lihat Jadwal & Arah Kiblat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Today's 6 Prayer Time Strip */}
        <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {prayerKeys.map((key) => {
            const isNext = key === schedule.nextPrayer;
            return (
              <div
                key={key}
                className={`rounded-xl px-3 py-2.5 border transition ${
                  isNext
                    ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/70'
                }`}
              >
                <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {PRAYER_LABELS[key]}
                </p>
                <p
                  className={`text-base font-bold tabular-nums mt-0.5 ${
                    isNext ? 'text-[var(--brand-primary)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {formatPrayerTime(schedule.times[key], schedule.timezone)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Bento Grid: Continue Reading + Daily Dua */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Continue Reading Card */}
        <article className="lg:col-span-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)]">
                <BookOpen className="w-4 h-4" />
                Lanjutkan Bacaan Al-Qur’an
              </span>
              {lastRead && (
                <span className="text-xs text-[var(--text-muted)]">
                  Juz {lastRead.juz} • Hal. {lastRead.page}
                </span>
              )}
            </div>

            {lastRead ? (
              <div className="mt-4">
                <h2 className="text-2xl font-bold">{lastRead.surahName}</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Terakhir dibaca: Surah ke-{lastRead.surahNumber}, Ayat {lastRead.ayahNumber}
                </p>
              </div>
            ) : (
              <div className="mt-4">
                <h2 className="text-xl font-bold">Mulai Membaca Mushaf</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Buka Al-Qur’an 30 juz lengkap dengan teks Utsmani, terjemah Kemenag RI, dan
                  audio murrotal.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                onOpenQuranAt(lastRead?.surahNumber ?? 1, lastRead?.ayahNumber ?? 1)
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-sm font-semibold hover:bg-[var(--brand-primary-hover)] transition"
            >
              <span>{lastRead ? 'Lanjut Baca' : 'Buka Al-Fatihah'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenQuranAt(36, 1)}
              className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] text-sm font-medium hover:bg-[var(--bg-surface-soft)] transition"
            >
              Yasin
            </button>
            <button
              type="button"
              onClick={() => onOpenQuranAt(18, 1)}
              className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] text-sm font-medium hover:bg-[var(--bg-surface-soft)] transition"
            >
              Al-Kahfi
            </button>
          </div>
        </article>

        {/* Daily Dua Card */}
        <article className="lg:col-span-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-gold-text)]">
                <HeartHandshake className="w-4 h-4" />
                Doa Hari Ini
              </span>
              <button
                type="button"
                onClick={() => onToggleFavoriteDoa(dailyDoa.id)}
                aria-pressed={isDoaFav}
                aria-label={isDoaFav ? 'Hapus dari favorit' : 'Simpan ke favorit'}
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border transition ${
                  isDoaFav
                    ? 'border-[var(--fav-border)] bg-[var(--fav-bg)] text-[var(--fav-text)] font-semibold'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isDoaFav ? 'fill-current' : ''}`} />
                <span>{isDoaFav ? 'Tersimpan' : 'Favorit'}</span>
              </button>
            </div>
            <h2 className="text-lg font-bold mt-2">{dailyDoa.title}</h2>
            <p className="font-arabic text-2xl sm:text-[26px] leading-[2.1] text-right mt-3 text-[var(--text-primary)]">
              {dailyDoa.arabic}
            </p>
            <p className="text-xs italic text-[var(--brand-primary)] mt-2">{dailyDoa.latin}</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1.5">{dailyDoa.translation}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Sumber: {dailyDoa.source}</span>
            <button
              type="button"
              onClick={() => onNavigate('doa')}
              className="font-semibold text-[var(--brand-primary)] hover:underline inline-flex items-center gap-1"
            >
              <span>Jelajahi Semua Doa & Dzikir</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>
      </div>

      {/* Quick Shortcuts Grid */}
      <section aria-label="Akses Cepat Modul">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
          Akses Cepat Ibadah
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              title: 'Mushaf & Murrotal',
              desc: '30 Juz + Audio Offline',
              icon: Headphones,
              tab: 'quran' as TabId,
            },
            {
              title: 'Arah Kiblat',
              desc: `${schedule.qiblaDegrees.toFixed(1)}° dari Utara`,
              icon: Compass,
              tab: 'sholat' as TabId,
            },
            {
              title: 'Panduan Ibadah',
              desc: 'Wudhu, Sholat, Puasa, Zakat',
              icon: BookOpen,
              tab: 'panduan' as TabId,
            },
            {
              title: 'Tasbih & Kalender',
              desc: 'Dzikir Digital & Hijriah',
              icon: HandHeart,
              tab: 'fitur' as TabId,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => onNavigate(item.tab)}
                className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--brand-primary)] hover:shadow-sm transition group"
              >
                <div className="w-9 h-9 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] flex items-center justify-center mb-3 group-hover:scale-105 transition">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="font-semibold text-sm">{item.title}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
