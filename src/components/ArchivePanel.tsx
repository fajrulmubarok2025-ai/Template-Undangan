import { useState } from 'react';
import { Trash2, FileText, Mail, Search, Plus, Copy, FolderOpen } from 'lucide-react';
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

function formatRelativeTime(ms?: number): string {
  if (!ms) return '';
  const diffSec = Math.floor((Date.now() - ms) / 1000);
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return new Date(ms).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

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
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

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

  const handleConfirmDelete = (docId: string) => {
    onDeleteDoc(docId);
    setConfirmDeleteId(null);
  };

  return (
    <div className="max-w-[1220px] mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 overflow-x-clip">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-stone-500 tracking-wide">
            Penyimpanan Perangkat · {docs.length} Dokumen Tersimpan
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 leading-tight">
            Arsip Surat &amp; Kartu
          </h1>
          <div className="gold-hairline" aria-hidden="true" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul atau nomor..."
                className="pl-9 pr-3 py-2 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] w-full sm:w-52"
              />
            </div>
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] pressable whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Baru</span>
            </button>
          </div>
          <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg self-start sm:self-auto">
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
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors pressable ${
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

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl py-16 px-6 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#ECF2EE] text-[#144535] flex items-center justify-center">
            <FolderOpen className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm">
            <p className="font-serif text-xl font-semibold text-stone-900">
              {docs.length === 0 ? 'Belum ada arsip tersimpan' : 'Tidak ada dokumen yang cocok'}
            </p>
            <p className="text-xs text-stone-500 leading-relaxed">
              {docs.length === 0
                ? 'Tekan tombol Simpan saat menyusun surat atau kartu agar dapat dibuka dan diduplikat kapan saja.'
                : 'Coba ubah kata kunci pencarian atau pilih filter jenis dokumen lain.'}
            </p>
          </div>
          {docs.length === 0 ? (
            <button
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] pressable"
            >
              <Plus className="w-3.5 h-3.5" />
              Buat Surat Baru
            </button>
          ) : (
            <button
              onClick={() => {
                setSearch('');
                setKindFilter('all');
              }}
              className="px-4 py-2 text-xs font-medium text-[#144535] border border-[#144535]/30 rounded-lg hover:bg-[#ECF2EE]/60 pressable"
            >
              Tampilkan Semua Dokumen
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Card Layout (zero horizontal scrolling on phones) */}
          <div className="md:hidden space-y-3">
            {filtered.map((d) => {
              const isConfirming = confirmDeleteId === d.id;
              return (
                <article
                  key={d.id}
                  className="bg-white border border-stone-200 rounded-xl p-4 stationery-card space-y-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDoc(d)}
                    className="w-full text-left flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#ECF2EE] text-[#144535] flex items-center justify-center shrink-0 mt-0.5">
                      {d.docKind === 'card' ? (
                        <Mail className="w-4 h-4" />
                      ) : (
                        <FileText className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-semibold text-stone-900 leading-snug line-clamp-2">
                        {d.title}
                      </p>
                      <p className="text-xs text-stone-500 truncate">
                        {d.recipientName || d.cardFooter || (d.docKind === 'card' ? 'Kartu Ucapan' : 'Tanpa penerima')}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-stone-500 pt-0.5">
                        <span className="font-mono text-stone-600 tabular-nums">
                          {d.letterNumber || (d.docKind === 'card' ? 'Kartu' : 'Tanpa No.')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="uppercase">{d.language}</span>
                        <span aria-hidden="true">·</span>
                        <span>{STATUS_LABEL[d.status] || d.status}</span>
                        {d.updatedAtMs && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{formatRelativeTime(d.updatedAtMs)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                    {isConfirming ? (
                      <div className="w-full flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-red-700">Hapus dokumen ini?</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(d.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-medium pressable"
                          >
                            Ya, Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-1.5 rounded-lg bg-stone-100 text-stone-700 font-medium pressable"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenDoc(d)}
                          className="px-3.5 py-1.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] pressable"
                        >
                          Buka
                        </button>
                        <div className="flex items-center gap-1">
                          {onDuplicateDoc && (
                            <button
                              type="button"
                              onClick={() => onDuplicateDoc(d)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-stone-600 hover:text-[#144535] hover:bg-stone-100 rounded-lg pressable"
                              aria-label="Duplikat dokumen"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Duplikat</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(d.id)}
                            className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg pressable"
                            aria-label="Hapus dokumen"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-xs font-medium text-stone-500 bg-[#FAF9F6]">
                    <th className="py-3 px-5">Judul Dokumen</th>
                    <th className="py-3 px-4">Nomor / Jenis</th>
                    <th className="py-3 px-4">Bahasa</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Revisi</th>
                    <th className="py-3 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {filtered.map((d) => {
                    const isConfirming = confirmDeleteId === d.id;
                    return (
                      <tr
                        key={d.id}
                        className="hover:bg-stone-50/80 transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <button
                            onClick={() => onOpenDoc(d)}
                            className="flex items-center gap-3 text-left group"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#ECF2EE]/80 text-[#144535] flex items-center justify-center shrink-0 group-hover:bg-[#144535] group-hover:text-white transition-colors">
                              {d.docKind === 'card' ? (
                                <Mail className="w-4 h-4" />
                              ) : (
                                <FileText className="w-4 h-4" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="font-medium text-stone-900 group-hover:text-[#144535] truncate max-w-xs">
                                {d.title}
                              </p>
                              <p className="text-xs text-stone-500 truncate max-w-xs">
                                {d.recipientName || d.cardFooter || '—'}
                                {d.updatedAtMs ? ` · ${formatRelativeTime(d.updatedAtMs)}` : ''}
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
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          {isConfirming ? (
                            <span className="inline-flex items-center gap-1.5 text-xs">
                              <span className="text-red-700 font-medium mr-1">Hapus?</span>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(d.id)}
                                className="px-2.5 py-1 rounded-md bg-red-600 text-white font-medium pressable"
                              >
                                Ya
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 rounded-md bg-stone-100 text-stone-700 font-medium pressable"
                              >
                                Batal
                              </button>
                            </span>
                          ) : (
                            <>
                              <button
                                onClick={() => onOpenDoc(d)}
                                className="text-xs font-medium text-[#144535] hover:underline mr-2.5"
                              >
                                Buka
                              </button>
                              {onDuplicateDoc && (
                                <button
                                  onClick={() => onDuplicateDoc(d)}
                                  className="p-1.5 text-stone-500 hover:text-[#144535] rounded-md inline-flex align-middle mr-0.5 pressable"
                                  title="Duplikat dokumen"
                                  aria-label="Duplikat dokumen"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => setConfirmDeleteId(d.id)}
                                className="p-1.5 text-stone-400 hover:text-red-600 rounded-md inline-flex align-middle pressable"
                                title="Hapus dokumen"
                                aria-label="Hapus dokumen"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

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
                className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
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

