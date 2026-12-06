import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  ListFilter,
  Loader2,
  MapPin,
  Minus,
  Play,
  Plus,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { QARI_LIST } from '../data/qaris';
import { downloadSurahAudioOffline } from '../lib/audioService';
import {
  loadNavIndex,
  loadSearchIndex,
  loadSurahData,
  type NavIndex,
} from '../lib/quranData';
import {
  deleteDownloadedSurah,
  getDownloadedSurahKeys,
} from '../lib/storage';
import type {
  AppSettings,
  LastRead,
  QuranBookmark,
  QuranSearchEntry,
  SurahData,
  SurahMeta,
} from '../types/ibadah';
import type { MurrotalPlaybackState } from './MurrotalPlayerBar';

interface QuranViewProps {
  surahs: SurahMeta[];
  surahsError?: string | null;
  onRetrySurahs?: () => void;
  initialSurah: number;
  initialAyah: number;
  settings: AppSettings;
  lastRead: LastRead | null;
  bookmarks: QuranBookmark[];
  playback: MurrotalPlaybackState | null;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSaveLastRead: (lr: LastRead) => void;
  onToggleBookmark: (bm: QuranBookmark) => void;
  onStartPlayback: (state: MurrotalPlaybackState) => void;
}

export function QuranView({
  surahs,
  surahsError,
  onRetrySurahs,
  initialSurah,
  initialAyah,
  settings,
  lastRead,
  bookmarks,
  playback,
  onUpdateSettings,
  onSaveLastRead,
  onToggleBookmark,
  onStartPlayback,
}: QuranViewProps) {
  const [activeSurahNum, setActiveSurahNum] = useState(initialSurah);
  const [targetAyah, setTargetAyah] = useState<number | null>(initialAyah);
  const [surahData, setSurahData] = useState<SurahData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [navIndex, setNavIndex] = useState<NavIndex | null>(null);
  const [navError, setNavError] = useState<string | null>(null);
  const [navMode, setNavMode] = useState<'surah' | 'juz' | 'page' | 'bookmark' | 'search'>('surah');
  const [surahQuery, setSurahQuery] = useState('');
  const [ayahSearchQuery, setAyahSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<QuranSearchEntry[]>([]);
  const [searchingAyah, setSearchingAyah] = useState(false);
  const [hasSearchedAyah, setHasSearchedAyah] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [expandedTafsir, setExpandedTafsir] = useState<Record<number, boolean>>({});
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);
  const [confirmDeleteAudio, setConfirmDeleteAudio] = useState(false);

  // Offline audio download state
  const [downloadedCounts, setDownloadedCounts] = useState<Record<number, number>>({});
  const [downloadingSurah, setDownloadingSurah] = useState<number | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<{ done: number; total: number } | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const downloadAbortRef = useRef<AbortController | null>(null);

  const navDialogRef = useRef<HTMLDialogElement | null>(null);
  const ayahRefs = useRef<Record<number, HTMLElement | null>>({});

  // Sync external navigation jump (e.g., from Home "Continue Reading")
  useEffect(() => {
    setActiveSurahNum(initialSurah);
    setTargetAyah(initialAyah);
  }, [initialSurah, initialAyah]);

  // Load current surah JSON (< 50ms from precache/static)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setExpandedTafsir({});
    setConfirmDeleteAudio(false);

    loadSurahData(activeSurahNum)
      .then((data) => {
        if (!cancelled) {
          setSurahData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Gagal memuat surah.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeSurahNum, reloadNonce]);

  // Load Juz & Page nav index once
  useEffect(() => {
    loadNavIndex()
      .then((idx) => {
        setNavIndex(idx);
        setNavError(null);
      })
      .catch((err) => {
        setNavError(
          err instanceof Error ? err.message : 'Gagal memuat indeks Juz & Halaman.'
        );
      });
  }, []);

  // Refresh offline audio cache counts when qari changes
  useEffect(() => {
    getDownloadedSurahKeys(settings.qariId).then(setDownloadedCounts);
  }, [settings.qariId, downloadingSurah]);

  const scrollBehavior = (): ScrollBehavior =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  // Auto-scroll to targetAyah after surah loads
  useEffect(() => {
    if (!loading && surahData && targetAyah) {
      const el = ayahRefs.current[targetAyah];
      if (el) {
        requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
        });
      }
      setTargetAyah(null);
    }
  }, [loading, surahData, targetAyah]);

  // Auto-scroll & highlight active playing ayah (M-03)
  useEffect(() => {
    if (
      playback &&
      playback.isPlaying &&
      playback.mode === 'ayah' &&
      playback.surahNumber === activeSurahNum
    ) {
      const el = ayahRefs.current[playback.ayahNumber];
      el?.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
    }
  }, [playback?.surahNumber, playback?.ayahNumber, playback?.isPlaying, activeSurahNum]);

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.nameLatin.toLowerCase().includes(q) ||
        s.meaningId.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [surahs, surahQuery]);

  const activeQari = QARI_LIST.find((q) => q.id === settings.qariId) ?? QARI_LIST[0];
  const isCurrentSurahDownloaded =
    surahData != null &&
    (downloadedCounts[activeSurahNum] ?? 0) >= surahData.meta.ayahCount;

  function openNavigator(mode: 'surah' | 'juz' | 'page' | 'bookmark' | 'search') {
    setNavMode(mode);
    navDialogRef.current?.showModal();
  }

  function jumpTo(surahNumber: number, ayahNumber = 1) {
    setActiveSurahNum(surahNumber);
    setTargetAyah(ayahNumber);
    navDialogRef.current?.close();
  }

  async function handleRunAyahSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = ayahSearchQuery.trim().toLowerCase();
    setSearchError(null);
    if (q.length < 2) {
      setHasSearchedAyah(false);
      setSearchResults([]);
      setSearchError('Masukkan minimal 2 huruf untuk mencari ayat.');
      return;
    }
    setSearchingAyah(true);
    setHasSearchedAyah(true);
    try {
      const idx = await loadSearchIndex();
      const matches: QuranSearchEntry[] = [];
      for (const item of idx) {
        if (
          item.tr.toLowerCase().includes(q) ||
          item.lt.toLowerCase().includes(q) ||
          item.sn.toLowerCase().includes(q)
        ) {
          matches.push(item);
          if (matches.length >= 60) break;
        }
      }
      setSearchResults(matches);
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : 'Gagal memuat indeks pencarian.'
      );
    } finally {
      setSearchingAyah(false);
    }
  }

  async function handleDownloadCurrentSurah() {
    if (!surahData) return;
    setDownloadError(null);
    setDownloadingSurah(activeSurahNum);
    setDownloadProgress({ done: 0, total: surahData.meta.ayahCount });
    const controller = new AbortController();
    downloadAbortRef.current = controller;

    try {
      await downloadSurahAudioOffline(
        activeQari,
        activeSurahNum,
        surahData.meta.ayahCount,
        (done, total) => setDownloadProgress({ done, total }),
        controller.signal
      );
      const counts = await getDownloadedSurahKeys(activeQari.id);
      setDownloadedCounts(counts);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setDownloadError(
          err instanceof Error
            ? err.message
            : 'Gagal mengunduh audio. Periksa koneksi internet Anda.'
        );
      }
    } finally {
      setDownloadingSurah(null);
      setDownloadProgress(null);
      downloadAbortRef.current = null;
    }
  }

  async function handleDeleteSurahAudio() {
    await deleteDownloadedSurah(activeQari.id, activeSurahNum);
    const counts = await getDownloadedSurahKeys(activeQari.id);
    setDownloadedCounts(counts);
    setConfirmDeleteAudio(false);
  }

  function handleCopyAyah(ayahNum: number, arabic: string, translation: string) {
    const text = `${arabic}\n\n"${translation}"\n(QS. ${surahData?.meta.nameLatin ?? activeSurahNum}: ${ayahNum})`;
    if (!navigator.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedAyah(ayahNum);
        window.setTimeout(() => setCopiedAyah(null), 1800);
      })
      .catch(() => {});
  }

  return (
    <div className="space-y-4">
      {/* Top Reader Control Bar */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-3 sm:p-4 shadow-[var(--shadow-card)] sticky top-[60px] md:top-4 z-20 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Surah / Juz / Page Picker Trigger */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => openNavigator('surah')}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-xs sm:text-sm font-semibold hover:bg-[var(--brand-primary-hover)] transition"
            >
              <ListFilter className="w-4 h-4" />
              <span>
                {surahData
                  ? `${surahData.meta.number}. ${surahData.meta.nameLatin}`
                  : `Surah ${activeSurahNum}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openNavigator('juz')}
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold hover:bg-[var(--bg-surface-soft)] transition"
            >
              Juz {surahData?.meta.juzStart ?? 1}
            </button>

            <button
              type="button"
              onClick={() => openNavigator('page')}
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold hover:bg-[var(--bg-surface-soft)] transition"
            >
              Hal. {surahData?.meta.pageStart ?? 1}
            </button>
          </div>

          {/* Search, Bookmarks & Quick Display Toggles */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => openNavigator('search')}
              aria-label="Cari Ayat"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-medium hover:bg-[var(--bg-surface-soft)]"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cari Ayat</span>
            </button>

            <button
              type="button"
              onClick={() => openNavigator('bookmark')}
              aria-label={`Daftar Bookmark (${bookmarks.length} tersimpan)`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-medium hover:bg-[var(--bg-surface-soft)]"
            >
              <Bookmark className="w-3.5 h-3.5 text-[var(--brand-gold-text)]" />
              <span>{bookmarks.length}</span>
            </button>

            <button
              type="button"
              aria-pressed={settings.showTranslation}
              onClick={() =>
                onUpdateSettings({ showTranslation: !settings.showTranslation })
              }
              title="Tampilkan/Sembunyikan Terjemah"
              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-medium transition ${
                settings.showTranslation
                  ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {settings.showTranslation ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>Terjemah</span>
            </button>

            <button
              type="button"
              aria-pressed={settings.showTransliteration}
              onClick={() =>
                onUpdateSettings({
                  showTransliteration: !settings.showTransliteration,
                })
              }
              className={`px-2.5 py-2 rounded-xl border text-xs font-medium transition ${
                settings.showTransliteration
                  ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              Latin
            </button>

            <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] overflow-hidden">
              <button
                type="button"
                aria-label="Perkecil huruf Arab"
                onClick={() =>
                  onUpdateSettings({
                    arabicFontSize: Math.max(22, settings.arabicFontSize - 2),
                  })
                }
                className="p-2 hover:bg-[var(--bg-surface-soft)]"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs tabular-nums text-[var(--text-secondary)]">
                {settings.arabicFontSize}px
              </span>
              <button
                type="button"
                aria-label="Perbesar huruf Arab"
                onClick={() =>
                  onUpdateSettings({
                    arabicFontSize: Math.min(48, settings.arabicFontSize + 2),
                  })
                }
                className="p-2 hover:bg-[var(--bg-surface-soft)]"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Surah Header Banner + Murrotal & Offline Download */}
      {surahData && !loading && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] geo-pattern">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span>Surah ke-{surahData.meta.number}</span>
                <span>•</span>
                <span>{surahData.meta.revelationPlace}</span>
                <span>•</span>
                <span>{surahData.meta.ayahCount} Ayat</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3 mt-1">
                <h1 className="text-2xl sm:text-3xl font-bold">
                  {surahData.meta.nameLatin}
                </h1>
                <span className="font-arabic text-3xl text-[var(--brand-primary)]">
                  {surahData.meta.nameArabic}
                </span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                Artinya: “{surahData.meta.meaningId}”
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onStartPlayback({
                    isPlaying: true,
                    mode: 'ayah',
                    surahNumber: surahData.meta.number,
                    ayahNumber: 1,
                    ayahCount: surahData.meta.ayahCount,
                    surahName: surahData.meta.nameLatin,
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-xs font-semibold hover:bg-[var(--brand-primary-hover)] transition"
              >
                <Volume2 className="w-4 h-4" />
                <span>Putar Murrotal</span>
              </button>

              {downloadingSurah === activeSurahNum ? (
                <button
                  type="button"
                  onClick={() => downloadAbortRef.current?.abort()}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] text-xs font-semibold"
                >
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>
                    Mengunduh {downloadProgress?.done ?? 0}/{downloadProgress?.total ?? 0} (Batal)
                  </span>
                </button>
              ) : isCurrentSurahDownloaded ? (
                confirmDeleteAudio ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-[var(--status-error-text)] text-xs">
                    <span className="font-medium">Hapus audio offline?</span>
                    <button
                      type="button"
                      onClick={handleDeleteSurahAudio}
                      className="px-2 py-1 rounded-lg bg-[var(--status-error-text)] text-white font-semibold"
                    >
                      Ya
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAudio(false)}
                      className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <div className="inline-flex items-center rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] text-xs font-semibold overflow-hidden">
                    <span className="inline-flex items-center gap-1.5 px-3 py-2.5">
                      <Check className="w-3.5 h-3.5" />
                      <span>Tersimpan Offline</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAudio(true)}
                      aria-label="Hapus audio offline surah ini"
                      title="Hapus audio offline surah ini"
                      className="px-2.5 py-2.5 border-l border-[var(--brand-primary)]/25 hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-text)] transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadCurrentSurah}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold hover:bg-[var(--bg-surface-soft)] transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Audio Surah</span>
                </button>
              )}
            </div>
          </div>

          {downloadError && (
            <p className="mt-2 text-xs text-[var(--status-error-text)]">
              {downloadError}
            </p>
          )}

          {/* Bismillah banner for surahs 2..114 except At-Taubah (9) */}
          {surahData.meta.number !== 1 && surahData.meta.number !== 9 && (
            <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] text-center">
              <p className="font-arabic text-2xl sm:text-3xl text-[var(--text-primary)]">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </p>
            </div>
          )}
        </section>
      )}

      {/* Loading / Error State */}
      {loading && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
          <h1 className="sr-only">Mushaf Al-Qur’an</h1>
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[var(--brand-primary)]" />
          Memuat Mushaf...
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-6 text-sm text-[var(--status-error-text)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-bold">Gagal Memuat Surah</h1>
            <p className="mt-0.5">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="px-4 py-2 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-xs font-semibold"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Ayahs List */}
      {surahData && !loading && (
        <div className="space-y-3">
          {surahData.ayahs.map((ayah) => {
            const bmId = `${surahData.meta.number}:${ayah.numberInSurah}`;
            const isBookmarked = bookmarks.some((b) => b.id === bmId);
            const isLastRead =
              lastRead?.surahNumber === surahData.meta.number &&
              lastRead?.ayahNumber === ayah.numberInSurah;
            const isPlayingThisAyah =
              playback != null &&
              playback.isPlaying &&
              playback.mode === 'ayah' &&
              playback.surahNumber === surahData.meta.number &&
              playback.ayahNumber === ayah.numberInSurah;
            const showTafsirHere =
              settings.showTafsir || !!expandedTafsir[ayah.numberInSurah];

            return (
              <article
                key={ayah.numberInSurah}
                ref={(el) => {
                  ayahRefs.current[ayah.numberInSurah] = el;
                }}
                className={`ayah-card-container rounded-2xl border p-4 sm:p-5 transition ${
                  isPlayingThisAyah
                    ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)]/55 ring-2 ring-[var(--brand-primary)]/25'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                {/* Ayah Header Toolbar */}
                <div className="ayah-toolbar flex flex-col gap-2 pb-3 border-b border-[var(--border-subtle)]/70">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center justify-center min-w-7 h-7 px-2 rounded-lg bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] font-bold tabular-nums">
                      {ayah.numberInSurah}
                    </span>
                    <span>Juz {ayah.juz}</span>
                    <span>•</span>
                    <span>Hal. {ayah.page}</span>
                    {isLastRead && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--brand-gold-soft)] text-[var(--brand-gold-text)] font-semibold">
                        <MapPin className="w-3 h-3" />
                        Terakhir Dibaca
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onStartPlayback({
                          isPlaying: true,
                          mode: 'ayah',
                          surahNumber: surahData.meta.number,
                          ayahNumber: ayah.numberInSurah,
                          ayahCount: surahData.meta.ayahCount,
                          surahName: surahData.meta.nameLatin,
                        })
                      }
                      aria-label={`Putar ayat ${ayah.numberInSurah}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
                    >
                      <Play className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                      <span>Putar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onSaveLastRead({
                          surahNumber: surahData.meta.number,
                          ayahNumber: ayah.numberInSurah,
                          surahName: surahData.meta.nameLatin,
                          page: ayah.page,
                          juz: ayah.juz,
                          updatedAt: Date.now(),
                        })
                      }
                      aria-label={`Tandai ayat ${ayah.numberInSurah} terakhir dibaca`}
                      aria-pressed={isLastRead}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Tandai Bacaan</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onToggleBookmark({
                          id: bmId,
                          surahNumber: surahData.meta.number,
                          ayahNumber: ayah.numberInSurah,
                          surahName: surahData.meta.nameLatin,
                          arabicPreview: ayah.arabicUthmani,
                          translationPreview: ayah.translationId,
                          createdAt: Date.now(),
                        })
                      }
                      aria-pressed={isBookmarked}
                      aria-label={
                        isBookmarked
                          ? `Hapus bookmark ayat ${ayah.numberInSurah}`
                          : `Simpan bookmark ayat ${ayah.numberInSurah}`
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition ${
                        isBookmarked
                          ? 'bg-[var(--brand-gold-soft)] text-[var(--brand-gold-text)] font-semibold'
                          : 'hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" />
                      )}
                      <span>{isBookmarked ? 'Tersimpan' : 'Simpan'}</span>
                    </button>

                    {ayah.tafsirShort && (
                      <button
                        type="button"
                        aria-expanded={showTafsirHere}
                        aria-label={`Tafsir ayat ${ayah.numberInSurah}`}
                        onClick={() =>
                          setExpandedTafsir((prev) => ({
                            ...prev,
                            [ayah.numberInSurah]: !prev[ayah.numberInSurah],
                          }))
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition ${
                          showTafsirHere
                            ? 'bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] font-semibold'
                            : 'hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Tafsir</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        handleCopyAyah(
                          ayah.numberInSurah,
                          ayah.arabicUthmani,
                          ayah.translationId
                        )
                      }
                      aria-label={`Salin ayat ${ayah.numberInSurah}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
                    >
                      {copiedAyah === ayah.numberInSurah ? (
                        <Check className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Arabic Utsmani Text */}
                <p
                  className="font-arabic text-right leading-[2.25] py-4 text-[var(--text-primary)] select-text"
                  style={{ fontSize: `${settings.arabicFontSize}px` }}
                >
                  {ayah.arabicUthmani}
                </p>

                {/* Latin Transliteration */}
                {settings.showTransliteration && ayah.transliterationLatin && (
                  <p className="text-sm italic text-[var(--brand-primary)] mb-2">
                    {ayah.transliterationLatin}
                  </p>
                )}

                {/* Indonesian Translation */}
                {settings.showTranslation && (
                  <p
                    className="text-[var(--text-secondary)] leading-relaxed"
                    style={{ fontSize: `${settings.translationFontSize}px` }}
                  >
                    {ayah.translationId}
                  </p>
                )}

                {/* Concise Tafsir */}
                {showTafsirHere && ayah.tafsirShort && (
                  <div className="mt-3 rounded-xl bg-[var(--bg-surface-soft)] p-3.5 text-xs text-[var(--text-secondary)] leading-relaxed border border-[var(--border-subtle)]">
                    <p className="font-semibold text-[var(--text-primary)] mb-1">
                      Tafsir Ringkas (Kemenag RI):
                    </p>
                    <p>{ayah.tafsirShort}</p>
                  </div>
                )}
              </article>
            );
          })}

          {/* Prev / Next Surah Footer */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={activeSurahNum <= 1}
              onClick={() => {
                setActiveSurahNum((n) => Math.max(1, n - 1));
                window.scrollTo({ top: 0, behavior: scrollBehavior() });
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium disabled:opacity-40 hover:bg-[var(--bg-surface-soft)]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Surah Sebelumnya</span>
            </button>

            <button
              type="button"
              disabled={activeSurahNum >= 114}
              onClick={() => {
                setActiveSurahNum((n) => Math.min(114, n + 1));
                window.scrollTo({ top: 0, behavior: scrollBehavior() });
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-sm font-semibold disabled:opacity-40 hover:bg-[var(--brand-primary-hover)]"
            >
              <span>Surah Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Native <dialog> for Surah / Juz / Page / Bookmarks / Search */}
      <dialog
        ref={navDialogRef}
        aria-labelledby="quran-nav-title"
        className="sakinah-dialog"
      >
        <div className="flex flex-col max-h-[85dvh]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
            <h2 id="quran-nav-title" className="font-bold text-base">
              Navigasi Al-Qur’an
            </h2>
            <button
              type="button"
              onClick={() => navDialogRef.current?.close()}
              aria-label="Tutup navigasi"
              className="p-2 rounded-lg hover:bg-[var(--bg-surface-soft)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Mode navigasi Al-Qur'an"
            className="flex items-center gap-1.5 px-5 py-2.5 border-b border-[var(--border-subtle)] overflow-x-auto"
          >
            {(
              [
                ['surah', '114 Surah'],
                ['juz', '30 Juz'],
                ['page', '604 Halaman'],
                ['search', 'Cari Ayat'],
                ['bookmark', `Bookmark (${bookmarks.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={navMode === key}
                onClick={() => setNavMode(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  navMode === key
                    ? 'bg-[var(--brand-primary)] text-[var(--on-brand-primary)]'
                    : 'bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-5 overflow-y-auto flex-1 space-y-3">
            {navMode === 'surah' && (
              <>
                <input
                  type="search"
                  aria-label="Cari nama atau nomor surah"
                  placeholder="Cari nama surah atau nomor (mis. Yasin, 36, Pembukaan)..."
                  value={surahQuery}
                  onChange={(e) => setSurahQuery(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm"
                />
                {surahsError ? (
                  <div className="p-4 rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-[var(--status-error-text)] text-xs flex items-center justify-between gap-2">
                    <span>{surahsError}</span>
                    {onRetrySurahs && (
                      <button
                        type="button"
                        onClick={onRetrySurahs}
                        className="px-3 py-1.5 rounded-lg bg-[var(--brand-primary)] text-[var(--on-brand-primary)] font-semibold"
                      >
                        Coba Lagi
                      </button>
                    )}
                  </div>
                ) : filteredSurahs.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                    {surahs.length === 0
                      ? 'Memuat daftar surah...'
                      : 'Tidak ada surah yang cocok dengan pencarian Anda.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {filteredSurahs.map((s) => (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => jumpTo(s.number, 1)}
                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition ${
                          s.number === activeSurahNum
                            ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)]'
                            : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-soft)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-8 h-8 rounded-lg bg-[var(--bg-surface-soft)] flex items-center justify-center text-xs font-bold tabular-nums shrink-0">
                            {s.number}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{s.nameLatin}</p>
                            <p className="text-[11px] text-[var(--text-muted)] truncate">
                              {s.meaningId} • {s.ayahCount} ayat
                            </p>
                          </div>
                        </div>
                        <span className="font-arabic text-xl text-[var(--brand-primary)] shrink-0 ml-2">
                          {s.nameArabic}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {navMode === 'juz' && (
              navError ? (
                <p className="text-xs text-[var(--status-error-text)]">{navError}</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {(navIndex?.juz ?? []).map((j) => (
                    <button
                      key={j.juz}
                      type="button"
                      onClick={() => jumpTo(j.surah, j.ayah)}
                      className="p-3 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] hover:bg-[var(--bg-accent-soft)]/50 text-left transition"
                    >
                      <p className="text-sm font-bold text-[var(--brand-primary)]">
                        Juz {j.juz}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                        {j.surahName} : {j.ayah}
                      </p>
                    </button>
                  ))}
                </div>
              )
            )}

            {navMode === 'page' && (
              navError ? (
                <p className="text-xs text-[var(--status-error-text)]">{navError}</p>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {(navIndex?.pages ?? []).map((p) => (
                    <button
                      key={p.page}
                      type="button"
                      onClick={() => jumpTo(p.surah, p.ayah)}
                      className="p-2 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] hover:bg-[var(--bg-accent-soft)]/50 text-center transition"
                    >
                      <p className="text-xs font-bold tabular-nums">{p.page}</p>
                      <p className="text-[10px] text-[var(--text-muted)] truncate">
                        {p.surahName}
                      </p>
                    </button>
                  ))}
                </div>
              )
            )}

            {navMode === 'search' && (
              <div className="space-y-3">
                <form onSubmit={handleRunAyahSearch} className="flex gap-2">
                  <input
                    type="search"
                    aria-label="Cari kata dalam terjemah atau latin ayat"
                    placeholder="Cari kata dalam terjemah atau latin (mis. sabar, sholat, rahmat)..."
                    value={ayahSearchQuery}
                    onChange={(e) => setAyahSearchQuery(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm"
                  />
                  <button
                    type="submit"
                    disabled={searchingAyah}
                    className="px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-sm font-semibold"
                  >
                    {searchingAyah ? '...' : 'Cari'}
                  </button>
                </form>

                {searchError && (
                  <p className="text-xs text-[var(--status-error-text)]">{searchError}</p>
                )}

                {searchResults.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs text-[var(--text-muted)]">
                      Menampilkan {searchResults.length} hasil teratas (pencarian offline):
                    </p>
                    {searchResults.map((res) => (
                      <button
                        key={`${res.s}:${res.a}`}
                        type="button"
                        onClick={() => jumpTo(res.s, res.a)}
                        className="w-full text-left p-3 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] transition"
                      >
                        <p className="text-xs font-bold text-[var(--brand-primary)]">
                          QS. {res.sn} : Ayat {res.a}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                          {res.tr}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : hasSearchedAyah && !searchingAyah ? (
                  <p className="text-xs text-[var(--text-secondary)] py-4 text-center">
                    Tidak ada ayat yang cocok dengan kata kunci “{ayahSearchQuery}”.
                  </p>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    Ketik minimal 2 huruf lalu tekan Cari untuk mencari di seluruh 6.236 ayat
                    secara offline.
                  </p>
                )}
              </div>
            )}

            {navMode === 'bookmark' && (
              <div className="space-y-2.5">
                {bookmarks.length === 0 ? (
                  <p className="text-sm text-[var(--text-secondary)] py-6 text-center">
                    Belum ada ayat yang disimpan. Tekan tombol “Simpan” pada ayat mana pun.
                  </p>
                ) : (
                  bookmarks.map((bm) => (
                    <div
                      key={bm.id}
                      className="p-3.5 rounded-xl border border-[var(--border-subtle)] flex items-start justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => jumpTo(bm.surahNumber, bm.ayahNumber)}
                        className="text-left flex-1 min-w-0"
                      >
                        <p className="text-xs font-bold text-[var(--brand-primary)]">
                          QS. {bm.surahName} : Ayat {bm.ayahNumber}
                        </p>
                        <p className="font-arabic text-lg text-right mt-1 truncate">
                          {bm.arabicPreview}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                          {bm.translationPreview}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(bm)}
                        aria-label={`Hapus bookmark QS. ${bm.surahName} ayat ${bm.ayahNumber}`}
                        className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-error-text)]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}
