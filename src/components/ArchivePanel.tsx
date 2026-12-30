import { useState } from 'react';
import { Trash2, FileText, Mail, Search, Plus, Copy } from 'lucide-react';
import type { NaskahDocument, BulkBatchLog } from '../types';

interface ArchivePanelProps {
  docs: NaskahDocument[];
  batches: BulkBatchLog[];
  onOpenDoc: (doc: NaskahDocument) => void;
  onDuplicateDoc?: (doc: NaskahDocument) => void;
  onDeleteDoc: (docId: string) => void;
  onCreateNew: () => void;
}

const STATUS_LABEL: Record<string, string> = {
  draft: 'Draf',
  review: 'Ditinjau',
  approved: 'Disetujui',
  sent: 'Terkirim',
};

export function ArchivePanel({
  docs,
  batches,
  onOpenDoc,
  onDuplicateDoc,
  onDeleteDoc,
  onCreateNew,
}: ArchivePanelProps) {
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'letter' | 'card'>('all');

  const filtered = docs.filter((d) => {
    const matchKind = kindFilter === 'all' || d.docKind === kindFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      d.title.toLowerCase().includes(q) ||
      (d.letterNumber || '').toLowerCase().includes(q) ||
      (d.recipientName || '').toLowerCase().includes(q);
    return matchKind && matchSearch;
  });

  return (
    <div className="max-w-[1220px] mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 overflow-x-clip">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs font-medium text-stone-500 tracking-wide">
            Penyimpanan Perangkat · {docs.length} Dokumen Tersimpan
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 mt-1">
            Arsip Surat &amp; Kartu
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="relative flex-1 sm:flex-initial min-w-[180px]">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau nomor..."
              className="pl-9 pr-3 py-2 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] w-full sm:w-52"
            />
          </div>
          <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg">
            {(
              [
                ['all', 'Semua'],
                ['letter', 'Surat'],
                ['card', 'Kartu'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setKindFilter(val)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  kindFilter === val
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

      {/* Document Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-3 px-6">
            <p className="text-sm text-stone-600">
              {docs.length === 0
                ? 'Belum ada dokumen yang disimpan. Tekan tombol Simpan di atas saat mengedit surat atau kartu.'
                : 'Tidak ada dokumen yang sesuai dengan pencarian Anda.'}
            </p>
            <button
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226]"
            >
              <Plus className="w-3.5 h-3.5" />
              Buat Surat Baru
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-medium text-stone-500 bg-[#FAF9F6]">
                  <th className="py-3 px-4 sm:px-5">Judul Dokumen</th>
                  <th className="py-3 px-4">Nomor / Jenis</th>
                  <th className="py-3 px-4">Bahasa</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Revisi</th>
                  <th className="py-3 px-4 sm:px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {filtered.map((d) => (
                  <tr
                    key={d.id}
                    className="hover:bg-stone-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-4 sm:px-5">
                      <button
                        onClick={() => onOpenDoc(d)}
                        className="flex items-center gap-3 text-left group"
                      >
                        <span className="text-stone-400 group-hover:text-[#144535] shrink-0">
                          {d.docKind === 'card' ? (
                            <Mail className="w-4 h-4" />
                          ) : (
                            <FileText className="w-4 h-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-stone-900 group-hover:text-[#144535] truncate max-w-[200px] sm:max-w-xs">
                            {d.title}
                          </p>
                          <p className="text-xs text-stone-500 truncate max-w-[200px] sm:max-w-xs">
                            {d.recipientName || d.cardFooter || '—'}
                            {d.updatedAtMs
                              ? ` · ${new Date(d.updatedAtMs).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}`
                              : ''}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-stone-600 tabular-nums whitespace-nowrap">
                      {d.letterNumber || (d.docKind === 'card' ? 'Kartu Ucapan' : 'Tanpa Nomor')}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-stone-600 uppercase">
                      {d.language}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-stone-700 font-medium whitespace-nowrap">
                      {STATUS_LABEL[d.status] || d.status}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-stone-500 text-right tabular-nums">
                      v{d.revision}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => onOpenDoc(d)}
                        className="text-xs font-medium text-[#144535] hover:underline mr-2.5"
                      >
                        Buka
                      </button>
                      {onDuplicateDoc && (
                        <button
                          onClick={() => onDuplicateDoc(d)}
                          className="p-1.5 text-stone-500 hover:text-[#144535] rounded-md inline-flex align-middle mr-0.5"
                          title="Duplikat dokumen"
                          aria-label="Duplikat dokumen"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => onDeleteDoc(d.id)}
                        className="p-1.5 text-stone-400 hover:text-red-600 rounded-md inline-flex align-middle"
                        title="Hapus dokumen"
                        aria-label="Hapus dokumen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bulk Batches History */}
      {batches.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-stone-900">
            Riwayat Undangan Massal
          </h2>
          <div className="bg-white border border-stone-200 rounded-xl divide-y divide-stone-100">
            {batches.map((b) => (
              <div
                key={b.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-stone-900">{b.docTitle}</p>
                  <p className="text-stone-500 mt-0.5 truncate max-w-md">
                    {b.recipientsPreview}
                  </p>
                </div>
                <div className="text-right font-mono text-stone-600 tabular-nums shrink-0">
                  {b.totalRecipients} penerima · {b.channel.toUpperCase()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
