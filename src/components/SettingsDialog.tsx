import {
  Download,
  Globe,
  Moon,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { QARI_LIST } from '../data/qaris';
import { exportAllData, importAllData } from '../lib/storage';
import type { AppSettings, BackupPayload, LanguageCode, ThemeMode } from '../types/ibadah';

interface SettingsDialogProps {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onDataImported: () => void;
}

export function SettingsDialog({
  dialogRef,
  settings,
  onUpdateSettings,
  onDataImported,
}: SettingsDialogProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  async function handleExportBackup() {
    const data = await exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sakinah-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Cadangan JSON berhasil diunduh.');
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      await importAllData(parsed);
      onDataImported();
      setBackupMessage('Data bookmark, terakhir dibaca, dan pengaturan berhasil dipulihkan.');
    } catch {
      setBackupMessage('Gagal membaca file cadangan. Pastikan format JSON valid.');
    } finally {
      e.target.value = '';
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-dialog-title"
      className="sakinah-dialog"
    >
      <div className="flex flex-col max-h-[85dvh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <h2 id="settings-dialog-title" className="font-bold text-base">
            Pengaturan Aplikasi & Cadangan Data
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Tutup pengaturan"
            className="p-2 rounded-lg hover:bg-[var(--bg-surface-soft)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-sm">
          {/* Theme */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Tema Tampilan
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['system', 'Otomatis', Globe],
                  ['light', 'Terang', Sun],
                  ['dark', 'Gelap', Moon],
                ] as [ThemeMode, string, typeof Sun][]
              ).map(([mode, label, Icon]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={settings.theme === mode}
                  onClick={() => onUpdateSettings({ theme: mode })}
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold transition ${
                    settings.theme === mode
                      ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Language (i18n structure ready) */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Bahasa Antarmuka
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['id', 'Bahasa Indonesia (Utama)'],
                  ['en', 'English (Navigasi)'],
                ] as [LanguageCode, string][]
              ).map(([lang, label]) => (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={settings.language === lang}
                  onClick={() => onUpdateSettings({ language: lang })}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold ${
                    settings.language === lang
                      ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Sizes & Display */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Tipografi Mushaf
            </p>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="arabic-font-slider">Ukuran Huruf Arab</label>
                <span className="font-bold tabular-nums">{settings.arabicFontSize}px</span>
              </div>
              <input
                id="arabic-font-slider"
                type="range"
                min={22}
                max={48}
                step={2}
                value={settings.arabicFontSize}
                onChange={(e) =>
                  onUpdateSettings({ arabicFontSize: Number(e.target.value) })
                }
                className="w-full accent-[var(--brand-primary)]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="translation-font-slider">Ukuran Terjemah</label>
                <span className="font-bold tabular-nums">{settings.translationFontSize}px</span>
              </div>
              <input
                id="translation-font-slider"
                type="range"
                min={13}
                max={22}
                step={1}
                value={settings.translationFontSize}
                onChange={(e) =>
                  onUpdateSettings({ translationFontSize: Number(e.target.value) })
                }
                className="w-full accent-[var(--brand-primary)]"
              />
            </div>

            <label className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-subtle)] cursor-pointer">
              <span className="text-xs font-medium">Tampilkan Tafsir Ringkas Otomatis</span>
              <input
                type="checkbox"
                checked={settings.showTafsir}
                onChange={(e) => onUpdateSettings({ showTafsir: e.target.checked })}
                className="accent-[var(--brand-primary)] w-4 h-4"
              />
            </label>
          </div>

          {/* Default Qari */}
          <div className="space-y-1.5">
            <label
              htmlFor="settings-qari-select"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] block"
            >
              Qari Murrotal Pilihan
            </label>
            <select
              id="settings-qari-select"
              value={settings.qariId}
              onChange={(e) => onUpdateSettings({ qariId: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm"
            >
              {QARI_LIST.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.name} — {q.style}
                </option>
              ))}
            </select>
          </div>

          {/* Cross-device Backup & Sync (U-05) */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-4 space-y-3">
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-[var(--brand-primary)]">
                Sinkronisasi & Cadangan Lintas Perangkat
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Ekspor seluruh bookmark, terakhir dibaca, doa/panduan favorit, riwayat tasbih,
                dan pengaturan ke file JSON untuk dipindahkan ke perangkat lain tanpa perlu akun.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-xs font-semibold hover:bg-[var(--brand-primary-hover)]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Ekspor Cadangan</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold hover:bg-[var(--bg-accent-soft)]"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Impor Cadangan</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {backupMessage && (
              <p className="text-xs text-[var(--brand-primary)] font-medium">
                {backupMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
