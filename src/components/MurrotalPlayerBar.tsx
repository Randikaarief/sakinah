import {
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { QARI_LIST, getSurahAudioUrl } from '../data/qaris';
import { resolveAyahAudioSrc } from '../lib/audioService';
import type { QariInfo, SurahMeta } from '../types/ibadah';

export type RepeatMode = 'off' | 'ayah-3' | 'ayah-loop' | 'surah-loop';

export interface MurrotalPlaybackState {
  isPlaying: boolean;
  mode: 'ayah' | 'surah';
  surahNumber: number;
  ayahNumber: number;
  ayahCount: number;
  surahName: string;
}

interface MurrotalPlayerBarProps {
  playback: MurrotalPlaybackState | null;
  qariId: string;
  surahs: SurahMeta[];
  onChangeQari: (qariId: string) => void;
  onUpdatePlayback: (next: MurrotalPlaybackState | null) => void;
}

export function MurrotalPlayerBar({
  playback,
  qariId,
  surahs,
  onChangeQari,
  onUpdatePlayback,
}: MurrotalPlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const revokeRef = useRef<(() => void) | null>(null);
  const playbackRef = useRef(playback);
  playbackRef.current = playback;
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [ayahRepeatCounter, setAyahRepeatCounter] = useState(0);
  const [sleepMinutes, setSleepMinutes] = useState<number>(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);
  const [isOfflineSource, setIsOfflineSource] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const qari: QariInfo = QARI_LIST.find((q) => q.id === qariId) ?? QARI_LIST[0];

  // Sleep timer countdown (avoids stale playback closure & impure state updaters)
  useEffect(() => {
    if (sleepMinutes <= 0) {
      setSleepRemainingSec(0);
      return;
    }
    let remaining = sleepMinutes * 60;
    setSleepRemainingSec(remaining);
    const id = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(id);
        setSleepRemainingSec(0);
        setSleepMinutes(0);
        audioRef.current?.pause();
        const latest = playbackRef.current;
        if (latest) {
          onUpdatePlayback({ ...latest, isPlaying: false });
        }
      } else {
        setSleepRemainingSec(remaining);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepMinutes]);

  // Load & play audio when track changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !playback) return;

    let cancelled = false;
    setErrorMsg(null);
    setProgress(0);

    async function setupTrack() {
      if (!playback || !audio) return;
      if (revokeRef.current) {
        revokeRef.current();
        revokeRef.current = null;
      }

      if (playback.mode === 'ayah') {
        const resolved = await resolveAyahAudioSrc(
          qari,
          playback.surahNumber,
          playback.ayahNumber
        );
        if (cancelled) {
          resolved.revoke?.();
          return;
        }
        revokeRef.current = resolved.revoke ?? null;
        setIsOfflineSource(resolved.isOffline);
        audio.src = resolved.src;
      } else {
        setIsOfflineSource(false);
        audio.src = getSurahAudioUrl(qari, playback.surahNumber);
      }

      if (playback.isPlaying) {
        try {
          await audio.play();
        } catch {
          if (!cancelled) {
            setErrorMsg('Audio membutuhkan koneksi internet atau unduhan offline surah.');
            onUpdatePlayback({ ...playback, isPlaying: false });
          }
        }
      } else {
        audio.pause();
      }
    }

    setupTrack();

    // Update MediaSession API for lock-screen & background controls (M-05)
    if ('mediaSession' in navigator && playback) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title:
          playback.mode === 'ayah'
            ? `${playback.surahName} : Ayat ${playback.ayahNumber}`
            : `Surah ${playback.surahName}`,
        artist: qari.name,
        album: 'Sakinah Murrotal Al-Qur’an',
      });
      navigator.mediaSession.setActionHandler('play', () => {
        audio.play().catch(() => {});
        onUpdatePlayback({ ...playback, isPlaying: true });
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audio.pause();
        onUpdatePlayback({ ...playback, isPlaying: false });
      });
      navigator.mediaSession.setActionHandler('previoustrack', handlePrev);
      navigator.mediaSession.setActionHandler('nexttrack', handleNext);
    }

    return () => {
      cancelled = true;
    };
  }, [
    playback?.surahNumber,
    playback?.ayahNumber,
    playback?.mode,
    qariId,
  ]);

  // Sync play/pause toggle without reloading track
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !playback) return;
    if (playback.isPlaying) {
      if (audio.paused && audio.src) {
        audio.play().catch(() => {
          setErrorMsg('Gagal memutar audio. Periksa koneksi atau unduhan offline.');
        });
      }
    } else {
      audio.pause();
    }
  }, [playback?.isPlaying]);

  useEffect(() => {
    return () => {
      revokeRef.current?.();
    };
  }, []);

  if (!playback) return null;

  function handleNext() {
    if (!playback) return;
    if (playback.mode === 'ayah') {
      if (playback.ayahNumber < playback.ayahCount) {
        onUpdatePlayback({
          ...playback,
          ayahNumber: playback.ayahNumber + 1,
          isPlaying: true,
        });
        return;
      }
    }
    // Move to next surah if available
    if (playback.surahNumber < 114) {
      const nextMeta = surahs.find((s) => s.number === playback.surahNumber + 1);
      onUpdatePlayback({
        ...playback,
        surahNumber: playback.surahNumber + 1,
        ayahNumber: 1,
        ayahCount: nextMeta?.ayahCount ?? 7,
        surahName: nextMeta?.nameLatin ?? `Surah ${playback.surahNumber + 1}`,
        isPlaying: true,
      });
    } else {
      onUpdatePlayback({ ...playback, isPlaying: false });
    }
  }

  function handlePrev() {
    if (!playback) return;
    if (playback.mode === 'ayah' && playback.ayahNumber > 1) {
      onUpdatePlayback({
        ...playback,
        ayahNumber: playback.ayahNumber - 1,
        isPlaying: true,
      });
      return;
    }
    if (playback.surahNumber > 1) {
      const prevMeta = surahs.find((s) => s.number === playback.surahNumber - 1);
      onUpdatePlayback({
        ...playback,
        surahNumber: playback.surahNumber - 1,
        ayahNumber: 1,
        ayahCount: prevMeta?.ayahCount ?? 7,
        surahName: prevMeta?.nameLatin ?? `Surah ${playback.surahNumber - 1}`,
        isPlaying: true,
      });
    }
  }

  function handleEnded() {
    if (!playback) return;
    if (repeatMode === 'ayah-loop') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
      return;
    }
    if (repeatMode === 'ayah-3') {
      if (ayahRepeatCounter < 2) {
        setAyahRepeatCounter((c) => c + 1);
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
        }
        return;
      }
      setAyahRepeatCounter(0);
    }
    if (
      repeatMode === 'surah-loop' &&
      (playback.mode === 'surah' || playback.ayahNumber >= playback.ayahCount)
    ) {
      if (playback.mode === 'surah') {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
        }
      } else {
        onUpdatePlayback({ ...playback, ayahNumber: 1, isPlaying: true });
      }
      return;
    }
    handleNext();
  }

  function cycleRepeat() {
    const order: RepeatMode[] = ['off', 'ayah-3', 'ayah-loop', 'surah-loop'];
    const next = order[(order.indexOf(repeatMode) + 1) % order.length];
    setRepeatMode(next);
    setAyahRepeatCounter(0);
  }

  const repeatLabel: Record<RepeatMode, string> = {
    off: 'Normal',
    'ayah-3': 'Ulang 3x',
    'ayah-loop': 'Ulang Ayat',
    'surah-loop': 'Ulang Surah',
  };

  return (
    <aside
      aria-label="Pemutar Murrotal"
      className="fixed bottom-[calc(68px+env(safe-area-inset-bottom))] md:bottom-5 left-3 right-3 md:left-auto md:right-6 md:w-[440px] z-40 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-xl p-3.5 transition-all"
    >
      <audio
        ref={audioRef}
        onEnded={handleEnded}
        onTimeUpdate={() => {
          const a = audioRef.current;
          if (a && a.duration > 0) {
            setProgress((a.currentTime / a.duration) * 100);
          }
        }}
        onError={() => {
          setErrorMsg('Audio tidak tersedia offline. Unduh surah atau hubungkan internet.');
          onUpdatePlayback({ ...playback, isPlaying: false });
        }}
      />

      {/* Progress strip */}
      <div className="h-1 w-full rounded-full bg-[var(--bg-surface-soft)] overflow-hidden mb-2.5">
        <div
          className="h-full bg-[var(--brand-primary)] transition-[width] duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[var(--brand-primary)] shrink-0" />
            <p className="text-sm font-semibold truncate">
              {playback.surahName}
              {playback.mode === 'ayah' ? ` : Ayat ${playback.ayahNumber}` : ' (1 Surah)'}
            </p>
            {isOfflineSource && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]">
                Offline
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <select
              aria-label="Pilih Qari"
              value={qariId}
              onChange={(e) => onChangeQari(e.target.value)}
              className="text-xs bg-transparent text-[var(--text-secondary)] border-none p-0.5 rounded-lg cursor-pointer truncate max-w-[200px]"
            >
              {QARI_LIST.map((item) => (
                <option key={item.id} value={item.id} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Sebelumnya"
            className="p-2 rounded-xl hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdatePlayback({ ...playback, isPlaying: !playback.isPlaying })
            }
            aria-label={playback.isPlaying ? 'Jeda' : 'Putar'}
            className="p-2.5 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)] shadow-sm"
          >
            {playback.isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Berikutnya"
            className="p-2 rounded-xl hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              audioRef.current?.pause();
              onUpdatePlayback(null);
            }}
            aria-label="Tutup Pemutar"
            className="p-2 rounded-xl hover:bg-[var(--bg-surface-soft)] text-[var(--text-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Repeat & Sleep Timer controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-[var(--border-subtle)] text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={cycleRepeat}
            aria-pressed={repeatMode !== 'off'}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition ${
              repeatMode !== 'off'
                ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] font-medium'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{repeatLabel[repeatMode]}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdatePlayback({
                ...playback,
                mode: playback.mode === 'ayah' ? 'surah' : 'ayah',
                isPlaying: true,
              })
            }
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]"
          >
            Mode: {playback.mode === 'ayah' ? 'Per Ayat' : 'Per Surah'}
          </button>
        </div>

        <label className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
          <Timer className="w-3.5 h-3.5" />
          <select
            aria-label="Timer Tidur"
            value={sleepMinutes}
            onChange={(e) => setSleepMinutes(Number(e.target.value))}
            className="bg-transparent text-xs font-medium cursor-pointer"
          >
            <option value={0} className="bg-[var(--bg-surface)]">Timer: Mati</option>
            <option value={15} className="bg-[var(--bg-surface)]">15 menit</option>
            <option value={30} className="bg-[var(--bg-surface)]">30 menit</option>
            <option value={45} className="bg-[var(--bg-surface)]">45 menit</option>
            <option value={60} className="bg-[var(--bg-surface)]">60 menit</option>
          </select>
          {sleepRemainingSec > 0 && (
            <span className="tabular-nums text-[var(--brand-gold-text)] font-semibold">
              ({Math.ceil(sleepRemainingSec / 60)}m)
            </span>
          )}
        </label>
      </div>

      {errorMsg && (
        <p className="mt-2 text-xs text-[var(--status-warning-text)]">{errorMsg}</p>
      )}
    </aside>
  );
}
