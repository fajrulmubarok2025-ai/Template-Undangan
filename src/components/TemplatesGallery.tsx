import { useState } from 'react';
import { ArrowRight, BookmarkCheck, Search, Star, Trash2 } from 'lucide-react';
import { LETTER_TEMPLATES } from '../data/templates';
import { LANGUAGES } from '../lib/i18n';
import type { CustomTemplate, LetterTemplate, SupportedLang } from '../types';

interface TemplatesGalleryProps {
  currentLang: SupportedLang;
  customTemplates: CustomTemplate[];
  favoriteIds?: string[];
  onToggleFavorite?: (templateId: string) => void;
  onSelectTemplate: (template: LetterTemplate, lang: SupportedLang) => void;
  onSelectCustomTemplate: (tpl: CustomTemplate) => void;
  onDeleteCustomTemplate: (tplId: string) => void;
  onOpenCards: () => void;
}

export function TemplatesGallery({
  currentLang,
  customTemplates,
  favoriteIds = [],
  onToggleFavorite,
  onSelectTemplate,
  onSelectCustomTemplate,
  onDeleteCustomTemplate,
  onOpenCards,
}: TemplatesGalleryProps) {
  const [filter, setFilter] = useState<'all' | 'fav' | 'official' | 'unofficial'>('all');
  const [previewLang, setPreviewLang] = useState<SupportedLang>(currentLang);
  const [search, setSearch] = useState('');

  const favSet = new Set(favoriteIds);
  const filtered = LETTER_TEMPLATES.filter((t) => {
    const matchCat =
      filter === 'all'
        ? true
        : filter === 'fav'
        ? favSet.has(t.id)
        : t.category === filter;
    const lbl = t.labels[previewLang] || t.labels.id;
    const content = t.content[previewLang] || t.content.id;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      lbl.name.toLowerCase().includes(q) ||
      lbl.description.toLowerCase().includes(q) ||
      lbl.badge.toLowerCase().includes(q) ||
      content.title.toLowerCase().includes(q) ||
      content.defaultLetterCode.toLowerCase().includes(q);
    return matchCat && matchSearch;
  }).sort((a, b) => Number(favSet.has(b.id)) - Number(favSet.has(a.id)));

  const officialCount = LETTER_TEMPLATES.filter((t) => t.category === 'official').length;
  const unofficialCount = LETTER_TEMPLATES.filter((t) => t.category === 'unofficial').length;
  const favCount = LETTER_TEMPLATES.filter((t) => favSet.has(t.id)).length;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-stone-200 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-stone-500 tracking-wide">
            Pustaka Naskah · {LETTER_TEMPLATES.length} Template Siap Edit · 5 Bahasa
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 leading-tight text-balance">
            Template Surat Resmi &amp; Tidak Resmi
          </h1>
          <div className="gold-hairline" aria-hidden="true" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari template..."
              className="pl-9 pr-3 py-2 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] w-48"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/70 rounded-lg">
            {(
              [
                ['all', `Semua (${LETTER_TEMPLATES.length})`],
                ...(favCount > 0 ? ([['fav', `Favorit (${favCount})`]] as const) : []),
                ['official', `Resmi (${officialCount})`],
                ['unofficial', `Tidak Resmi (${unofficialCount})`],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setFilter(val)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === val
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Language selector strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-stone-500 mr-1">Bahasa Template:</span>
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => setPreviewLang(l.code)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                previewLang === l.code
                  ? 'bg-[#144535] text-white border-[#144535]'
                  : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
              }`}
            >
              {l.nativeName}
            </button>
          ))}
        </div>
        <button
          onClick={onOpenCards}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#144535] hover:underline"
        >
          Lihat Studio Kartu Ucapan Digital
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Custom Organization Templates Section */}
      {customTemplates.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <BookmarkCheck className="w-4 h-4 text-[#144535]" />
            <h2 className="text-sm font-semibold text-stone-900">
              Template Kustom Instansi ({customTemplates.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {customTemplates
              .filter((tpl) => {
                const matchCat = filter === 'all' || tpl.category === filter;
                const q = search.trim().toLowerCase();
                return (
                  matchCat &&
                  (!q ||
                    tpl.name.toLowerCase().includes(q) ||
                    (tpl.description || '').toLowerCase().includes(q))
                );
              })
              .map((tpl) => (
                <div
                  key={tpl.id}
                  className="bg-white border border-[#144535]/30 rounded-xl p-6 flex flex-col justify-between stationery-card"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                      <span>
                        <strong className="text-[#144535] font-medium">Kustom</strong> ·{' '}
                        {tpl.category === 'official' ? 'Resmi' : 'Tidak Resmi'} ·{' '}
                        {tpl.language.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomTemplate(tpl.id)}
                        className="p-1 text-stone-400 hover:text-red-700 rounded transition-colors pressable"
                        title="Hapus template kustom"
                        aria-label={`Hapus ${tpl.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-stone-900 leading-snug">
                      {tpl.name}
                    </h3>
                    {tpl.description && (
                      <p className="text-xs text-stone-600 leading-relaxed">{tpl.description}</p>
                    )}
                    <div className="bg-[#FAF9F6] border border-stone-200/70 rounded-lg p-3 text-xs text-stone-600 line-clamp-3 font-serif">
                      {tpl.body}
                    </div>
                  </div>
                  <button
                    onClick={() => onSelectCustomTemplate(tpl)}
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] pressable"
                  >
                    Gunakan Template Kustom
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
          </div>
          <div className="border-t border-stone-200 pt-2" />
        </section>
      )}

      {/* Clean Editorial Template Grid (zero pill sandwiches!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((tpl) => {
          const lbl = tpl.labels[previewLang] || tpl.labels.id;
          const content = tpl.content[previewLang] || tpl.content.id;
          const isRtl = previewLang === 'ar';
          return (
            <div
              key={tpl.id}
              className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between hover:border-[#144535]/50 stationery-card"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium text-[#144535] truncate">{lbl.badge}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{content.defaultLetterCode}</span>
                  </div>
                  {onToggleFavorite && (
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(tpl.id)}
                      className={`p-1.5 rounded-md transition-colors shrink-0 pressable ${
                        favSet.has(tpl.id)
                          ? 'text-amber-500 hover:bg-amber-50'
                          : 'text-stone-300 hover:text-amber-500 hover:bg-stone-100'
                      }`}
                      title={favSet.has(tpl.id) ? 'Hapus dari favorit' : 'Tandai favorit'}
                      aria-label={favSet.has(tpl.id) ? 'Hapus dari favorit' : 'Tandai favorit'}
                    >
                      <Star
                        key={favSet.has(tpl.id) ? 'fav' : 'unfav'}
                        className={`w-4 h-4 ${
                          favSet.has(tpl.id) ? 'fill-current animate-star-pop' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>
                <h2
                  dir={isRtl ? 'rtl' : 'ltr'}
                  className={`${
                    isRtl ? 'font-arabic text-2xl' : 'font-serif text-2xl'
                  } font-semibold text-stone-900 leading-snug`}
                >
                  {lbl.name}
                </h2>
                <p className="text-sm text-stone-600 leading-relaxed">{lbl.description}</p>

                {/* Quiet excerpt of actual template prose */}
                <div
                  dir={isRtl ? 'rtl' : 'ltr'}
                  className="bg-[#FAF9F6] border border-stone-200/70 rounded-lg p-3.5 text-xs text-stone-600 leading-relaxed line-clamp-3 font-serif"
                >
                  {content.body}
                </div>
              </div>

              <button
                onClick={() => onSelectTemplate(tpl, previewLang)}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] pressable"
              >
                Gunakan Template Ini
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 px-6 bg-white border border-stone-200 rounded-xl flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#ECF2EE] text-[#144535] flex items-center justify-center">
            <Search className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="font-serif text-xl font-semibold text-stone-900">
              Template tidak ditemukan
            </p>
            <p className="text-xs text-stone-500">
              Tidak ada template yang cocok dengan kata kunci atau filter saat ini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
            className="mt-1 px-4 py-2 text-xs font-medium text-[#144535] border border-[#144535]/30 rounded-lg hover:bg-[#ECF2EE]/60 pressable"
          >
            Tampilkan Semua Template
          </button>
        </div>
      )}
    </div>
  );
}
