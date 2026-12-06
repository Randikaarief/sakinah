import {
  BookMarked,
  CheckCircle2,
  Circle,
  Clock,
  Heart,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { PANDUAN_GUIDES } from '../data/panduan';
import type { PanduanCategory } from '../types/ibadah';

interface PanduanViewProps {
  favoritePanduanIds: string[];
  completedSteps: Record<string, boolean>;
  onToggleFavoritePanduan: (id: string) => void;
  onToggleStep: (key: string) => void;
}

const CATEGORY_LABELS: Record<PanduanCategory | 'all' | 'favorites', string> = {
  all: 'Semua',
  wudhu: 'Wudhu & Bersuci',
  'sholat-fardhu': 'Sholat Fardhu',
  'sholat-sunnah': 'Sholat Sunnah',
  puasa: 'Puasa',
  zakat: 'Zakat',
  'haji-umrah': 'Haji & Umrah',
  favorites: 'Favorit',
};

export function PanduanView({
  favoritePanduanIds,
  completedSteps,
  onToggleFavoritePanduan,
  onToggleStep,
}: PanduanViewProps) {
  const [category, setCategory] = useState<PanduanCategory | 'all' | 'favorites'>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(PANDUAN_GUIDES[0].id);

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PANDUAN_GUIDES.filter((g) => {
      if (category === 'favorites' && !favoritePanduanIds.includes(g.id)) return false;
      if (category !== 'all' && category !== 'favorites' && g.category !== category) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.steps.some(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q)
        )
      );
    });
  }, [category, query, favoritePanduanIds]);

  const activeGuide =
    filteredGuides.find((g) => g.id === selectedId) ?? filteredGuides[0] ?? null;

  function toggleStep(guideId: string, stepNumber: number) {
    onToggleStep(`${guideId}:${stepNumber}`);
  }

  return (
    <div className="space-y-5">
      {/* Header & Search */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <BookMarked className="w-5 h-5 text-[var(--brand-primary)]" />
              Buku Panduan Ibadah Praktis
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Tersedia 100% offline dengan langkah terstruktur, bacaan Arab, latin, arti, dan dalil.
            </p>
          </div>

          <div className="relative sm:w-72">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Cari panduan ibadah"
              placeholder="Cari panduan atau bacaan..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-sm"
            />
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {(Object.keys(CATEGORY_LABELS) as (PanduanCategory | 'all' | 'favorites')[]).map(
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
                {CATEGORY_LABELS[cat]}
              </button>
            )
          )}
        </div>
      </section>

      {/* Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Table of Contents */}
        <aside className="lg:col-span-4 space-y-2">
          {filteredGuides.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
              Tidak ada panduan yang sesuai filter.
            </div>
          ) : (
            filteredGuides.map((guide) => {
              const isSelected = activeGuide?.id === guide.id;
              const isFav = favoritePanduanIds.includes(guide.id);
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedId(guide.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--bg-accent-soft)]/70 shadow-sm'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-soft)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                      {CATEGORY_LABELS[guide.category]}
                    </span>
                    {isFav && <Heart className="w-3.5 h-3.5 text-[var(--fav-text)] fill-current shrink-0" />}
                  </div>
                  <h2 className="font-bold text-sm mt-1">{guide.title}</h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                    {guide.subtitle}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-2 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {guide.steps.length} langkah • ±{guide.estimatedMinutes} menit
                  </p>
                </button>
              );
            })
          )}
        </aside>

        {/* Active Guide Reader */}
        <section className="lg:col-span-8">
          {activeGuide && (
            <article className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                <div>
                  <span className="text-xs font-semibold text-[var(--brand-primary)]">
                    {CATEGORY_LABELS[activeGuide.category]}
                  </span>
                  <h2 className="text-2xl font-bold mt-1">{activeGuide.title}</h2>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">
                    {activeGuide.summary}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-2">
                    Rujukan: {activeGuide.sources.join(' • ')}
                  </p>
                </div>

                <button
                  type="button"
                  aria-pressed={favoritePanduanIds.includes(activeGuide.id)}
                  onClick={() => onToggleFavoritePanduan(activeGuide.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold shrink-0 transition ${
                    favoritePanduanIds.includes(activeGuide.id)
                      ? 'border-[var(--fav-border)] bg-[var(--fav-bg)] text-[var(--fav-text)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      favoritePanduanIds.includes(activeGuide.id) ? 'fill-current' : ''
                    }`}
                  />
                  <span>
                    {favoritePanduanIds.includes(activeGuide.id) ? 'Favorit' : 'Simpan'}
                  </span>
                </button>
              </div>

              {/* Steps */}
              <div className="space-y-4">
                {activeGuide.steps.map((step) => {
                  const done = !!completedSteps[`${activeGuide.id}:${step.stepNumber}`];
                  return (
                    <div
                      key={step.stepNumber}
                      className={`rounded-2xl border p-4 sm:p-5 transition ${
                        done
                          ? 'border-[var(--brand-primary)]/50 bg-[var(--bg-accent-soft)]/35'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-lg bg-[var(--brand-primary)] text-[var(--on-brand-primary)] text-xs font-bold flex items-center justify-center shrink-0">
                            {step.stepNumber}
                          </span>
                          <h3 className="font-bold text-base">{step.title}</h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleStep(activeGuide.id, step.stepNumber)}
                          aria-pressed={done}
                          aria-label={`Tandai langkah ${step.stepNumber} selesai`}
                          className="p-1.5 -mr-1.5 rounded-lg text-[var(--brand-primary)] hover:bg-[var(--bg-surface-soft)] shrink-0"
                        >
                          {done ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            <Circle className="w-5 h-5 text-[var(--text-muted)]" />
                          )}
                        </button>
                      </div>

                      <p className="text-sm text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                        {step.description}
                      </p>

                      {step.arabic && (
                        <div className="mt-3.5 rounded-xl bg-[var(--bg-surface)] p-4 border border-[var(--border-subtle)] space-y-2">
                          <p className="font-arabic text-2xl leading-[2.15] text-right">
                            {step.arabic}
                          </p>
                          {step.latin && (
                            <p className="text-xs italic text-[var(--brand-primary)]">
                              {step.latin}
                            </p>
                          )}
                          {step.translation && (
                            <p className="text-xs text-[var(--text-secondary)]">
                              Artinya: “{step.translation}”
                            </p>
                          )}
                        </div>
                      )}

                      {step.note && (
                        <p className="mt-2.5 text-xs text-[var(--brand-gold-text)] font-medium">
                          Catatan: {step.note}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          )}
        </section>
      </div>
    </div>
  );
}
