import { getAyahAudioUrl } from '../data/qaris';
import type { QariInfo } from '../types/ibadah';
import { getAudioBlob, saveAudioBlob } from './storage';

/**
 * Plays a gentle, harmonic offline chime via Web Audio API for prayer reminders
 * or Tasbih/timer alerts without requiring external audio downloads.
 */
export function playReminderChime(mode: 'chime' | 'adzan' | 'silent' = 'chime'): void {
  if (mode === 'silent') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      mode === 'adzan'
        ? [293.66, 329.63, 392.0, 440.0, 392.0, 329.63] // Hijaz-inspired gentle motif
        : [523.25, 659.25, 783.99];

    let offset = ctx.currentTime + 0.02;
    for (let i = 0; i < notes.length; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[i], offset);

      const dur = mode === 'adzan' ? 0.55 : 0.35;
      gain.gain.setValueAtTime(0.001, offset);
      gain.gain.exponentialRampToValueAtTime(0.16, offset + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, offset + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(offset);
      osc.stop(offset + dur + 0.02);
      offset += dur * 0.72;
    }
  } catch {
    // Ignore audio context restrictions if user hasn't interacted yet
  }
}

export async function resolveAyahAudioSrc(
  qari: QariInfo,
  surahNumber: number,
  ayahNumber: number
): Promise<{ src: string; revoke?: () => void; isOffline: boolean }> {
  const cachedBlob = await getAudioBlob(qari.id, surahNumber, ayahNumber);
  if (cachedBlob) {
    const objectUrl = URL.createObjectURL(cachedBlob);
    return {
      src: objectUrl,
      revoke: () => URL.revokeObjectURL(objectUrl),
      isOffline: true,
    };
  }
  return {
    src: getAyahAudioUrl(qari, surahNumber, ayahNumber),
    isOffline: false,
  };
}

export async function downloadSurahAudioOffline(
  qari: QariInfo,
  surahNumber: number,
  ayahCount: number,
  onProgress?: (completed: number, total: number) => void,
  signal?: AbortSignal
): Promise<void> {
  let completed = 0;
  const concurrency = 4;
  let nextAyah = 1;

  async function worker() {
    while (nextAyah <= ayahCount) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      const ayah = nextAyah++;
      const existing = await getAudioBlob(qari.id, surahNumber, ayah);
      if (!existing) {
        const url = getAyahAudioUrl(qari, surahNumber, ayah);
        const res = await fetch(url, { signal });
        if (!res.ok) {
          throw new Error(`Gagal mengunduh ayat ${ayah} (HTTP ${res.status})`);
        }
        const blob = await res.blob();
        await saveAudioBlob(qari.id, surahNumber, ayah, blob);
      }
      completed++;
      onProgress?.(completed, ayahCount);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, ayahCount) }, () => worker());
  await Promise.all(workers);
}
