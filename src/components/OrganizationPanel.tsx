import { useState, type ChangeEvent } from 'react';
import { Upload, Save, PenTool, Trash2, RefreshCw } from 'lucide-react';
import type {
  OrganizationProfile,
  HeaderStyle,
  StampShape,
  LetterheadFontId,
} from '../types';
import { compressImageFile } from '../lib/imageUtils';
import { formatLetterNumber } from '../lib/letterNumber';
import {
  DEFAULT_LETTERHEAD_FONT,
  LETTERHEAD_FONTS,
  getLetterheadFont,
} from '../lib/letterheadFonts';
import { DEFAULT_ORG_EMBLEM_URL } from '../data/templates';
import { StampSvg } from './StampSvg';

interface OrganizationPanelProps {
  org: OrganizationProfile;
  isSignedIn: boolean;
  headerFont?: LetterheadFontId;
  onChangeHeaderFont?: (font: LetterheadFontId) => void;
  onChange: (patch: Partial<OrganizationProfile>) => void;
  onSaveCloud: () => Promise<void>;
  onOpenSignature: () => void;
}

export function OrganizationPanel({
  org,
  isSignedIn,
  headerFont = DEFAULT_LETTERHEAD_FONT,
  onChangeHeaderFont,
  onChange,
  onSaveCloud,
  onOpenSignature,
}: OrganizationPanelProps) {
  const [saving, setSaving] = useState(false);
  const activeKopFont = getLetterheadFont(headerFont);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 300, true);
    onChange({ logoDataUrl: dataUrl, showDefaultCrest: false });
  };

  const handleStampUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 320, true);
    onChange({ stampDataUrl: dataUrl });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveCloud();
    } finally {
      setSaving(false);
    }
  };

  const sampleNumber = formatLetterNumber(
    org.numberFormat,
    org.nextSeqNumber,
    org.letterCode,
    'UND'
  );
  const resolvedLogo = org.logoDataUrl || (org.showDefaultCrest ? DEFAULT_ORG_EMBLEM_URL : '');

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs font-medium text-stone-500 tracking-wide">
            Identitas Resmi · Kop Surat, Nomor Otomatis &amp; Stempel
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 mt-1">
            Profil Instansi
          </h1>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Menyimpan...' : isSignedIn ? 'Simpan ke Cloud' : 'Terapkan Profil'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Organization Details & Letterhead */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Data Lembaga &amp; Logo Kop
            </h2>

            <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-stone-100">
              <div className="w-20 h-20 rounded-xl border border-stone-200 bg-[#FAF9F6] flex items-center justify-center overflow-hidden shrink-0">
                {resolvedLogo ? (
                  <img
                    src={resolvedLogo}
                    alt={org.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-contain"
                  />
                ) : (
                  <span className="text-[11px] text-stone-400">Tanpa Logo</span>
                )}
              </div>
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-stone-900 text-white rounded-lg cursor-pointer hover:bg-stone-800 transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Unggah Logo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoUpload}
                      className="sr-only"
                    />
                  </label>
                  {org.logoDataUrl && (
                    <button
                      onClick={() => onChange({ logoDataUrl: '', showDefaultCrest: true })}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-300 rounded-lg text-stone-700 hover:bg-stone-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Gunakan Lambang Bawaan
                    </button>
                  )}
                </div>
                <p className="text-xs text-stone-500">
                  PNG transparan disarankan. Otomatis dioptimalkan untuk ekspor PDF/Word.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Nama Instansi / Perusahaan / Yayasan
                </label>
                <input
                  type="text"
                  value={org.name}
                  onChange={(e) => onChange({ name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Induk Lembaga / Sub-Header (Opsional)
                </label>
                <input
                  type="text"
                  value={org.parentName}
                  onChange={(e) => onChange({ parentName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Slogan / Motto
                </label>
                <input
                  type="text"
                  value={org.tagline}
                  onChange={(e) => onChange({ tagline: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Alamat Lengkap
                </label>
                <input
                  type="text"
                  value={org.address}
                  onChange={(e) => onChange({ address: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Kota</label>
                <input
                  type="text"
                  value={org.city}
                  onChange={(e) => onChange({ city: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Telepon</label>
                <input
                  type="text"
                  value={org.phone}
                  onChange={(e) => onChange({ phone: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Email</label>
                <input
                  type="email"
                  value={org.email}
                  onChange={(e) => onChange({ email: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Website</label>
                <input
                  type="text"
                  value={org.website}
                  onChange={(e) => onChange({ website: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-2">
                  Gaya Kop Surat
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['classic', 'Klasik Garis Ganda'],
                      ['modern', 'Modern'],
                      ['minimal', 'Minimalis'],
                      ['centered', 'Simetris Tengah'],
                    ] as [HeaderStyle, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => onChange({ headerStyle: val })}
                      className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                        org.headerStyle === val
                          ? 'bg-[#144535] text-white border-[#144535]'
                          : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-2">
                  Warna Utama Kop
                </label>
                <div className="flex items-center gap-2.5 pt-1">
                  {['#144535', '#1E3A8A', '#1A1816', '#7C2D12', '#4A1D24'].map((c) => (
                    <button
                      key={c}
                      onClick={() => onChange({ primaryColor: c })}
                      style={{ backgroundColor: c }}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        org.primaryColor === c ? 'border-stone-900 scale-110' : 'border-transparent'
                      }`}
                      aria-label={`Pilih warna ${c}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Dedicated Letterhead Font Family Selector */}
            <div className="pt-4 border-t border-stone-100 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label className="block text-xs font-medium text-stone-700">
                  Jenis Huruf Kop Surat &amp; Judul Instansi
                </label>
                <span className="text-[11px] text-[#144535] font-medium">
                  {activeKopFont.name} · {activeKopFont.styleLabel}
                </span>
              </div>

              {/* Live preview strip */}
              <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl px-4 py-3.5 text-center">
                {org.parentName && (
                  <p
                    className={`${activeKopFont.className} text-xs uppercase tracking-wider text-stone-600 truncate`}
                  >
                    {org.parentName}
                  </p>
                )}
                <p
                  className={`${activeKopFont.className} text-lg sm:text-xl font-bold uppercase tracking-tight leading-snug`}
                  style={{ color: org.primaryColor || '#144535' }}
                >
                  {org.name || 'NAMA INSTANSI'}
                </p>
                {org.tagline && (
                  <p className={`${activeKopFont.className} italic text-xs text-stone-500 mt-0.5 truncate`}>
                    {org.tagline}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {LETTERHEAD_FONTS.map((font) => {
                  const selected = font.id === activeKopFont.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => onChangeHeaderFont?.(font.id)}
                      className={`p-2.5 rounded-lg border text-left transition-colors min-w-0 ${
                        selected
                          ? 'border-[#144535] bg-[#ECF2EE]/70 text-[#144535] ring-1 ring-[#144535]/30'
                          : 'border-stone-200 bg-white text-stone-800 hover:border-stone-400'
                      }`}
                    >
                      <span className={`${font.className} block text-sm font-bold leading-tight truncate`}>
                        Aa — Kop
                      </span>
                      <span className="block text-[11px] font-medium mt-1 truncate">
                        {font.name}
                      </span>
                      <span className="block text-[10px] text-stone-500 truncate">
                        {font.styleLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Auto Letter Numbering Configuration */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-stone-900">
                Format Nomor Surat Otomatis
              </h2>
              <button
                onClick={() => onChange({ nextSeqNumber: 1 })}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900"
              >
                <RefreshCw className="w-3 h-3" />
                Reset ke 001
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Kode Instansi
                </label>
                <input
                  type="text"
                  value={org.letterCode}
                  onChange={(e) => onChange({ letterCode: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 text-sm font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Nomor Urut Berikutnya
                </label>
                <input
                  type="number"
                  min={1}
                  value={org.nextSeqNumber}
                  onChange={(e) =>
                    onChange({ nextSeqNumber: Math.max(1, parseInt(e.target.value, 10) || 1) })
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Pola Penomoran
                </label>
                <input
                  type="text"
                  value={org.numberFormat}
                  onChange={(e) => onChange({ numberFormat: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
                <p className="text-[11px] text-stone-500 mt-1.5">
                  Token: {'{seq}'}, {'{code}'}, {'{category}'}, {'{monthRoman}'}, {'{month}'}, {'{year}'}
                </p>
              </div>
            </div>
            <div className="bg-[#FAF9F6] border border-stone-200 rounded-lg px-4 py-3 flex items-center justify-between">
              <span className="text-xs text-stone-500">Pratinjau Nomor Berikutnya:</span>
              <span className="font-mono text-sm font-medium text-[#144535] tabular-nums">
                {sampleNumber}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Stamp Studio & Default Signature */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Stempel Resmi
            </h2>

            <div className="h-40 bg-[#FAF9F6] border border-stone-200 rounded-xl flex items-center justify-center">
              <StampSvg
                shape={org.stampShape}
                color={org.stampColor}
                topText={org.stampTextTop}
                bottomText={org.stampTextBottom}
                centerText={org.stampCenterText}
                customDataUrl={org.stampDataUrl}
                size={124}
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['circle', 'Bulat'],
                  ['oval', 'Oval'],
                  ['rect', 'Persegi'],
                ] as [StampShape, string][]
              ).map(([shape, label]) => (
                <button
                  key={shape}
                  onClick={() => onChange({ stampShape: shape, stampDataUrl: '' })}
                  className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
                    org.stampShape === shape && !org.stampDataUrl
                      ? 'bg-[#144535] text-white border-[#144535]'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Teks Atas Stempel
                </label>
                <input
                  type="text"
                  value={org.stampTextTop}
                  onChange={(e) => onChange({ stampTextTop: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Teks Tengah
                  </label>
                  <input
                    type="text"
                    value={org.stampCenterText}
                    onChange={(e) => onChange({ stampCenterText: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Teks Bawah / Kota
                  </label>
                  <input
                    type="text"
                    value={org.stampTextBottom}
                    onChange={(e) => onChange({ stampTextBottom: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  {['#1E3A8A', '#144535', '#7C2D12', '#581C87', '#1A1816'].map((c) => (
                    <button
                      key={c}
                      onClick={() => onChange({ stampColor: c })}
                      style={{ backgroundColor: c }}
                      className={`w-6 h-6 rounded-full border-2 ${
                        org.stampColor === c ? 'border-stone-900' : 'border-transparent'
                      }`}
                      aria-label={`Warna stempel ${c}`}
                    />
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 rounded-lg cursor-pointer hover:bg-stone-50">
                  <Upload className="w-3.5 h-3.5" />
                  Unggah PNG
                  <input
                    type="file"
                    accept="image/png,image/webp"
                    onChange={handleStampUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Pejabat Penandatangan
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Nama Lengkap &amp; Gelar
                </label>
                <input
                  type="text"
                  value={org.signerName}
                  onChange={(e) => onChange({ signerName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Jabatan</label>
                  <input
                    type="text"
                    value={org.signerTitle}
                    onChange={(e) => onChange({ signerTitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">NIP / ID</label>
                  <input
                    type="text"
                    value={org.signerNip}
                    onChange={(e) => onChange({ signerNip: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
              </div>
              <div className="h-24 bg-[#FAF9F6] border border-stone-200 rounded-lg flex items-center justify-center">
                {org.signatureDataUrl ? (
                  <img
                    src={org.signatureDataUrl}
                    alt="Tanda tangan default"
                    className="max-h-20 object-contain mix-blend-multiply"
                  />
                ) : (
                  <span className="text-xs text-stone-400">Belum ada tanda tangan tersimpan</span>
                )}
              </div>
              <button
                onClick={onOpenSignature}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
              >
                <PenTool className="w-3.5 h-3.5" />
                {org.signatureDataUrl ? 'Perbarui Tanda Tangan Default' : 'Buat Tanda Tangan Default'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
