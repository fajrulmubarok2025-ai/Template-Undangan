import { useRef, useState } from 'react';
import {
  Download,
  FileText,
  Share2,
  CloudUpload,
  PenTool,
  Image as ImageIcon,
  Mail,
  MailOpen,
  RotateCcw,
  Repeat2,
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
  isSignedIn: boolean;
  prefs: AppPreferences;
  onChange: (patch: Partial<NaskahDocument>) => void;
  onSaveCloud: () => Promise<void>;
  onOpenSignature: () => void;
  onNotify: (title: string, message: string, type: 'export' | 'info') => void;
}

export function CardsStudio({
  docData,
  org,
  isSignedIn,
  prefs,
  onChange,
  onSaveCloud,
  onOpenSignature,
  onNotify,
}: CardsStudioProps) {
  const [filter, setFilter] = useState<'all' | 'formal' | 'informal'>('all');
  const [waPhone, setWaPhone] = useState(docData.recipientPhone || '');
  const [busy, setBusy] = useState(false);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);
  const exportCardRef = useRef<HTMLDivElement | null>(null);
  const exportCardBackRef = useRef<HTMLDivElement | null>(null);

  const visibleThemes = CARD_THEMES.filter((t) => filter === 'all' || t.category === filter);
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
    <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6 overflow-x-clip">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs font-medium text-stone-500 tracking-wide">
            Studio Desain · Formal &amp; Informal
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 mt-1 text-balance">
            Kartu Ucapan Digital
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg">
            {(
              [
                ['all', 'Semua'],
                ['formal', 'Acara Formal'],
                ['informal', 'Informal'],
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
          {isSignedIn && (
            <button
              onClick={onSaveCloud}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors whitespace-nowrap"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              Simpan ke Cloud
            </button>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Card Canvas & Export Actions */}
        <div className="lg:col-span-7 space-y-5">
          {/* Animation Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-stone-300 text-stone-800 rounded-lg hover:bg-stone-50 transition-colors"
              >
                {isEnvelopeOpen ? (
                  <>
                    <Mail className="w-3.5 h-3.5 text-[#144535]" />
                    Masukkan ke Amplop
                  </>
                ) : (
                  <>
                    <MailOpen className="w-3.5 h-3.5 text-[#144535]" />
                    Buka Amplop
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isEnvelopeOpen) setIsEnvelopeOpen(true);
                  setIsFlipped((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors ${
                  isFlipped
                    ? 'bg-[#144535] border-[#144535] text-white'
                    : 'bg-white border-stone-300 text-stone-800 hover:bg-stone-50'
                }`}
              >
                <Repeat2 className="w-3.5 h-3.5" />
                {isFlipped ? 'Lihat Sisi Depan' : 'Balik Kartu'}
              </button>
              {isEnvelopeOpen && (
                <button
                  type="button"
                  onClick={handleReplayEnvelope}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-200/60 transition-colors"
                  title="Tutup dan putar ulang efek amplop"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Putar Ulang
                </button>
              )}
            </div>
            <span className="text-[11px] text-stone-500">
              {!isEnvelopeOpen
                ? 'Klik segel emas untuk membuka'
                : isFlipped
                ? 'Sisi Belakang · Klik kartu untuk membalik'
                : 'Sisi Depan · Klik kartu untuk membalik'}
            </span>
          </div>

          {/* Interactive 3D Envelope & Flip Stage (auto-scales smoothly for phone/APK screens) */}
          <div className="bg-[#ECEAE4] border border-stone-200 rounded-xl p-3 sm:p-6 overflow-hidden">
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
                  {/* Envelope Shell (shown smoothly when closed) */}
                  <div
                    className={`absolute inset-0 z-20 transition-opacity duration-500 ${
                      isEnvelopeOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
                    }`}
                  >
                    {/* Envelope Back / Body */}
                    <div
                      className="absolute inset-0 rounded-sm shadow-[0_14px_38px_rgba(26,24,22,0.22)] border border-[#D4AF37]/40 overflow-hidden"
                      style={{
                        background:
                          'linear-gradient(145deg, #164435 0%, #0F3126 60%, #0A241C 100%)',
                      }}
                    >
                      {/* Subtle diagonal paper fold lines */}
                      <div
                        className="absolute inset-0 opacity-20"
                        style={{
                          background:
                            'linear-gradient(to top right, transparent 49.5%, #D4AF37 50%, transparent 50.5%), linear-gradient(to top left, transparent 49.5%, #D4AF37 50%, transparent 50.5%)',
                        }}
                      />
                      <div className="absolute inset-3.5 border border-[#D4AF37]/30 pointer-events-none" />
                      {/* Recipient label preview */}
                      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center w-3/4">
                        <p className="text-[10px] tracking-[0.22em] uppercase text-[#E5CFA0]/80 font-sans">
                          {docData.cardSubheading || activeTheme.occasion[docData.language]}
                        </p>
                        <p className="font-serif text-lg sm:text-xl text-[#FBF7EC] mt-1 truncate">
                          {docData.cardHeading || activeTheme.title[docData.language]}
                        </p>
                      </div>
                    </div>

                    {/* Animated Triangular Flap */}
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

                    {/* Clickable Antique Gold Wax Seal */}
                    <button
                      type="button"
                      onClick={() => setIsEnvelopeOpen(true)}
                      className="envelope-seal-btn absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-[0_6px_22px_rgba(0,0,0,0.4)] border-2 border-[#F4DF9E]"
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

                  {/* 3D Flip Card Rising Out of Envelope */}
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
                      {/* Front Face */}
                      <div className="flip-card-face w-full h-full">
                        <GreetingCardPreview
                          docData={docData}
                          org={org}
                          side="front"
                        />
                      </div>
                      {/* Back Face */}
                      <div className="flip-card-face flip-card-back w-full h-full">
                        <GreetingCardPreview
                          docData={docData}
                          org={org}
                          side="back"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </ScaledPaperFrame>
            </div>
          </div>

          {/* Dedicated clean off-screen front & back faces for crisp PNG/PDF/WA exports */}
          <div
            className="fixed -left-[9999px] top-0 w-[760px] pointer-events-none space-y-6"
            aria-hidden="true"
          >
            <GreetingCardPreview ref={exportCardRef} docData={docData} org={org} side="front" />
            <GreetingCardPreview ref={exportCardBackRef} docData={docData} org={org} side="back" />
          </div>

          {/* Export & WhatsApp Sharing Strip */}
          <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleExportPng}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Unduh Gambar (PNG)
              </button>
              <button
                onClick={handleExportPdf}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg hover:bg-stone-50 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                Unduh PDF
              </button>
              <button
                onClick={handleExportDualPng}
                disabled={busy}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#144535]/35 bg-[#ECF2EE]/60 text-[#144535] rounded-lg hover:bg-[#ECF2EE] disabled:opacity-50 transition-colors whitespace-nowrap"
                title="Gabungkan sisi depan dan belakang dalam satu berkas PNG"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                PNG (2 Sisi)
              </button>
              <button
                onClick={handleExportDualPdf}
                disabled={busy}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#144535]/35 bg-[#ECF2EE]/60 text-[#144535] rounded-lg hover:bg-[#ECF2EE] disabled:opacity-50 transition-colors whitespace-nowrap"
                title="PDF lanskap 2 halaman (depan & belakang)"
              >
                <FileText className="w-3.5 h-3.5" />
                PDF (2 Sisi)
              </button>
              <button
                onClick={handleShareWa.bind(null, 'image')}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-emerald-700/30 bg-emerald-50 text-emerald-900 rounded-lg hover:bg-emerald-100 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                WA (Gambar)
              </button>
              <button
                onClick={handleShareWa.bind(null, 'pdf')}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg hover:bg-stone-50 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                WA (PDF)
              </button>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-3 border-t border-stone-100">
              <label className="text-xs font-medium text-stone-600 shrink-0">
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
                className="flex-1 px-3 py-1.5 text-xs font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
              />
            </div>
          </div>

          {/* Theme Gallery */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-stone-900">Pilihan Tema Kartu</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {visibleThemes.map((t) => {
                const isSelected = docData.cardThemeId === t.id;
                const defs = getCardDefaults(t, docData.language);
                return (
                  <button
                    key={t.id}
                    onClick={() => selectTheme(t.id)}
                    className={`group text-left rounded-xl p-2 border transition-colors ${
                      isSelected
                        ? 'bg-white border-[#144535] ring-1 ring-[#144535]'
                        : 'bg-white border-stone-200 hover:border-stone-400'
                    }`}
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
                    <div className="px-1 pt-2.5 pb-1">
                      <p className="text-xs font-semibold text-stone-900 truncate">
                        {t.title[docData.language]}
                      </p>
                      <p className="text-[11px] text-stone-500 truncate mt-0.5">
                        {t.occasion[docData.language]} · {t.category === 'formal' ? 'Formal' : 'Informal'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Content Customizer */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-5 sm:p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-stone-900">
            Kustomisasi Isi Kartu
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
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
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
              className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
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
              className="w-full px-3.5 py-2 text-sm font-medium border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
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
              className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] resize-none leading-relaxed"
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
              className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
            />
          </div>

          <div className="pt-2 border-t border-stone-100 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Sisi Belakang Kartu (Saat Dibalik)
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
                className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] resize-none leading-relaxed"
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
                className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] resize-none leading-relaxed"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1.5">
                Gaya Tipografi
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
                Warna Aksen Ornamen
              </label>
              <div className="flex items-center gap-2 pt-1">
                {['#D4AF37', '#144535', '#7C7D5A', '#C99F66', '#9E9689'].map((c) => (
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

          <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={docData.logoVisible}
                onChange={(e) => onChange({ logoVisible: e.target.checked })}
                className="rounded border-stone-300 text-[#144535] focus:ring-[#144535]"
              />
              Tampilkan Logo Instansi
            </label>
            <button
              onClick={onOpenSignature}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
            >
              <PenTool className="w-3.5 h-3.5" />
              {docData.signatureDataUrl ? 'Ubah Tanda Tangan' : 'Tambah Tanda Tangan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
