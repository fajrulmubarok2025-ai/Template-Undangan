import { useRef, useState } from 'react';
import {
  FileText,
  FileDown,
  Share2,
  Hash,
  PenTool,
  Stamp,
  Image as ImageIcon,
  Wand2,
  Printer,
  BookmarkPlus,
  BookOpen,
  ChevronDown,
  PencilLine,
  Eye,
  X,
} from 'lucide-react';
import type {
  AppPreferences,
  NaskahDocument,
  OrganizationProfile,
  SupportedLang,
} from '../types';
import { LANGUAGES, formatLocalizedDate } from '../lib/i18n';
import { PLACEHOLDER_TOKENS, formatLetterNumber } from '../lib/letterNumber';
import { LetterPreview } from './LetterPreview';
import { ScaledPaperFrame } from './ScaledPaperFrame';
import {
  exportNodeToPdf,
  exportNodeToPng,
  exportToWord,
  shareNodeToWhatsApp,
} from '../lib/exportUtils';

interface LetterEditorStudioProps {
  docData: NaskahDocument;
  org: OrganizationProfile;
  isSaving: boolean;
  prefs: AppPreferences;
  onChange: (patch: Partial<NaskahDocument>) => void;
  onGenerateAutoNumber: () => void;
  onOpenSignature: () => void;
  onOpenOrg: () => void;
  onSaveAsTemplate: (name: string, description: string) => Promise<void>;
  onLogToAgenda: () => Promise<void>;
  onNotify: (title: string, message: string, type: 'export' | 'number' | 'info' | 'status') => void;
}

export function LetterEditorStudio({
  docData,
  org,
  isSaving,
  prefs,
  onChange,
  onGenerateAutoNumber,
  onOpenSignature,
  onOpenOrg,
  onSaveAsTemplate,
  onLogToAgenda,
  onNotify,
}: LetterEditorStudioProps) {
  const [editorTab, setEditorTab] = useState<'isi' | 'penerima' | 'tanda'>('isi');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [busy, setBusy] = useState(false);
  const [showWaMenu, setShowWaMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const previewRef = useRef<HTMLDivElement | null>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const switchMobilePane = (pane: 'edit' | 'preview') => {
    setMobilePane(pane);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const insertToken = (token: string) => {
    const el = bodyTextareaRef.current;
    if (!el) {
      onChange({ body: `${docData.body} ${token}` });
      return;
    }
    const start = el.selectionStart ?? docData.body.length;
    const end = el.selectionEnd ?? docData.body.length;
    const next = docData.body.slice(0, start) + token + docData.body.slice(end);
    onChange({ body: next });
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    }, 0);
  };

  const handleLanguageSwitch = (lang: SupportedLang) => {
    onChange({
      language: lang,
      dateText: formatLocalizedDate(lang),
    });
  };

  const handleExportPdf = async () => {
    if (!previewRef.current) return;
    setShowExportMenu(false);
    setBusy(true);
    try {
      await exportNodeToPdf(previewRef.current, docData.title, 'portrait');
      onNotify('Ekspor PDF Berhasil', `"${docData.title}" telah diunduh dalam format PDF.`, 'export');
    } finally {
      setBusy(false);
    }
  };

  const handleExportPng = async () => {
    if (!previewRef.current) return;
    setShowExportMenu(false);
    setBusy(true);
    try {
      await exportNodeToPng(previewRef.current, docData.title);
      onNotify('Gambar Surat Diunduh', `"${docData.title}" siap dikirim sebagai gambar.`, 'export');
    } finally {
      setBusy(false);
    }
  };

  const handleExportWord = async () => {
    setShowExportMenu(false);
    setBusy(true);
    try {
      await exportToWord(docData, org, prefs.headerFont);
      onNotify('Ekspor Word Berhasil', `"${docData.title}.docx" berhasil dibuat.`, 'export');
    } finally {
      setBusy(false);
    }
  };

  const handleShareWa = async (mode: 'image' | 'pdf') => {
    if (!previewRef.current) return;
    setShowWaMenu(false);
    setBusy(true);
    try {
      const msg = `${docData.subject || docData.title}\n\nKepada Yth. ${docData.recipientName}\n${
        docData.letterNumber ? `Nomor: ${docData.letterNumber}\n` : ''
      }\nMohon berkenan memeriksa lampiran surat resmi dari ${docData.orgName || org.name}.`;
      const { usedWebShare, waUrl } = await shareNodeToWhatsApp(
        previewRef.current,
        mode,
        docData.recipientPhone,
        docData.title,
        msg,
        'portrait'
      );
      if (!usedWebShare) {
        onNotify(
          `Siap Bagikan ke WhatsApp (${mode.toUpperCase()})`,
          'Berkas sudah diunduh. Lampirkan berkas tersebut di ruang chat WhatsApp yang terbuka.',
          'export'
        );
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      } else {
        onNotify('Dibagikan ke WhatsApp', `"${docData.title}" berhasil dibagikan.`, 'export');
      }
    } finally {
      setBusy(false);
    }
  };

  const nextPreviewNum = formatLetterNumber(
    org.numberFormat,
    org.nextSeqNumber,
    org.letterCode,
    docData.category === 'official' ? 'UND' : 'PRI'
  );

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-3.5 sm:py-5 space-y-3.5 sm:space-y-4 overflow-x-clip">
      {/* Compact Workspace Action Toolbar */}
      <div className="no-print bg-white border border-stone-200 rounded-xl px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="flex items-center gap-0.5 p-0.5 bg-stone-100 rounded-lg">
            <button
              onClick={() => onChange({ category: 'official', logoVisible: true, stampVisible: true })}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                docData.category === 'official'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Resmi
            </button>
            <button
              onClick={() => onChange({ category: 'unofficial', logoVisible: false, stampVisible: false })}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                docData.category === 'unofficial'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Pribadi
            </button>
          </div>

          <select
            value={docData.language}
            onChange={(e) => handleLanguageSwitch(e.target.value as SupportedLang)}
            className="px-2 py-1.5 text-xs font-medium bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:border-[#144535]"
            aria-label="Pilih bahasa surat"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <span className="hidden lg:inline text-[11px] text-stone-500 ml-1">
            {isSaving ? 'Menyimpan otomatis...' : `Draf otomatis · v${docData.revision}`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Combined Export & Actions Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowWaMenu(false);
                setShowExportMenu((v) => !v);
              }}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg hover:bg-stone-50 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Ekspor &amp; Aksi</span>
              <ChevronDown className="w-3 h-3 text-stone-500" />
            </button>
            {showExportMenu && (
              <div
                className="absolute right-0 mt-1.5 w-52 bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-30 animate-menu-pop"
                onMouseLeave={() => setShowExportMenu(false)}
              >
                <button
                  onClick={handleExportPdf}
                  className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2.5"
                >
                  <FileDown className="w-3.5 h-3.5 text-[#144535]" />
                  Unduh PDF
                </button>
                <button
                  onClick={handleExportWord}
                  className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2.5"
                >
                  <FileText className="w-3.5 h-3.5 text-[#144535]" />
                  Unduh Word (.docx)
                </button>
                <button
                  onClick={handleExportPng}
                  className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2.5"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#144535]" />
                  Unduh Gambar (PNG)
                </button>
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    window.print();
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2.5"
                >
                  <Printer className="w-3.5 h-3.5 text-stone-600" />
                  Cetak Surat
                </button>
                <div className="my-1 border-t border-stone-100" />
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    setTplName(docData.title || 'Template Baru');
                    setTplDesc(docData.subject || '');
                    setShowTemplateDialog(true);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2.5"
                >
                  <BookmarkPlus className="w-3.5 h-3.5 text-stone-600" />
                  Simpan sebagai Template
                </button>
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    void onLogToAgenda();
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-stone-800 hover:bg-stone-50 flex items-center gap-2.5"
                >
                  <BookOpen className="w-3.5 h-3.5 text-stone-600" />
                  Catat ke Agenda Surat
                </button>
              </div>
            )}
          </div>

          {/* Primary WhatsApp Share Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowExportMenu(false);
                setShowWaMenu((prev) => !prev);
              }}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-50 pressable whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Kirim WA</span>
            </button>
            {showWaMenu && (
              <div
                className="absolute right-0 mt-1.5 w-48 bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-30 animate-menu-pop"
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
                  <FileDown className="w-3.5 h-3.5 text-[#144535]" />
                  Dokumen (PDF)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Edit / Preview Switcher (prevents endless scrolling on phones/APK) */}
      <div className="no-print xl:hidden flex items-center gap-1 p-1 bg-stone-200/80 rounded-xl">
        <button
          type="button"
          onClick={() => switchMobilePane('edit')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg pressable ${
            mobilePane === 'edit' ? 'bg-white text-[#144535] shadow-xs' : 'text-stone-600'
          }`}
        >
          <PencilLine className="w-3.5 h-3.5" />
          Edit Surat
        </button>
        <button
          type="button"
          onClick={() => switchMobilePane('preview')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg pressable ${
            mobilePane === 'preview' ? 'bg-white text-[#144535] shadow-xs' : 'text-stone-600'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          Lihat Hasil
        </button>
      </div>

      {/* Main Studio Split Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left Editor Panel */}
        <aside
          className={`no-print xl:col-span-5 bg-white border border-stone-200 rounded-xl overflow-hidden ${
            mobilePane === 'preview' ? 'hidden xl:block' : 'block'
          }`}
        >
          <div className="flex border-b border-stone-200 bg-[#FAF9F6]">
            {(
              [
                ['isi', 'Isi & Nomor'],
                ['penerima', 'Penerima'],
                ['tanda', 'TTD & Stempel'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setEditorTab(key)}
                className={`flex-1 py-2.5 sm:py-3 px-1.5 sm:px-2 text-[11px] sm:text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                  editorTab === key
                    ? 'border-[#144535] text-[#144535] bg-white'
                    : 'border-transparent text-stone-500 hover:text-stone-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-5 space-y-4 xl:max-h-[calc(100vh-215px)] xl:overflow-y-auto studio-scroll">
            {editorTab === 'isi' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Judul Dokumen
                  </label>
                  <input
                    type="text"
                    value={docData.title}
                    onChange={(e) => onChange({ title: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-medium border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>

                {docData.category === 'official' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-stone-600">
                        Nomor Surat
                      </label>
                      <button
                        type="button"
                        onClick={onGenerateAutoNumber}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#144535] hover:underline"
                        title={`Buat: ${nextPreviewNum}`}
                      >
                        <Hash className="w-3 h-3" />
                        Nomor Otomatis
                      </button>
                    </div>
                    <input
                      type="text"
                      value={docData.letterNumber}
                      onChange={(e) => onChange({ letterNumber: e.target.value })}
                      placeholder={nextPreviewNum}
                      className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Kota
                    </label>
                    <input
                      type="text"
                      value={docData.city}
                      onChange={(e) => onChange({ city: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Tanggal Surat
                    </label>
                    <input
                      type="text"
                      value={docData.dateText}
                      onChange={(e) => onChange({ dateText: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                    />
                  </div>
                </div>

                {docData.category === 'official' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Lampiran
                      </label>
                      <input
                        type="text"
                        value={docData.attachment}
                        onChange={(e) => onChange({ attachment: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Perihal
                      </label>
                      <input
                        type="text"
                        value={docData.subject}
                        onChange={(e) => onChange({ subject: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Salam Pembuka
                  </label>
                  <input
                    type="text"
                    value={docData.salutation}
                    onChange={(e) => onChange({ salutation: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-stone-600">
                      Isi Surat
                    </label>
                    <span className="text-[10.5px] text-stone-400">
                      Sisip cepat:
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {PLACEHOLDER_TOKENS.slice(0, 5).map((item) => (
                      <button
                        key={item.token}
                        type="button"
                        onClick={() => insertToken(item.token)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-mono bg-[#FAF9F6] border border-stone-200 rounded text-stone-700 hover:border-[#144535] hover:text-[#144535] transition-colors"
                      >
                        <Wand2 className="w-2.5 h-2.5" />
                        {item.token}
                      </button>
                    ))}
                  </div>
                  <textarea
                    ref={bodyTextareaRef}
                    rows={9}
                    dir={docData.language === 'ar' ? 'rtl' : 'ltr'}
                    value={docData.body}
                    onChange={(e) => onChange({ body: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm leading-relaxed border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Kalimat Penutup
                  </label>
                  <textarea
                    rows={3}
                    dir={docData.language === 'ar' ? 'rtl' : 'ltr'}
                    value={docData.closing}
                    onChange={(e) => onChange({ closing: e.target.value })}
                    className="w-full px-3 py-2 text-xs leading-relaxed border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
              </>
            )}

            {editorTab === 'penerima' && (
              <>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Data di bawah otomatis mengisi token seperti{' '}
                  <code className="font-mono text-[#144535]">{'{{nama}}'}</code> dan{' '}
                  <code className="font-mono text-[#144535]">{'{{instansi}}'}</code> pada surat.
                </p>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Nama Penerima
                  </label>
                  <input
                    type="text"
                    value={docData.recipientName}
                    onChange={(e) => onChange({ recipientName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Instansi / Organisasi Penerima
                  </label>
                  <input
                    type="text"
                    value={docData.recipientOrg}
                    onChange={(e) => onChange({ recipientOrg: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Alamat Penerima
                  </label>
                  <textarea
                    rows={2}
                    value={docData.recipientAddress}
                    onChange={(e) => onChange({ recipientAddress: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Nomor WhatsApp Penerima
                  </label>
                  <input
                    type="tel"
                    value={docData.recipientPhone}
                    onChange={(e) => onChange({ recipientPhone: e.target.value })}
                    placeholder="081234567890"
                    className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>

                <div className="pt-4 border-t border-stone-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-800">Kop Surat Instansi</span>
                    <button
                      type="button"
                      onClick={onOpenOrg}
                      className="text-xs font-medium text-[#144535] hover:underline"
                    >
                      Atur Kop, Logo &amp; Font
                    </button>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={docData.logoVisible}
                      onChange={(e) => onChange({ logoVisible: e.target.checked })}
                      className="rounded border-stone-300 text-[#144535]"
                    />
                    Tampilkan kop surat &amp; logo instansi
                  </label>
                </div>
              </>
            )}

            {editorTab === 'tanda' && (
              <>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Nama Penandatangan
                    </label>
                    <input
                      type="text"
                      value={docData.signerName}
                      onChange={(e) => onChange({ signerName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        Jabatan
                      </label>
                      <input
                        type="text"
                        value={docData.signerTitle}
                        onChange={(e) => onChange({ signerTitle: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1">
                        NIP / ID
                      </label>
                      <input
                        type="text"
                        value={docData.signerNip}
                        onChange={(e) => onChange({ signerNip: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-800">Tanda Tangan Digital</span>
                    {docData.signatureDataUrl && (
                      <button
                        type="button"
                        onClick={() => onChange({ signatureDataUrl: '' })}
                        className="text-[11px] text-red-600 hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <div className="h-24 bg-[#FAF9F6] border border-stone-200 rounded-lg flex items-center justify-center">
                    {docData.signatureDataUrl ? (
                      <img
                        src={docData.signatureDataUrl}
                        alt="Tanda tangan"
                        className="max-h-20 object-contain mix-blend-multiply"
                      />
                    ) : (
                      <span className="text-xs text-stone-400">Belum ditandatangani</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onOpenSignature}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    {docData.signatureDataUrl ? 'Ganti Tanda Tangan' : 'Buat Tanda Tangan Digital'}
                  </button>
                </div>

                <div className="pt-3 border-t border-stone-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={docData.stampVisible}
                        onChange={(e) => onChange({ stampVisible: e.target.checked })}
                        className="rounded border-stone-300 text-[#144535]"
                      />
                      <Stamp className="w-3.5 h-3.5 text-[#144535]" />
                      Tampilkan Stempel Resmi
                    </label>
                    <button
                      type="button"
                      onClick={onOpenOrg}
                      className="text-[11px] font-medium text-[#144535] hover:underline"
                    >
                      Atur Stempel
                    </button>
                  </div>

                  {docData.stampVisible && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={docData.stampTextTop}
                        onChange={(e) => onChange({ stampTextTop: e.target.value })}
                        placeholder="Teks atas stempel"
                        className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                      />
                      <input
                        type="text"
                        value={docData.stampCenterText}
                        onChange={(e) => onChange({ stampCenterText: e.target.value })}
                        placeholder="Teks tengah"
                        className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Right Live A4 Archival Preview */}
        <section
          className={`xl:col-span-7 pb-6 min-w-0 w-full ${
            mobilePane === 'edit' ? 'hidden xl:block' : 'block'
          }`}
        >
          {prefs.deviceViewMode === 'mobile' ? (
            <div className="flex justify-center">
              <div className="w-full max-w-[390px] border-[6px] border-stone-800 rounded-[28px] overflow-hidden bg-white shadow-xl">
                <ScaledPaperFrame baseWidth={794} scaleFactor={Math.min(1, prefs.previewScale / 100)}>
                  <LetterPreview docData={docData} org={org} headerFont={prefs.headerFont} />
                </ScaledPaperFrame>
              </div>
            </div>
          ) : (
            <ScaledPaperFrame
              baseWidth={794}
              scaleFactor={prefs.previewScale / 100}
              allowOverflowDesktop={prefs.deviceViewMode === 'desktop' && prefs.previewScale > 100}
            >
              <div className="paper-shadow rounded-[2px]">
                <LetterPreview docData={docData} org={org} headerFont={prefs.headerFont} />
              </div>
            </ScaledPaperFrame>
          )}

          {/* Dedicated crisp unscaled A4 off-screen node for PDF/PNG/WhatsApp export */}
          <div
            className="no-print fixed -left-[9999px] top-0 w-[794px] pointer-events-none"
            aria-hidden="true"
          >
            <LetterPreview
              ref={previewRef}
              docData={docData}
              org={org}
              headerFont={prefs.headerFont}
            />
          </div>
        </section>
      </div>

      {/* Save as Custom Organization Template Modal */}
      {showTemplateDialog && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-modal-backdrop"
          onClick={() => setShowTemplateDialog(false)}
        >
          <form
            className="w-full max-w-md bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden animate-modal-panel"
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (!tplName.trim()) return;
              await onSaveAsTemplate(tplName.trim(), tplDesc.trim());
              setShowTemplateDialog(false);
            }}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
              <h3 className="text-sm font-semibold text-stone-900">
                Simpan sebagai Template Kustom
              </h3>
              <button
                type="button"
                onClick={() => setShowTemplateDialog(false)}
                className="p-1 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Nama Template *
                </label>
                <input
                  type="text"
                  required
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder="Contoh: Surat Tugas Dinas Luar"
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Deskripsi Singkat (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={tplDesc}
                  onChange={(e) => setTplDesc(e.target.value)}
                  placeholder="Kapan template ini biasa digunakan"
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] resize-none"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 bg-stone-50 border-t border-stone-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTemplateDialog(false)}
                className="px-3.5 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226]"
              >
                Simpan Template
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
