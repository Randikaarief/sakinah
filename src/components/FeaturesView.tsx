import {
  Award,
  Calculator,
  Calendar,
  ChevronLeft,
  ChevronRight,
  HandHeart,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { HIJRI_HOLIDAYS } from '../data/hijriHolidays';
import { TASBIH_PRESETS } from '../data/tasbih';
import { playReminderChime } from '../lib/audioService';
import { buildMonthlyCalendarGrid, getHijriDate } from '../lib/hijri';
import type { TasbihHistoryEntry } from '../types/ibadah';

interface FeaturesViewProps {
  tasbihCount: number;
  tasbihPresetId: string;
  tasbihHistory: TasbihHistoryEntry[];
  onUpdateTasbih: (count: number, presetId: string, history?: TasbihHistoryEntry[]) => void;
}

export function FeaturesView({
  tasbihCount,
  tasbihPresetId,
  tasbihHistory,
  onUpdateTasbih,
}: FeaturesViewProps) {
  const [subTab, setSubTab] = useState<'tasbih' | 'kalender' | 'zakat'>('tasbih');

  // Tasbih state
  const preset = TASBIH_PRESETS.find((p) => p.id === tasbihPresetId) ?? TASBIH_PRESETS[0];
  const [target, setTarget] = useState<number>(preset.defaultTarget);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    setTarget(preset.defaultTarget);
  }, [preset.id, preset.defaultTarget]);

  // Calendar state
  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());

  // Zakat Calculator state
  const [goldPricePerGram, setGoldPricePerGram] = useState(1450000);
  const [savingsTotal, setSavingsTotal] = useState(150000000);
  const [monthlyIncome, setMonthlyIncome] = useState(12000000);

  const cells = buildMonthlyCalendarGrid(calYear, calMonth);
  const todayHijri = getHijriDate(now);

  function handleTapTasbih() {
    const next = tasbihCount + 1;
    const hitTarget = target > 0 && next === target;
    if (navigator.vibrate) navigator.vibrate(hitTarget ? [40, 40, 80] : 18);
    if (soundOn && hitTarget) {
      playReminderChime('chime');
    }
    if (hitTarget) {
      const entry: TasbihHistoryEntry = {
        id: `${Date.now()}`,
        title: `${preset.title} (${preset.latin})`,
        count: next,
        completedAt: Date.now(),
      };
      onUpdateTasbih(next, preset.id, [entry, ...tasbihHistory].slice(0, 15));
    } else {
      onUpdateTasbih(next, preset.id);
    }
  }

  function handleSelectPreset(id: string) {
    const found = TASBIH_PRESETS.find((p) => p.id === id) ?? TASBIH_PRESETS[0];
    setTarget(found.defaultTarget);
    onUpdateTasbih(0, id);
  }

  function prevMonth() {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  }

  const nisabMal = goldPricePerGram * 85;
  const nisabMonthly = nisabMal / 12;
  const zakatMalAmount = savingsTotal >= nisabMal ? Math.round(savingsTotal * 0.025) : 0;
  const zakatIncomeAmount =
    monthlyIncome >= nisabMonthly ? Math.round(monthlyIncome * 0.025) : 0;

  const progressPct = target > 0 ? Math.min(100, (tasbihCount / target) * 100) : 0;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Tasbih Digital, Kalender Hijriah & Zakat</h1>

      {/* Sub-navigation */}
      <div role="tablist" aria-label="Fitur Pendukung" className="flex flex-wrap gap-2">
        {(
          [
            ['tasbih', 'Tasbih Digital', HandHeart],
            ['kalender', 'Kalender Hijriah', Calendar],
            ['zakat', 'Kalkulator Zakat', Calculator],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={subTab === id}
            onClick={() => setSubTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition ${
              subTab === id
                ? 'bg-[var(--brand-primary)] text-[var(--on-brand-primary)]'
                : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: Tasbih Digital */}
      {subTab === 'tasbih' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] flex flex-col items-center text-center">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
              <select
                aria-label="Pilih bacaan dzikir"
                value={preset.id}
                onChange={(e) => handleSelectPreset(e.target.value)}
                className="w-full sm:w-auto max-w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm font-semibold"
              >
                {TASBIH_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} — {p.latin}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Target hitungan"
                  value={target}
                  onChange={(e) => setTarget(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-xs font-semibold"
                >
                  <option value={33}>Target: 33</option>
                  <option value={99}>Target: 99</option>
                  <option value={100}>Target: 100</option>
                  <option value={0}>Tanpa Batas</option>
                </select>

                <button
                  type="button"
                  onClick={() => setSoundOn((s) => !s)}
                  aria-label={soundOn ? 'Matikan suara target' : 'Aktifkan suara target'}
                  className="p-2 rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                >
                  {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="my-5 space-y-1">
              <p className="font-arabic text-3xl sm:text-4xl leading-relaxed text-[var(--brand-primary)]">
                {preset.arabic}
              </p>
              <p className="text-sm font-semibold">{preset.latin}</p>
              <p className="text-xs text-[var(--text-secondary)]">“{preset.translation}”</p>
            </div>

            {/* Tactile Tap Circle */}
            <button
              type="button"
              onClick={handleTapTasbih}
              className="relative w-52 h-52 rounded-full flex flex-col items-center justify-center bg-[var(--bg-surface-soft)] border-4 border-[var(--brand-primary)] shadow-lg active:scale-95 transition select-none"
              style={{
                background:
                  target > 0
                    ? `conic-gradient(var(--brand-primary) ${progressPct}%, var(--bg-surface-soft) ${progressPct}%)`
                    : undefined,
              }}
            >
              <div className="w-44 h-44 rounded-full bg-[var(--bg-surface)] flex flex-col items-center justify-center shadow-inner">
                <span className="text-5xl font-bold tabular-nums text-[var(--text-primary)]">
                  {tasbihCount}
                </span>
                <span className="text-xs text-[var(--text-muted)] mt-1">
                  {target > 0 ? `dari ${target}` : 'Ketuk untuk menghitung'}
                </span>
              </div>
            </button>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onUpdateTasbih(0, preset.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold hover:bg-[var(--bg-surface-soft)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Hitungan</span>
              </button>
            </div>
          </section>

          <section className="lg:col-span-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--brand-gold-text)]" />
              Riwayat Target Tercapai
            </h2>
            {tasbihHistory.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-6 text-center">
                Belum ada riwayat dzikir selesai. Capai target (33/99/100) untuk mencatat
                riwayat secara otomatis.
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {tasbihHistory.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/60 text-xs"
                  >
                    <div>
                      <p className="font-semibold">{h.title}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {new Date(h.completedAt).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-accent-soft)] text-[var(--brand-primary)] font-bold tabular-nums">
                      {h.count}x
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Kalender Hijriah & Hari Besar Islam */}
      {subTab === 'kalender' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg">
                  {new Date(calYear, calMonth, 1).toLocaleDateString('id-ID', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </h2>
                <p className="text-xs text-[var(--brand-primary)] font-medium">
                  Hari ini: {todayHijri.formatted}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevMonth}
                  aria-label="Bulan sebelumnya"
                  className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-soft)]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  aria-label="Bulan berikutnya"
                  className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-soft)]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--text-muted)]">
              {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
                <div key={d} className="py-1.5">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {cells.map((cell) => {
                const hasHoliday = cell.hijri.holidays.length > 0;
                return (
                  <div
                    key={cell.date.toISOString()}
                    title={
                      hasHoliday
                        ? cell.hijri.holidays.map((h) => h.name).join(', ')
                        : cell.hijri.formatted
                    }
                    className={`min-w-0 rounded-xl p-1.5 sm:p-2 border text-center transition ${
                      cell.isToday
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--on-brand-primary)]'
                        : hasHoliday
                        ? 'border-[var(--brand-gold)] bg-[var(--brand-gold-soft)]'
                        : cell.isCurrentMonth
                        ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/50'
                        : 'border-transparent opacity-45'
                    }`}
                  >
                    <p className="text-xs sm:text-sm font-bold tabular-nums">
                      {cell.gregorianDay}
                    </p>
                    <p
                      className={`text-[10px] tabular-nums truncate ${
                        cell.isToday ? 'opacity-90' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {cell.hijri.day} {cell.hijri.monthName.slice(0, 3)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="font-bold text-base">Daftar Hari Besar & Puasa Sunnah Islam</h2>
            <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
              {HIJRI_HOLIDAYS.map((h) => (
                <div
                  key={`${h.month}-${h.day}`}
                  className="p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/50 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-xs text-[var(--brand-primary)]">
                      {h.name}
                    </h3>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--brand-gold-soft)] text-[var(--brand-gold-text)] whitespace-nowrap">
                      {h.day}/{h.month} H
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{h.description}</p>
                  {h.amalan && (
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Amalan: {h.amalan}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Kalkulator Zakat */}
      {subTab === 'zakat' && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Kalkulator Zakat Mal & Penghasilan</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Menggunakan acuan nisab 85 gram emas (kadar zakat 2,5%).
            </p>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">
                Harga Emas per Gram (Rp)
              </span>
              <input
                type="number"
                min={0}
                value={goldPricePerGram}
                onChange={(e) => setGoldPricePerGram(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm tabular-nums"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">
                Total Harta/Tabungan Tersimpan ≥ 1 Tahun (Rp)
              </span>
              <input
                type="number"
                min={0}
                value={savingsTotal}
                onChange={(e) => setSavingsTotal(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm tabular-nums"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">
                Penghasilan Bersih per Bulan (Rp)
              </span>
              <input
                type="number"
                min={0}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm tabular-nums"
              />
            </label>
          </div>

          <div className="space-y-3 bg-[var(--bg-surface-soft)] rounded-2xl p-5 border border-[var(--border-subtle)]">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Nisab Tahunan (85 gr emas)</p>
              <p className="text-lg font-bold tabular-nums">
                Rp {nisabMal.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-secondary)]">Zakat Harta / Tabungan (2,5%)</p>
              <p className="text-2xl font-bold tabular-nums text-[var(--brand-primary)]">
                Rp {zakatMalAmount.toLocaleString('id-ID')}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {savingsTotal >= nisabMal
                  ? 'Sudah mencapai nisab.'
                  : 'Belum mencapai nisab tahunan.'}
              </p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-secondary)]">
                Zakat Penghasilan per Bulan (Nisab Rp {Math.round(nisabMonthly).toLocaleString('id-ID')}/bln)
              </p>
              <p className="text-2xl font-bold tabular-nums text-[var(--brand-primary)]">
                Rp {zakatIncomeAmount.toLocaleString('id-ID')}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {monthlyIncome >= nisabMonthly
                  ? 'Sudah mencapai nisab bulanan.'
                  : 'Belum mencapai nisab bulanan.'}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
