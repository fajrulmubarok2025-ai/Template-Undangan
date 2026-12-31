import { useRef, useState } from 'react';
import {
  Download,
  FileText,
  Share2,
  PenTool,
  Image as ImageIcon,
  Mail,
  MailOpen,
  RotateCcw,
  Repeat2,
  Search,
  Star,
  ChevronDown,
  PencilLine,
  Eye,
} from 'lucide-react';
import { CARD_THEMES, getCardDefaults, getCardTheme } from '../data/cardThemes';
import { LANGUAGES } from '../lib/i18n';
import type {
  AppPreferences,
  NaskahDocument,
  OrganizationProfile,
  SupportedLang,
} from '../types';
import { GreetingCardPreview } from './GreetingCardPreview';
import { ScaledPaperFrame } from './ScaledPaperFrame';
import {
  exportDualCardCombinedPng,
  exportDualCardPdf,
  exportNodeToPdf,
  exportNodeToPng,
  shareNodeToWhatsApp,
} from '../lib/exportUtils';

interface CardsStudioProps {
  docData: NaskahDocument;
  org: OrganizationProfile;
  prefs: AppPreferences;
  favoriteIds?: string[];
  onToggleFavorite?: (themeId: string) => void;
  onChange: (patch: Partial<NaskahDocument>) => void;
  onOpenSignature: () => void;
  onNotify: (title: string, message: string, type: 'export' | 'info') => void;
}

export function CardsStudio({
  docData,
  org,
  prefs,
  favoriteIds = [],
  onToggleFavorite,
  onChange,
  onOpenSignature,
  onNotify,
}: CardsStudioProps) {
  const [filter, setFilter] = useState<'all' | 'fav' | 'formal' | 'informal'>('all');
  const [themeSearch, setThemeSearch] = useState('');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('preview');
  const [waPhone, setWaPhone] = useState(docData.recipientPhone || '');
  const [busy, setBusy] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [showWaMenu, setShowWaMenu] = useState(false);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);
  const exportCardRef = useRef<HTMLDivElement | null>(null);
  const exportCardBackRef = useRef<HTMLDivElement | null>(null);

  const switchMobilePane = (pane: 'edit' | 'preview') => {
    setMobilePane(pane);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const favSet = new Set(favoriteIds);
  const favCount = CARD_THEMES.filter((t) => favSet.has(t.id)).length;

  const visibleThemes = CARD_THEMES.filter((t) => {
    const matchCat =
      filter === 'all'
        ? true
        : filter === 'fav'
        ? favSet.has(t.id)
        : t.category === filter;
    const q = themeSearch.trim().toLowerCase();
    if (!q) return matchCat;
    const defs = getCardDefaults(t, docData.language);
    return (
      matchCat &&
      ((t.title[docData.language] || t.title.id).toLowerCase().includes(q) ||
        (t.occasion[docData.language] || t.occasion.id).toLowerCase().includes(q) ||
        defs.heading.toLowerCase().includes(q))
    );
  }).sort((a, b) => Number(favSet.has(b.id)) - Number(favSet.has(a.id)));

  const activeTheme = getCardTheme(docData.cardThemeId);

  const selectTheme = (themeId: string, lang: SupportedLang = docData.language) => {
    const t = getCardTheme(themeId);
    const defs = getCardDefaults(t, lang);
    onChange({
      docKind: 'card',
      category: 'greeting',
      cardThemeId: themeId,
      cardSubheading: defs.subheading,
      cardHeading: defs.heading,
      cardMessage: defs.message,
      cardFooter: defs.footer,
      cardAccentColor: t.accentColor,
      title: `Kartu: ${defs.heading}`,
    });
  };

  const handleLanguageChange = (lang: SupportedLang) => {
    const defs = getCardDefaults(activeTheme, lang);
    onChange({
      language: lang,
      cardSubheading: defs.subheading,
      cardHeading: defs.heading,
      cardMessage: defs.message,
      cardFooter: defs.footer,
      title: `Kartu: ${defs.heading}`,
    });
  };

  const handleExportPng = async () => {
    if (!exportCardRef.current) return;
    setShowDownloadMenu(false);
    setBusy(true);
    try {
      await exportNodeToPng(exportCardRef.current, docData.cardHeading || 'kartu-ucapan');
      onNotify('Gambar Kartu Diunduh', 'Kartu ucapan PNG resolusi tinggi siap dibagikan.', 'export');
    } finally {
      setBusy(false);
    }
  };

  const handleExportPdf = async () => {
    if (!exportCardRef.current) return;
    setShowDownloadMenu(false);
    setBusy(true);
    try {
      await exportNodeToPdf(exportCardRef.current, docData.cardHeading || 'kartu-ucapan', 'landscape');
      onNotify('PDF Kartu Diunduh', 'Kartu ucapan berhasil diekspor sebagai PDF lanskap.', 'export');
    } finally {
      setBusy(false);
    }
  };

  const handleExportDualPdf = async () => {
    if (!exportCardRef.current || !exportCardBackRef.current) return;
    setShowDownloadMenu(false);
    setBusy(true);
    try {
      await exportDualCardPdf(
        exportCardRef.current,
        exportCardBackRef.current,
        docData.cardHeading || 'kartu-ucapan'
      );
      onNotify(
        'PDF 2 Sisi Diunduh',
        'Halaman 1 berisi sisi depan dan halaman 2 berisi sisi belakang kartu.',
        'export'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleExportDualPng = async () => {
    if (!exportCardRef.current || !exportCardBackRef.current) return;
    setShowDownloadMenu(false);
    setBusy(true);
    try {
      await exportDualCardCombinedPng(
        exportCardRef.current,
        exportCardBackRef.current,
        docData.cardHeading || 'kartu-ucapan'
      );
      onNotify(
        'Gambar 2 Sisi Diunduh',
        'Sisi depan dan belakang digabung rapi dalam satu gambar PNG.',
        'export'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleShareWa = async (mode: 'image' | 'pdf') => {
    if (!exportCardRef.current) return;
    setShowWaMenu(false);
    setBusy(true);
    try {
      const msg = `${docData.cardHeading}\n\n${docData.cardMessage}\n\n— ${docData.cardFooter || org.name}`;
      const { usedWebShare, waUrl } = await shareNodeToWhatsApp(
        exportCardRef.current,
        mode,
        waPhone,
        docData.cardHeading || 'kartu-ucapan',
        msg,
        'landscape'
      );
      if (!usedWebShare) {
        onNotify(
          `Siap Kirim via WhatsApp (${mode.toUpperCase()})`,
          'Berkas kartu sudah diunduh otomatis. Lampirkan berkas pada ruang obrolan WhatsApp yang terbuka.',
          'export'
        );
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      } else {
        onNotify('Berhasil Dibagikan', 'Kartu ucapan telah dibagikan melalui WhatsApp.', 'export');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReplayEnvelope = () => {
    setIsFlipped(false);
    setIsEnvelopeOpen(false);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5 overflow-x-clip">
      {/* Compact Header & Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 pb-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-stone-500 tracking-wide">
            {CARD_THEMES.length} Tema &amp; Kartu Siap Edit
          </p>
          <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-stone-900 leading-tight text-balance">
            Kartu Ucapan Digital
          </h1>
          <div className="gold-hairline" aria-hidden="true" />
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/70 rounded-lg self-start sm:self-auto">
          {(
            [
              ['all', 'Semua'],
              ...(favCount > 0 ? ([['fav', `Favorit (${favCount})`]] as const) : []),
              ['formal', 'Formal'],
              ['informal', 'Santai'],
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

      {/* Mobile Edit / Preview Switcher */}
      <div className="lg:hidden flex items-center gap-1 p-1 bg-stone-200/80 rounded-xl">
        <button
          type="button"
          onClick={() => switchMobilePane('preview')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg pressable ${
            mobilePane === 'preview' ? 'bg-white text-[#144535] shadow-xs' : 'text-stone-600'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          Kartu &amp; Tema
        </button>
        <button
          type="button"
          onClick={() => switchMobilePane('edit')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg pressable ${
            mobilePane === 'edit' ? 'bg-white text-[#144535] shadow-xs' : 'text-stone-600'
          }`}
        >
          <PencilLine className="w-3.5 h-3.5" />
          Edit Teks
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Live Card Canvas, Compact Export Dropdowns & Theme Gallery */}
        <div
          className={`lg:col-span-7 space-y-5 ${
            mobilePane === 'edit' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Compact Card Action Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (!isEnvelopeOpen) {
                    setIsEnvelopeOpen(true);
                  } else {
                    setIsFlipped(false);
                    setIsEnvelopeOpen(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white border border-stone-300 text-stone-800 rounded-lg hover:bg-stone-50 transition-colors"
              >
                {isEnvelopeOpen ? (
                  <>
                    <Mail className="w-3.5 h-3.5 text-[#144535]" />
                    Amplop
                  </>
                ) : (
                  <>
                    <MailOpen className="w-3.5 h-3.5 text-[#144535]" />
                    Buka
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isEnvelopeOpen) setIsEnvelopeOpen(true);
                  setIsFlipped((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-lg transition-colors ${
                  isFlipped
                    ? 'bg-[#144535] border-[#144535] text-white'
                    : 'bg-white border-stone-300 text-stone-800 hover:bg-stone-50'
                }`}
              >
                <Repeat2 className="w-3.5 h-3.5" />
                {isFlipped ? 'Depan' : 'Balik'}
              </button>
              {isEnvelopeOpen && (
                <button
                  type="button"
                  onClick={handleReplayEnvelope}
                  className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-200/60 transition-colors"
                  title="Tutup dan putar ulang efek amplop"
                  aria-label="Putar ulang amplop"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Combined Unduh Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setShowWaMenu(false);
                    setShowDownloadMenu((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-stone-300 text-stone-800 rounded-lg hover:bg-stone-50 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-[#144535]" />
                  Unduh
                  <ChevronDown className="w-3 h-3 text-stone-500" />
                </button>
                {showDownloadMenu && (
                  <div
                    className="absolute right-0 mt-1.5 w-48 bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-30 animate-menu-pop"
                    onMouseLeave={() => setShowDownloadMenu(false)}
                  >
                    <button
                      onClick={handleExportPng}
                      className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[#144535]" />
                      Gambar Depan (PNG)
                    </button>
                    <button
                      onClick={handleExportPdf}
                      className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#144535]" />
                      PDF Depan
                    </button>
                    <div className="my-1 border-t border-stone-100" />
                    <button
                      onClick={handleExportDualPng}
                      className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-stone-600" />
                      PNG (2 Sisi Gabung)
                    </button>
                    <button
                      onClick={handleExportDualPdf}
                      className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2"
                    >
                      <FileText className="w-3.5 h-3.5 text-stone-600" />
                      PDF (2 Sisi Halaman)
                    </button>
                  </div>
                )}
              </div>

              {/* Combined Bagikan WA Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setShowDownloadMenu(false);
                    setShowWaMenu((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-50 pressable whitespace-nowrap"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Kirim WA
                </button>
                {showWaMenu && (
                  <div
                    className="absolute right-0 mt-1.5 w-44 bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-30 animate-menu-pop"
                    onMouseLeave={() => setShowWaMenu(false)}
                  >
                    <button
                      onClick={() => handleShareWa('image')}
                      className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[#144535]" />
                      Gambar (PNG)
                    </button>
                    <button
                      onClick={() => handleShareWa('pdf')}
                      className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#144535]" />
                      Dokumen (PDF)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Interactive 3D Envelope & Flip Stage */}
          <div className="bg-[#ECEAE4] border border-stone-200 rounded-xl p-3 sm:p-5 overflow-hidden">
            <div
              className={`mx-auto ${
                prefs.deviceViewMode === 'mobile'
                  ? 'max-w-[360px] border-[6px] border-stone-800 rounded-[24px] p-2 bg-stone-900 shadow-xl'
                  : 'w-full'
              }`}
            >
              <ScaledPaperFrame
                baseWidth={760}
                scaleFactor={Math.min(1, prefs.previewScale / 100)}
              >
                <div className="relative w-[760px] aspect-[4/3] perspective-stage">
                  <div
                    className={`absolute inset-0 z-20 transition-opacity duration-500 ${
                      isEnvelopeOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
                    }`}
                  >
                    <div
                      className="absolute inset-0 rounded-sm shadow-[0_14px_38px_rgba(26,24,22,0.22)] border border-[#D4AF37]/40 overflow-hidden"
                      style={{
                        background:
                          'linear-gradient(145deg, #164435 0%, #0F3126 60%, #0A241C 100%)',
                      }}
                    >
                      <div
                        className="absolute inset-0 opacity-20"
                        style={{
                          background:
                            'linear-gradient(to top right, transparent 49.5%, #D4AF37 50%, transparent 50.5%), linear-gradient(to top left, transparent 49.5%, #D4AF37 50%, transparent 50.5%)',
                        }}
                      />
                      <div className="absolute inset-3.5 border border-[#D4AF37]/30 pointer-events-none" />
                      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center w-3/4">
                        <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5CFA0]/80 font-sans">
                          {docData.cardSubheading || activeTheme.occasion[docData.language]}
                        </p>
                        <p className="font-serif text-lg sm:text-xl text-[#FBF7EC] mt-1 truncate">
                          {docData.cardHeading || activeTheme.title[docData.language]}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`envelope-flap absolute top-0 left-0 right-0 h-[56%] ${
                        isEnvelopeOpen ? 'is-open' : ''
                      }`}
                    >
                      <svg
                        viewBox="0 0 100 56"
                        preserveAspectRatio="none"
                        className="w-full h-full drop-shadow-md"
                      >
                        <polygon
                          points="0,0 100,0 50,55"
                          fill="#1A4F3D"
                          stroke="#D4AF37"
                          strokeWidth="0.45"
                          strokeOpacity="0.65"
                        />
                      </svg>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsEnvelopeOpen(true)}
                      className="envelope-seal-btn seal-shimmer absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-[0_6px_22px_rgba(0,0,0,0.4)] border-2 border-[#F4DF9E]"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, #E7C86E 0%, #B88B2E 58%, #7C5A18 100%)',
                      }}
                      aria-label="Buka kartu ucapan"
                    >
                      <MailOpen className="w-5 h-5 text-[#1F1707]" />
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-[#1F1707] mt-0.5">
                        Buka
                      </span>
                    </button>
                  </div>

                  <div
                    className={`envelope-card-rise w-full h-full ${
                      isEnvelopeOpen ? 'is-revealed' : 'is-inside'
                    }`}
                  >
                    <div
                      onClick={() => setIsFlipped((v) => !v)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setIsFlipped((v) => !v);
                        }
                      }}
                      className={`flip-card-inner w-full h-full cursor-pointer ${
                        isFlipped ? 'is-flipped' : ''
                      }`}
                      aria-label="Balik kartu ucapan"
                    >
                      <div className="flip-card-face w-full h-full">
                        <GreetingCardPreview docData={docData} org={org} side="front" />
                      </div>
                      <div className="flip-card-face flip-card-back w-full h-full">
                        <GreetingCardPreview docData={docData} org={org} side="back" />
                      </div>
                    </div>
                  </div>
                </div>
              </ScaledPaperFrame>
            </div>
          </div>

          {/* Dedicated off-screen export faces */}
          <div
            className="fixed -left-[9999px] top-0 w-[760px] pointer-events-none space-y-6"
            aria-hidden="true"
          >
            <GreetingCardPreview ref={exportCardRef} docData={docData} org={org} side="front" />
            <GreetingCardPreview ref={exportCardBackRef} docData={docData} org={org} side="back" />
          </div>

          {/* Theme Gallery */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <h3 className="text-sm font-semibold text-stone-900">
                Tema &amp; Referensi Kartu ({visibleThemes.length})
              </h3>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={themeSearch}
                  onChange={(e) => setThemeSearch(e.target.value)}
                  placeholder="Cari acara (Idul Adha, Aqiqah...)"
                  className="pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] w-full sm:w-56"
                />
              </div>
            </div>
            {visibleThemes.length === 0 ? (
              <div className="py-10 px-6 bg-white border border-stone-200 rounded-xl flex flex-col items-center text-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-[#ECF2EE] text-[#144535] flex items-center justify-center">
                  <Search className="w-4 h-4" />
                </div>
                <p className="text-xs text-stone-600">
                  Tidak ada tema kartu yang cocok dengan pencarian Anda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setThemeSearch('');
                    setFilter('all');
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-[#144535] border border-[#144535]/30 rounded-lg hover:bg-[#ECF2EE]/60 pressable"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {visibleThemes.map((t) => {
                  const isSelected = docData.cardThemeId === t.id;
                  const isFav = favSet.has(t.id);
                  const defs = getCardDefaults(t, docData.language);
                  return (
                    <div
                      key={t.id}
                      className={`relative rounded-xl p-2 border stationery-card ${
                        isSelected
                          ? 'bg-white border-[#144535] ring-1 ring-[#144535]'
                          : 'bg-white border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      {onToggleFavorite && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(t.id);
                          }}
                          className={`absolute top-3.5 right-3.5 z-10 w-6 h-6 rounded-full flex items-center justify-center bg-white/90 shadow-xs pressable ${
                            isFav ? 'text-amber-500' : 'text-stone-400 hover:text-amber-500'
                          }`}
                          title={isFav ? 'Hapus dari favorit' : 'Tandai favorit'}
                          aria-label={isFav ? 'Hapus dari favorit' : 'Tandai favorit'}
                        >
                          <Star
                            key={isFav ? 'fav' : 'unfav'}
                            className={`w-3.5 h-3.5 ${isFav ? 'fill-current animate-star-pop' : ''}`}
                          />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => selectTheme(t.id)}
                        className="w-full text-left"
                      >
                        <GreetingCardPreview
                          compact
                          org={org}
                          docData={{
                            ...docData,
                            cardThemeId: t.id,
                            cardHeading: defs.heading,
                            cardSubheading: t.occasion[docData.language],
                            cardMessage: '',
                            cardFooter: '',
                            logoVisible: false,
                          }}
                        />
                        <div className="px-1 pt-2 pb-0.5">
                          <p className="text-xs font-semibold text-stone-900 truncate">
                            {t.occasion[docData.language]}
                          </p>
                          <p className="text-[11px] text-stone-500 truncate mt-0.5">
                            {t.title[docData.language]}
                          </p>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Content Customizer */}
        <div
          className={`lg:col-span-5 bg-white border border-stone-200 rounded-xl p-4 sm:p-6 space-y-4 ${
            mobilePane === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-stone-900">
            Isi &amp; Gaya Kartu
          </h2>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">
              Bahasa Kartu
            </label>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => handleLanguageChange(l.code)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                    docData.language === l.code
                      ? 'bg-[#144535] text-white border-[#144535]'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Subjudul / Nama Acara
            </label>
            <input
              type="text"
              value={docData.cardSubheading}
              onChange={(e) => onChange({ cardSubheading: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Judul Utama Ucapan
            </label>
            <input
              type="text"
              value={docData.cardHeading}
              onChange={(e) => onChange({ cardHeading: e.target.value, title: `Kartu: ${e.target.value}` })}
              className="w-full px-3 py-2 text-sm font-medium border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Pesan &amp; Doa
            </label>
            <textarea
              rows={4}
              value={docData.cardMessage}
              onChange={(e) => onChange({ cardMessage: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] resize-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Pengirim / Footer Kartu
            </label>
            <input
              type="text"
              value={docData.cardFooter}
              onChange={(e) => onChange({ cardFooter: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Nomor WhatsApp Tujuan (Opsional)
            </label>
            <input
              type="tel"
              value={waPhone}
              onChange={(e) => {
                setWaPhone(e.target.value);
                onChange({ recipientPhone: e.target.value });
              }}
              placeholder="Contoh: 081234567890"
              className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
            />
          </div>

          <div className="pt-2 border-t border-stone-100 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Sisi Belakang Kartu
            </p>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Detail Acara / Waktu &amp; Tempat
              </label>
              <textarea
                rows={2}
                value={docData.cardEventDetails || ''}
                onChange={(e) => {
                  onChange({ cardEventDetails: e.target.value });
                  if (!isEnvelopeOpen) setIsEnvelopeOpen(true);
                }}
                placeholder="Sabtu, 14 Februari 2026 · 09:00 WIB · Pendopo Utama"
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] resize-none leading-relaxed"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Catatan Tambahan / P.S.
              </label>
              <textarea
                rows={2}
                value={docData.cardPostscript || ''}
                onChange={(e) => onChange({ cardPostscript: e.target.value })}
                placeholder="Mohon konfirmasi kehadiran atau doa restu terbaik Anda."
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] resize-none leading-relaxed"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1.5">
                Tipografi
              </label>
              <div className="flex gap-1 p-1 bg-stone-100 rounded-lg">
                <button
                  onClick={() => onChange({ cardFontStyle: 'serif' })}
                  className={`flex-1 py-1.5 text-xs font-serif font-semibold rounded-md transition-colors ${
                    docData.cardFontStyle !== 'sans' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                  }`}
                >
                  Klasik
                </button>
                <button
                  onClick={() => onChange({ cardFontStyle: 'sans' })}
                  className={`flex-1 py-1.5 text-xs font-sans font-medium rounded-md transition-colors ${
                    docData.cardFontStyle === 'sans' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                  }`}
                >
                  Modern
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1.5">
                Warna Aksen
              </label>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {['#D4AF37', '#144535', '#7C7D5A', '#C99F66', '#A97864', '#9E9689'].map((c) => (
                  <button
                    key={c}
                    onClick={() => onChange({ cardAccentColor: c })}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      docData.cardAccentColor === c ? 'border-stone-900 scale-110' : 'border-transparent'
                    }`}
                    aria-label={`Warna aksen ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={docData.logoVisible}
                onChange={(e) => onChange({ logoVisible: e.target.checked })}
                className="rounded border-stone-300 text-[#144535] focus:ring-[#144535]"
              />
              Logo Instansi
            </label>
            <button
              type="button"
              onClick={onOpenSignature}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
            >
              <PenTool className="w-3.5 h-3.5" />
              {docData.signatureDataUrl ? 'Ubah TTD' : 'Tambah TTD'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
