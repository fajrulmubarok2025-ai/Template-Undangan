import { useState } from 'react';
import {
  X,
  Monitor,
  Smartphone,
  Laptop,
  Download,
  FolderArchive,
  RotateCcw,
  CheckCircle2,
  Share,
  Lock,
  Unlock,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { AppPreferences, DeviceViewMode, UiFontScale } from '../types';
import { usePWAInstall } from '../hooks/usePWA';
import {
  CURRENT_APP_VERSION,
  GITHUB_RELEASES_URL,
  checkLatestApkRelease,
  type ReleaseCheckResult,
} from '../lib/appVersion';
import { clearPin, isPinLockEnabled, savePin, verifyPin } from './PinLockGate';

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
  onExportBackupJson?: () => void;
  onImportBackupJson?: (file: File) => Promise<string>;
  onLockNow?: () => void;
  onPinStatusChange?: (enabled: boolean) => void;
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
  onExportBackupJson,
  onImportBackupJson,
  onLockNow,
  onPinStatusChange,
}: SettingsModalProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isNativeApk = Boolean(
    typeof window !== 'undefined' &&
      (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
  );

  // Backup/Restore JSON state
  const [backupFeedback, setBackupFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [importingBackup, setImportingBackup] = useState(false);

  // PIN lock state
  const [pinEnabled, setPinEnabled] = useState<boolean>(() => isPinLockEnabled());
  const [pinMode, setPinMode] = useState<'idle' | 'setup' | 'change' | 'disable'>('idle');
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [pinFeedback, setPinFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pinBusy, setPinBusy] = useState(false);

  // APK update checker state
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateResult, setUpdateResult] = useState<ReleaseCheckResult | null>(null);

  if (!open) return null;

  const resetPinForm = () => {
    setPinMode('idle');
    setCurrentPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
  };

  const handleSaveNewPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinFeedback(null);
    setPinBusy(true);
    try {
      if (pinMode === 'change') {
        const ok = await verifyPin(currentPinInput);
        if (!ok) {
          setPinFeedback({ type: 'err', text: 'PIN saat ini salah.' });
          return;
        }
      }
      if (!/^\d{4,6}$/.test(newPinInput)) {
        setPinFeedback({ type: 'err', text: 'PIN harus berupa 4 sampai 6 angka.' });
        return;
      }
      if (newPinInput !== confirmPinInput) {
        setPinFeedback({ type: 'err', text: 'Konfirmasi PIN tidak cocok.' });
        return;
      }
      await savePin(newPinInput);
      setPinEnabled(true);
      onPinStatusChange?.(true);
      setPinFeedback({
        type: 'ok',
        text: pinMode === 'change' ? 'PIN berhasil diperbarui.' : 'Kunci PIN aktif di perangkat ini.',
      });
      resetPinForm();
    } finally {
      setPinBusy(false);
    }
  };

  const handleDisablePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinFeedback(null);
    setPinBusy(true);
    try {
      const ok = await verifyPin(currentPinInput);
      if (!ok) {
        setPinFeedback({ type: 'err', text: 'PIN salah. Tidak dapat menonaktifkan kunci.' });
        return;
      }
      clearPin();
      setPinEnabled(false);
      onPinStatusChange?.(false);
      setPinFeedback({ type: 'ok', text: 'Kunci PIN telah dinonaktifkan.' });
      resetPinForm();
    } finally {
      setPinBusy(false);
    }
  };

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    try {
      const res = await checkLatestApkRelease();
      setUpdateResult(res);
    } finally {
      setCheckingUpdate(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-modal-backdrop"
      onClick={onClose}
    >
      <div
        className="bg-white border border-stone-200 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl animate-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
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
          {/* Device Viewport Mode (hidden inside native APK where layout auto-fits phone) */}
          {!isNativeApk && (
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
          )}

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

            {(onExportBackupJson || onImportBackupJson) && (
              <div className="pt-3 border-t border-stone-100 space-y-2.5">
                <p className="text-xs font-semibold text-stone-900">
                  Cadangan &amp; Pulihkan Semua Data (.json)
                </p>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  Simpan seluruh arsip surat, kartu, agenda, profil instansi, template kustom, dan favorit ke satu berkas yang bisa dipulihkan kembali saat ganti HP atau pasang ulang APK.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {onExportBackupJson && (
                    <button
                      type="button"
                      onClick={() => {
                        onExportBackupJson();
                        setBackupFeedback({
                          type: 'ok',
                          text: 'Berkas cadangan JSON berhasil diunduh.',
                        });
                      }}
                      className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium bg-white border border-[#144535]/40 text-[#144535] rounded-lg hover:bg-[#ECF2EE]/60 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Ekspor Cadangan
                    </button>
                  )}
                  {onImportBackupJson && (
                    <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium bg-white border border-stone-300 text-stone-800 rounded-lg hover:bg-stone-50 transition-colors cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{importingBackup ? 'Memulihkan...' : 'Pulihkan Data'}</span>
                      <input
                        type="file"
                        accept=".json,application/json"
                        className="sr-only"
                        disabled={importingBackup}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          setImportingBackup(true);
                          setBackupFeedback(null);
                          try {
                            const msg = await onImportBackupJson(file);
                            setBackupFeedback({ type: 'ok', text: msg });
                          } catch (err) {
                            setBackupFeedback({
                              type: 'err',
                              text: err instanceof Error ? err.message : 'Gagal memulihkan cadangan.',
                            });
                          } finally {
                            setImportingBackup(false);
                          }
                        }}
                      />
                    </label>
                  )}
                </div>
                {backupFeedback && (
                  <p
                    className={`text-xs px-3 py-2 rounded-lg border ${
                      backupFeedback.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {backupFeedback.text}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Private App PIN Lock Section */}
          <div className="pt-5 border-t border-stone-200 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xs font-semibold text-stone-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#144535]" />
                  Kunci PIN Privat Aplikasi
                </h3>
                <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                  Lindungi surat dan arsip pribadi di HP atau komputer dengan PIN 4–6 angka (tersimpan lokal dengan hash SHA-256).
                </p>
              </div>
              <span
                className={`shrink-0 px-2 py-0.5 rounded-full text-[10.5px] font-medium ${
                  pinEnabled
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
                {pinEnabled ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>

            {pinFeedback && (
              <p
                className={`text-xs px-3 py-2 rounded-lg border ${
                  pinFeedback.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}
              >
                {pinFeedback.text}
              </p>
            )}

            {pinMode === 'idle' && (
              <div className="flex flex-wrap gap-2">
                {!pinEnabled ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPinFeedback(null);
                      setPinMode('setup');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Aktifkan PIN
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onLockNow?.();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Kunci Sekarang
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPinFeedback(null);
                        setPinMode('change');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg hover:bg-stone-50 transition-colors"
                    >
                      Ganti PIN
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPinFeedback(null);
                        setPinMode('disable');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-red-200 bg-red-50/70 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      Nonaktifkan
                    </button>
                  </>
                )}
              </div>
            )}

            {(pinMode === 'setup' || pinMode === 'change') && (
              <form
                onSubmit={handleSaveNewPin}
                className="bg-[#FAF9F6] border border-stone-200 rounded-xl p-4 space-y-3"
              >
                {pinMode === 'change' && (
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">
                      PIN Saat Ini
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={currentPinInput}
                      onChange={(e) => setCurrentPinInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••"
                      className="w-full px-3 py-2 text-xs font-mono tracking-widest border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-[#144535]"
                    />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">
                      PIN Baru (4–6 angka)
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={newPinInput}
                      onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••"
                      className="w-full px-3 py-2 text-xs font-mono tracking-widest border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-[#144535]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 mb-1">
                      Ulangi PIN Baru
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={confirmPinInput}
                      onChange={(e) => setConfirmPinInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••"
                      className="w-full px-3 py-2 text-xs font-mono tracking-widest border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-[#144535]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={resetPinForm}
                    className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={pinBusy}
                    className="px-4 py-1.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-50"
                  >
                    Simpan PIN
                  </button>
                </div>
              </form>
            )}

            {pinMode === 'disable' && (
              <form
                onSubmit={handleDisablePin}
                className="bg-[#FAF9F6] border border-red-200/80 rounded-xl p-4 space-y-3"
              >
                <div>
                  <label className="block text-[11px] font-medium text-stone-700 mb-1">
                    Masukkan PIN saat ini untuk menonaktifkan kunci
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={currentPinInput}
                    onChange={(e) => setCurrentPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full px-3 py-2 text-xs font-mono tracking-widest border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={resetPinForm}
                    className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={pinBusy}
                    className="px-4 py-1.5 text-xs font-medium bg-red-700 text-white rounded-lg hover:bg-red-800 disabled:opacity-50"
                  >
                    Nonaktifkan PIN
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* App Version & GitHub Releases APK Update Checker */}
          <div className="pt-5 border-t border-stone-200 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-semibold text-stone-900">
                  Versi Aplikasi &amp; Pembaruan APK
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Versi terpasang:{' '}
                  <span className="font-mono font-semibold text-stone-800">
                    v{CURRENT_APP_VERSION}
                  </span>
                </p>
              </div>
              <button
                type="button"
                disabled={checkingUpdate}
                onClick={() => {
                  void handleCheckUpdate();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg hover:bg-stone-50 disabled:opacity-50 transition-colors shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
                {checkingUpdate ? 'Memeriksa...' : 'Cek Pembaruan'}
              </button>
            </div>

            {updateResult?.status === 'update-available' && (
              <div className="bg-[#ECF2EE] border border-[#144535]/25 rounded-xl p-4 space-y-2.5">
                <p className="text-xs font-semibold text-[#144535]">
                  Pembaruan tersedia: v{updateResult.latestVersion}
                </p>
                <p className="text-[11px] text-stone-700 leading-relaxed">
                  Pasang langsung di atas aplikasi lama tanpa perlu menghapus versi sebelumnya.
                </p>
                <a
                  href={updateResult.apkDownloadUrl || updateResult.releaseUrl || GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh APK Terbaru
                </a>
              </div>
            )}

            {updateResult?.status === 'up-to-date' && (
              <div className="flex items-center justify-between gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Aplikasi sudah versi terbaru (v{updateResult.latestVersion}).
                </span>
                {updateResult.apkDownloadUrl && (
                  <a
                    href={updateResult.apkDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline underline-offset-2 shrink-0"
                  >
                    Unduh APK
                  </a>
                )}
              </div>
            )}

            {updateResult?.status === 'no-release' && (
              <div className="text-xs text-stone-600 bg-[#FAF9F6] border border-stone-200 rounded-xl px-4 py-3 space-y-1.5">
                <p>Belum ada rilis APK publik yang diterbitkan di GitHub Releases.</p>
                <a
                  href={updateResult.releaseUrl || GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#144535] font-medium hover:underline"
                >
                  Buka halaman GitHub Releases
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            {updateResult?.status === 'rate-limited' && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 leading-relaxed">
                Batas pengecekan otomatis GitHub sedang penuh. Anda tetap dapat mengunduh APK terbaru langsung melalui halaman{' '}
                <a
                  href={updateResult.releaseUrl || GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                >
                  GitHub Releases
                </a>
                .
              </p>
            )}

            {updateResult?.status === 'error' && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 leading-relaxed">
                Gagal memeriksa pembaruan. Pastikan koneksi internet aktif atau buka langsung{' '}
                <a
                  href={GITHUB_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                >
                  GitHub Releases
                </a>
                .
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-stone-500">
              <span>Jika update APK gagal karena tanda tangan versi lama berbeda, hapus versi lama sekali saja (cadangkan HTML dulu bila perlu).</span>
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#144535] hover:underline shrink-0"
              >
                Buka Halaman Unduhan APK
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* PWA Install App Section (hidden inside native Android APK) */}
          {!isNativeApk && (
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
          )}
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
