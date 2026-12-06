import {
  Check,
  Copy,
  Heart,
  HeartHandshake,
  RotateCcw,
  Search,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DOA_DZIKIR_LIST } from '../data/doaDzikir';
import type { DoaCategory } from '../types/ibadah';

interface DoaDzikirViewProps {
  favoriteDoaIds: string[];
  dzikirProgress: Record<string, number>;
  onToggleFavoriteDoa: (id: string) => void;
  onUpdateDzikirProgress: (id: string, nextVal: number) => void;
}

const DOA_CATEGORY_LABELS: Record<DoaCategory | 'all' | 'favorites', string> = {
  all: 'Semua',
  harian: 'Doa Harian',
  'sholat-ibadah': 'Ibadah & Ilmu',
  perjalanan: 'Perjalanan',
  perlindungan: 'Perlindungan',
  'dzikir-pagi': 'Dzikir Pagi',
  'dzikir-petang': 'Dzikir Petang',
  favorites: 'Favorit',
};

export function DoaDzikirView({
  favoriteDoaIds,
  dzikirProgress,
  onToggleFavoriteDoa,
  onUpdateDzikirProgress,
}: DoaDzikirViewProps) {
  const [category, setCategory] = useState<DoaCategory | 'all' | 'favorites'>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOA_DZIKIR_LIST.filter((d) => {
      if (category === 'favorites' && !favoriteDoaIds.includes(d.id)) return false;
      if (category !== 'all' && category !== 'favorites' && d.category !== category)
        return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.translation.toLowerCase().includes(q) ||
        d.latin.toLowerCase().includes(q)
      );
    });
  }, [category, query, favoriteDoaIds]);

  function handleSpeakArabic(id: string, text: string) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speakingId === id) {
      setSpeakingId(null);
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ar-SA';
    utter.rate = 0.82;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  }

  function handleCopy(id: string, title: string, arabic: string, latin: string, tr: string, src: string) {
    const text = `${title}\n\n${arabic}\n${latin}\n"${tr}"\n(${src})`;
    if (!navigator.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedId(id);
        window.setTimeout(() => setCopiedId(null), 1800);
      })
      .catch(() => {});
  }

  return (
    <div className="space-y-5">
      {/* Header & Filter Bar */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-[var(--brand-gold-text)]" />
              Kumpulan Doa Harian & Dzikir Pagi Petang
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Lengkap dengan teks Arab, transliterasi latin, arti bahasa Indonesia, dalil, dan penghitung dzikir.
            </p>
          </div>

          <div className="relative sm:w-72">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Cari doa atau dzikir"
              placeholder="Cari doa atau dzikir..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm"
            />
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {(Object.keys(DOA_CATEGORY_LABELS) as (DoaCategory | 'all' | 'favorites')[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  category === cat
                    ? 'bg-[var(--brand-primary)] text-[var(--on-brand-primary)]'
                    : 'bg-[var(--bg-surface-soft)] text-[var(--text-secondary)] hover:bg-[var(--border-subtle)]/50'
                }`}
              >
                {DOA_CATEGORY_LABELS[cat]}
              </button>
            )
          )}
        </div>
      </section>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          Tidak ada doa atau dzikir yang cocok dengan pencarian Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isFav = favoriteDoaIds.includes(item.id);
            const count = dzikirProgress[item.id] ?? 0;
            const target = item.repeatTarget ?? 0;
            const isComplete = target > 0 && count >= target;

            return (
              <article
                key={item.id}
                className={`rounded-3xl border p-5 shadow-[var(--shadow-card)] flex flex-col justify-between transition ${
                  isComplete
                    ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)]/45'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                        {DOA_CATEGORY_LABELS[item.category]}
                      </span>
                      <h2 className="text-base font-bold mt-0.5">{item.title}</h2>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSpeakArabic(item.id, item.arabic)}
                        aria-pressed={speakingId === item.id}
                        aria-label={`Dengarkan pelafalan ${item.title}`}
                        className={`p-2 rounded-xl border transition ${
                          speakingId === item.id
                            ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)] text-[var(--brand-primary)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]'
                        }`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            item.id,
                            item.title,
                            item.arabic,
                            item.latin,
                            item.translation,
                            item.source
                          )
                        }
                        aria-label={`Salin ${item.title}`}
                        className="p-2 rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-4 h-4 text-[var(--brand-primary)]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavoriteDoa(item.id)}
                        aria-pressed={isFav}
                        aria-label={
                          isFav
                            ? `Hapus ${item.title} dari favorit`
                            : `Simpan ${item.title} ke favorit`
                        }
                        className={`p-2 rounded-xl border transition ${
                          isFav
                            ? 'border-[var(--fav-border)] bg-[var(--fav-bg)] text-[var(--fav-text)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-soft)]'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <p className="font-arabic text-2xl sm:text-[26px] leading-[2.2] text-right mt-4 text-[var(--text-primary)]">
                    {item.arabic}
                  </p>
                  <p className="text-xs italic text-[var(--brand-primary)] mt-2.5">
                    {item.latin}
                  </p>
                  <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                    {item.translation}
                  </p>
                  {item.fadilah && (
                    <p className="text-xs text-[var(--brand-gold-text)] mt-2 font-medium">
                      Keutamaan: {item.fadilah}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">Sumber: {item.source}</span>

                  {target > 0 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDzikirProgress(item.id, (dzikirProgress[item.id] ?? 0) + 1)
                        }
                        className="px-3 py-1.5 rounded-xl bg-[var(--brand-primary)] text-[var(--on-brand-primary)] font-semibold tabular-nums hover:bg-[var(--brand-primary-hover)] transition"
                      >
                        Hitung: {count} / {target}x
                      </button>
                      {count > 0 && (
                        <button
                          type="button"
                          aria-label={`Reset hitungan ${item.title}`}
                          onClick={() => onUpdateDzikirProgress(item.id, 0)}
                          className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
