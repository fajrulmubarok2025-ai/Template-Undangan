import { X, Monitor, Smartphone, Laptop, Download, FolderArchive, RotateCcw, CheckCircle2, Share } from 'lucide-react';
import type { AppPreferences, DeviceViewMode, UiFontScale } from '../types';
import { usePWAInstall } from '../hooks/usePWA';

interface SettingsModalProps {
  open: boolean;
  prefs: AppPreferences;
  activeDocTitle: string;
  activeDocKind: 'letter' | 'card';
  archiveCount: number;
  onClose: () => void;
  onChangePrefs: (patch: Partial<AppPreferences>) => void;
  onResetPrefs: () => void;
  onDownloadCurrentHtml: () => void;
  onDownloadArchiveHtml: () => void;
}

const VIEW_MODES: { value: DeviceViewMode; label: string; desc: string; icon: typeof Monitor }[] = [
  { value: 'auto', label: 'Otomatis', desc: 'Menyesuaikan layar', icon: Laptop },
  { value: 'desktop', label: 'Komputer', desc: 'Tampilan lebar A4', icon: Monitor },
  { value: 'mobile', label: 'HP', desc: 'Pratinjau ringkas', icon: Smartphone },
];

const SCALE_OPTIONS = [75, 85, 100, 110];

const FONT_SCALES: { value: UiFontScale; label: string }[] = [
  { value: 'compact', label: 'Ringkas' },
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Besar' },
];

export function SettingsModal({
  open,
  prefs,
  activeDocTitle,
  activeDocKind,
  archiveCount,
  onClose,
  onChangePrefs,
  onResetPrefs,
  onDownloadCurrentHtml,
  onDownloadArchiveHtml,
}: SettingsModalProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="bg-white border border-stone-200 rounded-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Pengaturan Tampilan &amp; Offline
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Atur mode HP/komputer, skala kertas, dan unduh berkas HTML mandiri.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto studio-scroll">
          {/* Device Viewport Mode */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-stone-900">
              Tampilan Perangkat (HP / Komputer)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {VIEW_MODES.map((m) => {
                const Icon = m.icon;
                const active = prefs.deviceViewMode === m.value;
                return (
                  <button
                    key={m.value}
                    onClick={() => onChangePrefs({ deviceViewMode: m.value })}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-[#144535] bg-[#ECF2EE]/60 text-[#144535]'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-2" />
                    <p className="text-xs font-semibold">{m.label}</p>
                    <p className="text-[10.5px] opacity-75 mt-0.5">{m.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preview Zoom Scale */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-stone-900">
                Ukuran Skala Pratinjau Kertas
              </label>
              <span className="text-xs font-mono text-[#144535] font-medium tabular-nums">
                {prefs.previewScale}%
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {SCALE_OPTIONS.map((val) => (
                <button
                  key={val}
                  onClick={() => onChangePrefs({ previewScale: val })}
                  className={`py-2 text-xs font-mono font-medium rounded-lg border transition-colors tabular-nums ${
                    prefs.previewScale === val
                      ? 'bg-[#144535] text-white border-[#144535]'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  {val}%
                </button>
              ))}
            </div>
          </div>

          {/* Interface Font Size */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-stone-900">
              Ukuran Teks Antarmuka
            </label>
            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
              {FONT_SCALES.map((fs) => (
                <button
                  key={fs.value}
                  onClick={() => onChangePrefs({ uiFontScale: fs.value })}
                  className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
                    prefs.uiFontScale === fs.value
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {fs.label}
                </button>
              ))}
            </div>
          </div>

          {/* Download Standalone HTML for Computer */}
          <div className="pt-5 border-t border-stone-200 space-y-3">
            <div>
              <h3 className="text-xs font-semibold text-stone-900">
                Unduh HTML untuk Komputer (Offline)
              </h3>
              <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                Berkas HTML mandiri dapat langsung dibuka di browser komputer (Chrome, Edge, Safari) tanpa internet, sudah responsif untuk HP maupun desktop, serta dilengkapi tombol cetak ke PDF.
              </p>
            </div>

            <button
              onClick={onDownloadCurrentHtml}
              className="w-full inline-flex items-center justify-between gap-3 px-4 py-3 text-left bg-[#144535] text-white rounded-xl hover:bg-[#0E3226] transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">
                  Unduh {activeDocKind === 'card' ? 'Kartu Ucapan' : 'Surat'} Aktif (.html)
                </p>
                <p className="text-[11px] text-white/75 truncate mt-0.5">
                  {activeDocTitle}
                </p>
              </div>
              <Download className="w-4 h-4 shrink-0" />
            </button>

            <button
              onClick={onDownloadArchiveHtml}
              className="w-full inline-flex items-center justify-between gap-3 px-4 py-3 text-left bg-[#FAF9F6] border border-stone-300 text-stone-900 rounded-xl hover:bg-stone-100 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold">
                  Unduh Cadangan Arsip Offline (.html)
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Kumpulan {archiveCount} dokumen dalam satu berkas HTML rapi
                </p>
              </div>
              <FolderArchive className="w-4 h-4 text-stone-600 shrink-0" />
            </button>
          </div>

          {/* PWA Install App Section */}
          <div className="pt-5 border-t border-stone-200 space-y-2.5">
            <h3 className="text-xs font-semibold text-stone-900">
              Mode Aplikasi Offline (PWA)
            </h3>
            {isInstalled ? (
              <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Naskah sudah terpasang sebagai aplikasi di perangkat ini.</span>
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={() => {
                  void install();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold border border-[#144535] text-[#144535] bg-[#ECF2EE]/50 rounded-xl hover:bg-[#ECF2EE] transition-colors"
              >
                <Download className="w-4 h-4" />
                Pasang Aplikasi Naskah di Perangkat
              </button>
            ) : isIOS ? (
              <div className="flex items-start gap-2.5 text-xs text-stone-700 bg-[#FAF9F6] border border-stone-200 rounded-xl px-4 py-3 leading-relaxed">
                <Share className="w-4 h-4 text-[#144535] shrink-0 mt-0.5" />
                <p>
                  Di Safari iPhone/iPad: ketuk ikon <strong>Bagikan</strong> lalu pilih{' '}
                  <strong>Tambahkan ke Layar Utama</strong> agar bisa dibuka seperti aplikasi tanpa browser.
                </p>
              </div>
            ) : (
              <p className="text-xs text-stone-500 leading-relaxed">
                Aplikasi mendukung cache offline otomatis. Gunakan menu browser → <strong>Instal Aplikasi</strong> jika tersedia di perangkat Anda.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 bg-[#FAF9F6] border-t border-stone-200">
          <button
            onClick={onResetPrefs}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Default
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-medium bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
