import { Capacitor } from '@capacitor/core';
import {
  BookMarked,
  BookOpen,
  Clock,
  HandHeart,
  HeartHandshake,
  Home,
  MapPin,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DoaDzikirView } from './components/DoaDzikirView';
import { FeaturesView } from './components/FeaturesView';
import { HomeView } from './components/HomeView';
import {
  MurrotalPlayerBar,
  type MurrotalPlaybackState,
} from './components/MurrotalPlayerBar';
import { PanduanView } from './components/PanduanView';
import { PrayerQiblaView } from './components/PrayerQiblaView';
import { QuranView } from './components/QuranView';
import { SettingsDialog } from './components/SettingsDialog';
import { playReminderChime } from './lib/audioService';
import { getTranslations } from './lib/i18n';
import { syncNativePrayerNotifications } from './lib/nativeNotifications';
import {
  PRAYER_LABELS,
  computePrayerSchedule,
  formatCountdown,
  formatPrayerTime,
} from './lib/prayerEngine';
import { loadSurahList } from './lib/quranData';
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_PRAYER_SETTINGS,
  getAllBookmarks,
  getKV,
  removeBookmark,
  saveBookmark,
  setKV,
} from './lib/storage';
import { runViewTransition } from './lib/viewTransition';
import type {
  AppSettings,
  LastRead,
  PrayerKey,
  PrayerSettings,
  QuranBookmark,
  SurahMeta,
  TabId,
  TasbihHistoryEntry,
} from './types/ibadah';

function SidebarPrayerMini({
  prayerSettings,
  collapsed,
  onOpenSholat,
}: {
  prayerSettings: PrayerSettings;
  collapsed: boolean;
  onOpenSholat: () => void;
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const schedule = computePrayerSchedule(prayerSettings, now);
  const nextLabel = PRAYER_LABELS[schedule.nextPrayer];
  const nextTime = formatPrayerTime(schedule.nextPrayerTime, schedule.timezone);
  const countdown = formatCountdown(schedule.nextPrayerTime, now);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onOpenSholat}
        title={`${nextLabel} ${nextTime} ${schedule.tzLabel} (-${countdown})`}
        className="w-full flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] hover:brightness-95 transition"
      >
        <Clock className="w-4 h-4" />
        <span className="text-[10px] font-bold tabular-nums mt-1">{nextTime}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpenSholat}
      className="w-full text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-accent-soft)]/70 p-3.5 hover:border-[var(--brand-primary)] transition"
    >
      <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1 truncate">
          <MapPin className="w-3 h-3 text-[var(--brand-primary)] shrink-0" />
          <span className="truncate">{schedule.locationName}</span>
        </span>
        <span className="font-semibold shrink-0 ml-1">{schedule.tzLabel}</span>
      </div>
      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-[var(--brand-primary)]">
            Menuju {nextLabel}
          </p>
          <p className="text-base font-bold tabular-nums leading-tight">
            {countdown}
          </p>
        </div>
        <span className="text-sm font-bold tabular-nums text-[var(--brand-primary)]">
          {nextTime}
        </span>
      </div>
    </button>
  );
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('beranda');
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [surahsError, setSurahsError] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Persisted states
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [prayerSettings, setPrayerSettings] = useState<PrayerSettings>(
    DEFAULT_PRAYER_SETTINGS
  );
  const [lastRead, setLastRead] = useState<LastRead | null>(null);
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);
  const [favoritePanduanIds, setFavoritePanduanIds] = useState<string[]>([]);
  const [favoriteDoaIds, setFavoriteDoaIds] = useState<string[]>([]);
  const [completedPanduanSteps, setCompletedPanduanSteps] = useState<Record<string, boolean>>({});
  const [dzikirProgress, setDzikirProgress] = useState<Record<string, number>>({});
  const [tasbihCount, setTasbihCount] = useState(0);
  const [tasbihPresetId, setTasbihPresetId] = useState('subhanallah');
  const [tasbihHistory, setTasbihHistory] = useState<TasbihHistoryEntry[]>([]);

  // Quran target jump & Murrotal audio state
  const [quranTarget, setQuranTarget] = useState<{ surah: number; ayah: number }>({
    surah: 1,
    ayah: 1,
  });
  const [playback, setPlayback] = useState<MurrotalPlaybackState | null>(null);

  const settingsDialogRef = useRef<HTMLDialogElement | null>(null);
  const lastNotifiedPrayerRef = useRef<string>('');

  const hydrateState = useCallback(async () => {
    const [
      loadedSettings,
      loadedPrayer,
      loadedLastRead,
      loadedBookmarks,
      loadedFavPanduan,
      loadedFavDoa,
      loadedCompletedSteps,
      loadedDzikirProgress,
      loadedTasbihCount,
      loadedTasbihPreset,
      loadedTasbihHistory,
    ] = await Promise.all([
      getKV<AppSettings>('settings', DEFAULT_APP_SETTINGS),
      getKV<PrayerSettings>('prayerSettings', DEFAULT_PRAYER_SETTINGS),
      getKV<LastRead | null>('lastRead', null),
      getAllBookmarks(),
      getKV<string[]>('favoritePanduanIds', []),
      getKV<string[]>('favoriteDoaIds', []),
      getKV<Record<string, boolean>>('completedPanduanSteps', {}),
      getKV<Record<string, number>>('dzikirProgress', {}),
      getKV<number>('tasbihCount', 0),
      getKV<string>('tasbihPresetId', 'subhanallah'),
      getKV<TasbihHistoryEntry[]>('tasbihHistory', []),
    ]);

    setSettings({ ...DEFAULT_APP_SETTINGS, ...loadedSettings });
    setPrayerSettings({ ...DEFAULT_PRAYER_SETTINGS, ...loadedPrayer });
    setLastRead(loadedLastRead);
    setBookmarks(loadedBookmarks);
    setFavoritePanduanIds(loadedFavPanduan);
    setFavoriteDoaIds(loadedFavDoa);
    setCompletedPanduanSteps(loadedCompletedSteps);
    setDzikirProgress(loadedDzikirProgress);
    setTasbihCount(loadedTasbihCount);
    setTasbihPresetId(loadedTasbihPreset);
    setTasbihHistory(loadedTasbihHistory);
    if (loadedLastRead) {
      setQuranTarget({
        surah: loadedLastRead.surahNumber,
        ayah: loadedLastRead.ayahNumber,
      });
    }
  }, []);

  const fetchSurahs = useCallback(() => {
    setSurahsError(null);
    loadSurahList()
      .then(setSurahs)
      .catch((err) => {
        setSurahsError(
          err instanceof Error ? err.message : 'Gagal memuat daftar surah.'
        );
      });
  }, []);

  useEffect(() => {
    hydrateState();
    fetchSurahs();
  }, [hydrateState, fetchSurahs]);

  // Online / Offline status listener
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Theme application (light / dark / system)
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    function applyTheme() {
      const dark =
        settings.theme === 'dark' ||
        (settings.theme === 'system' && mq.matches);
      root.classList.toggle('dark', dark);
    }

    applyTheme();
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Sync native Android scheduled notifications when prayer settings change
  useEffect(() => {
    syncNativePrayerNotifications(prayerSettings);
  }, [prayerSettings]);

  // Prayer time notification checker (Web/PWA only; Android native uses AlarmManager + AdzanPlayerService)
  useEffect(() => {
    if (!prayerSettings.notificationsEnabled || Capacitor.isNativePlatform()) return;
    const keys: Exclude<PrayerKey, 'sunrise'>[] = [
      'fajr',
      'dhuhr',
      'asr',
      'maghrib',
      'isha',
    ];

    const id = window.setInterval(() => {
      const now = new Date();
      const sched = computePrayerSchedule(prayerSettings, now);
      const nowHm = formatPrayerTime(now, sched.timezone);
      const dayKey = now.toISOString().slice(0, 10);

      for (const k of keys) {
        if (!prayerSettings.enabledPrayers[k]) continue;
        const targetHm = formatPrayerTime(sched.times[k], sched.timezone);
        const dedupeKey = `${dayKey}:${k}:${targetHm}`;
        if (nowHm === targetHm && lastNotifiedPrayerRef.current !== dedupeKey) {
          lastNotifiedPrayerRef.current = dedupeKey;
          playReminderChime(prayerSettings.adzanSound);
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`Waktu ${PRAYER_LABELS[k]} Telah Tiba`, {
              body: `Pukul ${targetHm} ${sched.tzLabel} — ${sched.locationName}`,
              icon: '/favicon.svg',
            });
          }
        }
      }
    }, 15000);

    return () => window.clearInterval(id);
  }, [prayerSettings]);

  function switchTab(next: TabId) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    runViewTransition(() => {
      setActiveTab(next);
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  function handleUpdateSettings(patch: Partial<AppSettings>) {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      setKV('settings', next);
      return next;
    });
  }

  function handleUpdatePrayerSettings(patch: Partial<PrayerSettings>) {
    setPrayerSettings((prev) => {
      const next = { ...prev, ...patch };
      setKV('prayerSettings', next);
      return next;
    });
  }

  function handleSaveLastRead(lr: LastRead) {
    setLastRead(lr);
    setKV('lastRead', lr);
  }

  async function handleToggleBookmark(bm: QuranBookmark) {
    const exists = bookmarks.some((b) => b.id === bm.id);
    if (exists) {
      await removeBookmark(bm.id);
      setBookmarks((prev) => prev.filter((b) => b.id !== bm.id));
    } else {
      await saveBookmark(bm);
      setBookmarks((prev) => [bm, ...prev]);
    }
  }

  function handleToggleFavoritePanduan(id: string) {
    setFavoritePanduanIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      setKV('favoritePanduanIds', next);
      return next;
    });
  }

  function handleToggleFavoriteDoa(id: string) {
    setFavoriteDoaIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      setKV('favoriteDoaIds', next);
      return next;
    });
  }

  function handleTogglePanduanStep(key: string) {
    setCompletedPanduanSteps((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      setKV('completedPanduanSteps', next);
      return next;
    });
  }

  function handleUpdateDzikirProgress(id: string, nextVal: number) {
    setDzikirProgress((prev) => {
      const next = { ...prev, [id]: nextVal };
      setKV('dzikirProgress', next);
      return next;
    });
  }

  function handleUpdateTasbih(
    count: number,
    presetId: string,
    history?: TasbihHistoryEntry[]
  ) {
    setTasbihCount(count);
    setTasbihPresetId(presetId);
    setKV('tasbihCount', count);
    setKV('tasbihPresetId', presetId);
    if (history) {
      setTasbihHistory(history);
      setKV('tasbihHistory', history);
    }
  }

  function handleOpenQuranAt(surahNumber: number, ayahNumber: number) {
    setQuranTarget({ surah: surahNumber, ayah: ayahNumber });
    switchTab('quran');
  }

  const t = getTranslations(settings.language);
  const isDarkEffective =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const navItems: { id: TabId; label: string; icon: typeof Home }[] = [
    { id: 'beranda', label: t.nav.beranda, icon: Home },
    { id: 'quran', label: t.nav.quran, icon: BookOpen },
    { id: 'sholat', label: t.nav.sholat, icon: Clock },
    { id: 'panduan', label: t.nav.panduan, icon: BookMarked },
    { id: 'doa', label: t.nav.doa, icon: HeartHandshake },
    { id: 'fitur', label: t.nav.fitur, icon: HandHeart },
  ];

  return (
    <div
      className={`min-h-dvh flex flex-col md:flex-row ${
        playback ? 'pb-56 md:pb-0' : 'pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0'
      }`}
    >
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        aria-label="Sidebar Navigasi Utama"
        className={`hidden md:flex flex-col sticky top-0 h-dvh shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md transition-[width] duration-200 z-30 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {/* Brand & Collapse Toggle */}
        <div
          className={`h-16 flex items-center border-b border-[var(--border-subtle)] px-3.5 ${
            sidebarCollapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => switchTab('beranda')}
              className="flex items-center gap-2.5 text-left min-w-0"
            >
              <img
                src="/favicon.svg"
                alt="Logo Sakinah"
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg shrink-0"
              />
              <div className="min-w-0">
                <span className="font-bold text-base tracking-tight block leading-none">
                  {t.appName}
                </span>
                <span className="text-[11px] text-[var(--text-muted)] block mt-0.5 truncate">
                  {t.tagline}
                </span>
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
            title={sidebarCollapsed ? 'Perluas sidebar' : 'Mode ringkas sidebar'}
            className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] shrink-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Navigasi Utama" className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 rounded-xl text-sm font-semibold transition ${
                  sidebarCollapsed ? 'justify-center px-2 py-2.5' : 'px-3.5 py-2.5'
                } ${
                  active
                    ? 'bg-[var(--brand-primary)] text-[var(--on-brand-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom Mini Prayer Card + Status + Theme + Settings */}
        <div className="p-3 border-t border-[var(--border-subtle)] space-y-2.5">
          <SidebarPrayerMini
            prayerSettings={prayerSettings}
            collapsed={sidebarCollapsed}
            onOpenSholat={() => switchTab('sholat')}
          />

          <div
            className={`flex items-center gap-1.5 ${
              sidebarCollapsed ? 'flex-col' : 'justify-between'
            }`}
          >
            <span
              title={
                isOnline
                  ? 'Terhubung ke internet (data utama siap offline)'
                  : 'Mode offline aktif'
              }
              className={`inline-flex items-center gap-1.5 rounded-xl text-[11px] font-semibold ${
                sidebarCollapsed ? 'p-2' : 'px-2.5 py-1.5'
              } ${
                isOnline
                  ? 'bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                  : 'bg-[var(--brand-gold-soft)] text-[var(--brand-gold-text)]'
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {!sidebarCollapsed && (
                <span>{isOnline ? t.offlineReady : t.offlineBadge}</span>
              )}
            </span>

            <div className={`flex items-center gap-1 ${sidebarCollapsed ? 'flex-col' : ''}`}>
              <button
                type="button"
                aria-label="Ganti Tema Gelap/Terang"
                title={isDarkEffective ? 'Mode Terang' : 'Mode Gelap'}
                onClick={() =>
                  handleUpdateSettings({
                    theme: isDarkEffective ? 'light' : 'dark',
                  })
                }
                className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
              >
                {isDarkEffective ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                aria-label="Pengaturan"
                title="Pengaturan & Cadangan"
                onClick={() => settingsDialogRef.current?.showModal()}
                className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Top Header */}
      <header className="md:hidden sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
        <div className="px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => switchTab('beranda')}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src="/favicon.svg"
              alt="Logo Sakinah"
              width={30}
              height={30}
              className="w-7.5 h-7.5 rounded-lg shrink-0"
            />
            <div>
              <span className="font-bold text-sm tracking-tight block leading-none">
                {t.appName}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">
                {t.tagline}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <span
              title={isOnline ? t.offlineReady : t.offlineBadge}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold ${
                isOnline
                  ? 'bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                  : 'bg-[var(--brand-gold-soft)] text-[var(--brand-gold-text)]'
              }`}
            >
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span className="hidden xs:inline">
                {isOnline ? t.offlineReady : t.offlineBadge}
              </span>
            </span>

            <button
              type="button"
              aria-label="Ganti Tema Gelap/Terang"
              onClick={() =>
                handleUpdateSettings({
                  theme: isDarkEffective ? 'light' : 'dark',
                })
              }
              className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
            >
              {isDarkEffective ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              aria-label="Pengaturan"
              onClick={() => settingsDialogRef.current?.showModal()}
              className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 min-w-0 max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 ${
          playback ? 'md:pb-44' : 'md:pb-12'
        }`}
      >
        {activeTab === 'beranda' && (
          <HomeView
            prayerSettings={prayerSettings}
            lastRead={lastRead}
            favoriteDoaIds={favoriteDoaIds}
            onToggleFavoriteDoa={handleToggleFavoriteDoa}
            onNavigate={switchTab}
            onOpenQuranAt={handleOpenQuranAt}
          />
        )}

        {activeTab === 'quran' && (
          <QuranView
            surahs={surahs}
            surahsError={surahsError}
            onRetrySurahs={fetchSurahs}
            initialSurah={quranTarget.surah}
            initialAyah={quranTarget.ayah}
            settings={settings}
            lastRead={lastRead}
            bookmarks={bookmarks}
            playback={playback}
            onUpdateSettings={handleUpdateSettings}
            onSaveLastRead={handleSaveLastRead}
            onToggleBookmark={handleToggleBookmark}
            onStartPlayback={setPlayback}
          />
        )}

        {activeTab === 'sholat' && (
          <PrayerQiblaView
            prayerSettings={prayerSettings}
            onUpdatePrayerSettings={handleUpdatePrayerSettings}
          />
        )}

        {activeTab === 'panduan' && (
          <PanduanView
            favoritePanduanIds={favoritePanduanIds}
            completedSteps={completedPanduanSteps}
            onToggleFavoritePanduan={handleToggleFavoritePanduan}
            onToggleStep={handleTogglePanduanStep}
          />
        )}

        {activeTab === 'doa' && (
          <DoaDzikirView
            favoriteDoaIds={favoriteDoaIds}
            dzikirProgress={dzikirProgress}
            onToggleFavoriteDoa={handleToggleFavoriteDoa}
            onUpdateDzikirProgress={handleUpdateDzikirProgress}
          />
        )}

        {activeTab === 'fitur' && (
          <FeaturesView
            tasbihCount={tasbihCount}
            tasbihPresetId={tasbihPresetId}
            tasbihHistory={tasbihHistory}
            onUpdateTasbih={handleUpdateTasbih}
          />
        )}
      </main>

      {/* Persistent Murrotal Audio Bar */}
      <MurrotalPlayerBar
        playback={playback}
        qariId={settings.qariId}
        surahs={surahs}
        onChangeQari={(qariId) => handleUpdateSettings({ qariId })}
        onUpdatePlayback={setPlayback}
      />

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md grid grid-cols-6 px-1 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => switchTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold transition ${
                active
                  ? 'text-[var(--brand-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className={`w-4 h-4 mb-0.5 ${active ? 'scale-110' : ''}`} />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Settings & Backup Dialog */}
      <SettingsDialog
        dialogRef={settingsDialogRef}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onDataImported={hydrateState}
      />
    </div>
  );
}

export default App;
