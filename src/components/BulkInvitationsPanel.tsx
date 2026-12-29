import { useState, type ChangeEvent } from 'react';
import {
  FileText,
  FolderArchive,
  Send,
  Upload,
  Plus,
  Trash2,
  Check,
  Eye,
} from 'lucide-react';
import type { BulkRecipient, NaskahDocument, OrganizationProfile } from '../types';
import { LetterPreview } from './LetterPreview';
import {
  exportBulkDocxZip,
  exportBulkMergedPdf,
  buildWhatsAppUrl,
} from '../lib/exportUtils';
import { applyAutoFill } from '../lib/letterNumber';
import { logBulkBatch } from '../lib/cloudStore';

interface BulkInvitationsPanelProps {
  docData: NaskahDocument;
  org: OrganizationProfile;
  isSignedIn: boolean;
  onNotify: (title: string, message: string, type: 'bulk' | 'export') => void;
}

const DEFAULT_SAMPLE_CSV = `Bapak Ahmad Fauzi, Dinas Pendidikan DKI, 081234567890, Jl. Gatot Subroto No. 40, Kepala Bidang
Ibu Siti Rahmawati, Universitas Indonesia, 081398765432, Kampus Depok Jawa Barat, Dekan Fakultas
Dr. Rendra Kusuma, PT Maju Bersama, 081511223344, Jl. HR Rasuna Said Jakarta, Direktur Utama`;

function parseRecipientsText(raw: string, eventDate: string, eventTime: string, eventPlace: string): BulkRecipient[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.toLowerCase().startsWith('nama,'))
    .map((line, idx) => {
      const parts = line.split(/[,;\t]/).map((p) => p.trim());
      return {
        id: `rcp_${idx}_${Date.now()}`,
        nama: parts[0] || `Tamu ${idx + 1}`,
        instansi: parts[1] || '',
        telepon: parts[2] || '',
        alamat: parts[3] || '',
        jabatan: parts[4] || '',
        tanggalAcara: eventDate,
        waktuAcara: eventTime,
        lokasiAcara: eventPlace,
      };
    });
}

export function BulkInvitationsPanel({
  docData,
  org,
  isSignedIn,
  onNotify,
}: BulkInvitationsPanelProps) {
  const [rawList, setRawList] = useState(DEFAULT_SAMPLE_CSV);
  const [eventDate, setEventDate] = useState(docData.dateText || '15 Januari 2027');
  const [eventTime, setEventTime] = useState('09.00 WIB – selesai');
  const [eventPlace, setEventPlace] = useState(org.address || 'Aula Utama');
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [busy, setBusy] = useState(false);

  const recipients = parseRecipientsText(rawList, eventDate, eventTime, eventPlace);
  const activeRecipient = recipients[Math.min(selectedIdx, Math.max(0, recipients.length - 1))];

  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '').trim();
      if (text) {
        setRawList(text);
        setSelectedIdx(0);
      }
    };
    reader.readAsText(file);
  };

  const handleAddRow = () => {
    setRawList((prev) => `${prev.trim()}\nNama Tamu Baru, Instansi, 081200000000, Alamat, Jabatan`);
  };

  const handleExportPdf = async () => {
    if (recipients.length === 0) return;
    setBusy(true);
    try {
      await exportBulkMergedPdf(docData, org, recipients);
      if (isSignedIn) {
        await logBulkBatch({
          docId: docData.id,
          docTitle: docData.title,
          totalRecipients: recipients.length,
          sentCount: recipients.length,
          channel: 'pdf',
          recipientsPreview: recipients.slice(0, 5).map((r) => r.nama).join(', '),
        });
      }
      onNotify(
        'PDF Undangan Massal Selesai',
        `${recipients.length} undangan berhasil digabungkan dalam 1 berkas PDF.`,
        'bulk'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleExportZip = async () => {
    if (recipients.length === 0) return;
    setBusy(true);
    try {
      await exportBulkDocxZip(docData, org, recipients);
      if (isSignedIn) {
        await logBulkBatch({
          docId: docData.id,
          docTitle: docData.title,
          totalRecipients: recipients.length,
          sentCount: recipients.length,
          channel: 'zip',
          recipientsPreview: recipients.slice(0, 5).map((r) => r.nama).join(', '),
        });
      }
      onNotify(
        'ZIP Word Massal Diunduh',
        `${recipients.length} berkas Microsoft Word (.docx) berhasil dikemas.`,
        'bulk'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSendWa = (r: BulkRecipient) => {
    const vars = {
      nama: r.nama,
      instansi: r.instansi,
      jabatan: r.jabatan,
      alamat: r.alamat,
      tanggal_acara: eventDate,
      waktu_acara: eventTime,
      lokasi_acara: eventPlace,
      pengirim: docData.orgName || org.name,
    };
    const msg = `${docData.subject || docData.title}\n\n${applyAutoFill(docData.salutation, vars)}\n\n${applyAutoFill(docData.body, vars)}\n\n${applyAutoFill(docData.closing, vars)}\n${docData.signerName}`;
    window.open(buildWhatsAppUrl(r.telepon, msg), '_blank', 'noopener,noreferrer');
    if (!sentIds.includes(r.id)) {
      setSentIds((prev) => [...prev, r.id]);
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs font-medium text-stone-500 tracking-wide">
            Otomatisasi Isian · Mail Merge PDF, Word &amp; WhatsApp
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 mt-1">
            Undangan Massal
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportPdf}
            disabled={busy || recipients.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            Unduh PDF Gabungan ({recipients.length})
          </button>
          <button
            onClick={handleExportZip}
            disabled={busy || recipients.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg hover:bg-stone-50 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <FolderArchive className="w-3.5 h-3.5" />
            ZIP Word (.docx)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Recipient Data & Event Auto-fill */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-stone-900">
              Detail Acara (Mengisi Token Otomatis)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-stone-500 mb-1">
                  {'{{tanggal_acara}}'}
                </label>
                <input
                  type="text"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-500 mb-1">
                  {'{{waktu_acara}}'}
                </label>
                <input
                  type="text"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-stone-500 mb-1">
                  {'{{lokasi_acara}}'}
                </label>
                <input
                  type="text"
                  value={eventPlace}
                  onChange={(e) => setEventPlace(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-stone-900">
                Daftar Penerima (Format CSV)
              </h2>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-stone-300 rounded-lg cursor-pointer hover:bg-stone-50">
                  <Upload className="w-3.5 h-3.5" />
                  Impor CSV
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleCsvUpload}
                    className="sr-only"
                  />
                </label>
                <button
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-stone-300 rounded-lg hover:bg-stone-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Baris
                </button>
                <button
                  onClick={() => setRawList('')}
                  className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg"
                  aria-label="Hapus daftar"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-[11px] text-stone-500">
              Urutan kolom tiap baris: Nama, Instansi, Telepon WA, Alamat, Jabatan
            </p>
            <textarea
              rows={5}
              value={rawList}
              onChange={(e) => setRawList(e.target.value)}
              placeholder="Nama, Instansi, 081234567890, Alamat, Jabatan"
              className="w-full px-3 py-2 text-xs font-mono leading-relaxed border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
            />
          </div>

          {/* Interactive Recipient Table */}
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-stone-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-800">
                Daftar Terurai · {recipients.length} Penerima
              </span>
              <span className="text-xs text-stone-500 tabular-nums">
                {sentIds.length}/{recipients.length} WA dibuka
              </span>
            </div>
            <div className="divide-y divide-stone-100 max-h-72 overflow-y-auto studio-scroll">
              {recipients.map((r, i) => {
                const isSent = sentIds.includes(r.id);
                const isActive = i === selectedIdx;
                return (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between gap-3 px-4 py-2.5 text-xs transition-colors ${
                      isActive ? 'bg-[#ECF2EE]/70' : 'hover:bg-stone-50'
                    }`}
                  >
                    <button
                      onClick={() => setSelectedIdx(i)}
                      className="flex-1 min-w-0 text-left"
                    >
                      <p className="font-medium text-stone-900 truncate">{r.nama}</p>
                      <p className="text-[11px] text-stone-500 truncate">
                        {[r.instansi, r.telepon].filter(Boolean).join(' · ') || 'Tanpa rincian'}
                      </p>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => setSelectedIdx(i)}
                        className="p-1.5 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-200/60"
                        title="Pratinjau"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleSendWa(r)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md font-medium transition-colors ${
                          isSent
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-[#144535] text-white hover:bg-[#0E3226]'
                        }`}
                      >
                        {isSent ? <Check className="w-3 h-3" /> : <Send className="w-3 h-3" />}
                        {isSent ? 'Terkirim' : 'WA'}
                      </button>
                    </div>
                  </div>
                );
              })}
              {recipients.length === 0 && (
                <div className="px-5 py-8 text-center text-xs text-stone-500">
                  Masukkan minimal satu baris penerima di atas.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Live Personalized Preview */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-600">
              Pratinjau Personal: <strong className="text-stone-900">{activeRecipient?.nama || '—'}</strong>
            </span>
            <span className="text-xs font-mono text-stone-500 tabular-nums">
              {recipients.length > 0 ? `${selectedIdx + 1} / ${recipients.length}` : '0 / 0'}
            </span>
          </div>
          <div className="bg-[#ECEAE4] border border-stone-200 rounded-xl p-4 sm:p-6 overflow-x-auto">
            <LetterPreview
              compact
              docData={docData}
              org={org}
              overrideRecipient={activeRecipient}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
