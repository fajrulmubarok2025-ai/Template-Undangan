import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarPlus,
  Download,
  FilePlus2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { saveAs } from 'file-saver';
import type {
  MailDirection,
  MailRegisterEntry,
  MailRegisterStatus,
  NaskahDocument,
} from '../types';
import { generateSafeId } from '../lib/firebase';
import { downloadAgendaIcsReminder } from '../lib/icsUtils';

interface AgendaPanelProps {
  entries: MailRegisterEntry[];
  activeDoc: NaskahDocument;
  isSignedIn: boolean;
  onSaveEntry: (entry: MailRegisterEntry) => Promise<void>;
  onDeleteEntry: (entryId: string) => Promise<void>;
  onNotify: (title: string, message: string, type: 'info' | 'export') => void;
}

const STATUS_OPTIONS: { value: MailRegisterStatus; label: string }[] = [
  { value: 'baru', label: 'Baru' },
  { value: 'diproses', label: 'Diproses' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'diarsipkan', label: 'Diarsipkan' },
];

export function AgendaPanel({
  entries,
  activeDoc,
  isSignedIn,
  onSaveEntry,
  onDeleteEntry,
  onNotify,
}: AgendaPanelProps) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [directionFilter, setDirectionFilter] = useState<'all' | MailDirection>('all');
  const [monthFilter, setMonthFilter] = useState<string>(currentMonth);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [direction, setDirection] = useState<MailDirection>('in');
  const [letterNumber, setLetterNumber] = useState('');
  const [dateText, setDateText] = useState(new Date().toISOString().slice(0, 10));
  const [subject, setSubject] = useState('');
  const [counterparty, setCounterparty] = useState('');
  const [category, setCategory] = useState('Resmi');
  const [status, setStatus] = useState<MailRegisterStatus>('baru');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [reminderEntry, setReminderEntry] = useState<MailRegisterEntry | null>(null);
  const [remDate, setRemDate] = useState(new Date().toISOString().slice(0, 10));
  const [remTime, setRemTime] = useState('09:00');
  const [remAlarm, setRemAlarm] = useState(60);
  const [remNote, setRemNote] = useState('');

  const openReminderModal = (entry: MailRegisterEntry) => {
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(entry.dateText)
      ? entry.dateText
      : new Date().toISOString().slice(0, 10);
    setReminderEntry(entry);
    setRemDate(validDate);
    setRemTime('09:00');
    setRemAlarm(60);
    setRemNote(entry.notes || '');
  };

  const handleDownloadIcs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderEntry) return;
    downloadAgendaIcsReminder({
      entry: reminderEntry,
      reminderDate: remDate,
      reminderTime: remTime,
      reminderNote: remNote.trim(),
      alarmMinutesBefore: remAlarm,
    });
    onNotify(
      'Pengingat Kalender Diunduh',
      `Berkas .ics untuk "${reminderEntry.subject}" siap dibuka di Google Calendar / Kalender HP.`,
      'export'
    );
    setReminderEntry(null);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((e) => {
      if (directionFilter !== 'all' && e.direction !== directionFilter) return false;
      if (monthFilter && e.monthKey !== monthFilter) return false;
      if (!q) return true;
      return (
        e.subject.toLowerCase().includes(q) ||
        e.counterparty.toLowerCase().includes(q) ||
        (e.letterNumber || '').toLowerCase().includes(q) ||
        (e.notes || '').toLowerCase().includes(q)
      );
    });
  }, [entries, directionFilter, monthFilter, searchQuery]);

  const counts = useMemo(() => {
    let incoming = 0;
    let outgoing = 0;
    filtered.forEach((e) => {
      if (e.direction === 'in') incoming += 1;
      else outgoing += 1;
    });
    return { total: filtered.length, incoming, outgoing };
  }, [filtered]);

  const resetForm = () => {
    setLetterNumber('');
    setDateText(new Date().toISOString().slice(0, 10));
    setSubject('');
    setCounterparty('');
    setCategory('Resmi');
    setStatus('baru');
    setNotes('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !counterparty.trim()) return;
    setSaving(true);
    try {
      const monthKey = /^\d{4}-\d{2}/.test(dateText) ? dateText.slice(0, 7) : currentMonth;
      await onSaveEntry({
        id: generateSafeId('mail'),
        ownerId: 'local',
        direction,
        letterNumber: letterNumber.trim(),
        dateText: dateText.trim() || new Date().toISOString().slice(0, 10),
        monthKey,
        subject: subject.trim(),
        counterparty: counterparty.trim(),
        category: category.trim(),
        status,
        notes: notes.trim(),
      });
      resetForm();
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickLogActiveDoc = async () => {
    setSaving(true);
    try {
      const todayIso = new Date().toISOString().slice(0, 10);
      await onSaveEntry({
        id: generateSafeId('mail'),
        ownerId: 'local',
        direction: 'out',
        letterNumber: activeDoc.letterNumber || '',
        dateText: todayIso,
        monthKey: todayIso.slice(0, 7),
        subject: activeDoc.subject || activeDoc.title || 'Surat Keluar',
        counterparty: activeDoc.recipientOrg || activeDoc.recipientName || 'Penerima',
        category: activeDoc.category === 'official' ? 'Resmi' : 'Pribadi',
        status: activeDoc.status === 'sent' ? 'selesai' : 'baru',
        notes: `Dicatat otomatis dari Editor (${activeDoc.title})`,
        linkedDocId: activeDoc.id,
      });
      setMonthFilter(todayIso.slice(0, 7));
      onNotify(
        'Dicatat ke Agenda',
        'Surat aktif telah ditambahkan ke buku agenda surat keluar.',
        'info'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Arah',
      'Nomor Surat',
      'Tanggal',
      'Perihal',
      'Pengirim/Penerima',
      'Kategori',
      'Status',
      'Catatan',
    ];
    const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const rows = filtered.map((e) =>
      [
        e.direction === 'in' ? 'Surat Masuk' : 'Surat Keluar',
        e.letterNumber || '',
        e.dateText,
        e.subject,
        e.counterparty,
        e.category || '',
        STATUS_OPTIONS.find((s) => s.value === e.status)?.label || e.status,
        e.notes || '',
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = `\uFEFF${headers.map(escapeCsv).join(',')}\n${rows.join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `agenda-surat-${monthFilter || 'semua'}.csv`);
    onNotify(
      'Rekap CSV Diunduh',
      `${filtered.length} baris agenda surat siap dibuka di Excel.`,
      'export'
    );
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs font-medium text-stone-500 tracking-wide">
            Tata Usaha · {isSignedIn ? 'Tersinkronisasi Cloud' : 'Penyimpanan Lokal'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 mt-1 text-balance">
            Agenda Surat Masuk &amp; Keluar
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleQuickLogActiveDoc}
            disabled={saving}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg hover:bg-stone-50 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            Catat Surat Aktif
          </button>
          <button
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-stone-300 bg-white text-stone-800 rounded-lg hover:bg-stone-50 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Ekspor CSV / Excel
          </button>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Entri
          </button>
        </div>
      </div>

      {/* Summary metrics (quiet typographic row) */}
      <div className="grid grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white border border-stone-200 rounded-xl px-5 py-4">
          <p className="text-xs text-stone-500">Total Tercatat</p>
          <p className="font-serif text-3xl font-semibold text-stone-900 tabular-nums mt-0.5">
            {counts.total}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl px-5 py-4">
          <p className="text-xs text-stone-500 flex items-center gap-1.5">
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-700" />
            Surat Masuk
          </p>
          <p className="font-serif text-3xl font-semibold text-stone-900 tabular-nums mt-0.5">
            {counts.incoming}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl px-5 py-4">
          <p className="text-xs text-stone-500 flex items-center gap-1.5">
            <ArrowUpRight className="w-3.5 h-3.5 text-[#8A6525]" />
            Surat Keluar
          </p>
          <p className="font-serif text-3xl font-semibold text-stone-900 tabular-nums mt-0.5">
            {counts.outgoing}
          </p>
        </div>
      </div>

      {/* Add Entry Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#144535]/30 rounded-xl p-5 space-y-4 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-900">Catat Surat Baru</h2>
            <div className="flex gap-1 p-1 bg-stone-100 rounded-lg">
              {(
                [
                  ['in', 'Surat Masuk'],
                  ['out', 'Surat Keluar'],
                ] as const
              ).map(([val, label]) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => setDirection(val)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    direction === val ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                Nomor Surat
              </label>
              <input
                type="text"
                value={letterNumber}
                onChange={(e) => setLetterNumber(e.target.value)}
                placeholder="001/NK/XII/2026"
                className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                Tanggal Surat
              </label>
              <input
                type="date"
                required
                value={dateText}
                onChange={(e) => setDateText(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                {direction === 'in' ? 'Pengirim' : 'Tujuan / Penerima'} *
              </label>
              <input
                type="text"
                required
                value={counterparty}
                onChange={(e) => setCounterparty(e.target.value)}
                placeholder="Nama instansi atau individu"
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MailRegisterStatus)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-[#144535]"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                Perihal / Ringkasan Isi *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Undangan Rapat Koordinasi"
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                Kategori
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Resmi, Undangan, SK"
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-stone-600 mb-1">
              Catatan / Disposisi (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Diteruskan ke bagian keuangan"
              className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3.5 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan ke Agenda'}
            </button>
          </div>
        </form>
      )}

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg">
            {(
              [
                ['all', 'Semua'],
                ['in', 'Masuk'],
                ['out', 'Keluar'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setDirectionFilter(val)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  directionFilter === val
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-stone-300 bg-white rounded-lg focus:outline-none focus:border-[#144535]"
            aria-label="Filter bulan"
          />
          {monthFilter && (
            <button
              onClick={() => setMonthFilter('')}
              className="text-xs text-stone-500 hover:text-stone-900 underline underline-offset-2"
            >
              Semua bulan
            </button>
          )}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor, perihal, instansi..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-2">
            <p className="font-serif text-xl text-stone-800">Belum ada agenda surat</p>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Catat surat masuk atau klik “Catat Surat Aktif” untuk menyimpan surat keluar ke buku agenda bulanan.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-[#FAF9F6] text-stone-600 font-medium">
                  <th className="px-4 py-3">Arah</th>
                  <th className="px-4 py-3">Nomor Surat</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Perihal</th>
                  <th className="px-4 py-3">Pengirim / Tujuan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-stone-50/70 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 font-medium text-stone-800">
                        {entry.direction === 'in' ? (
                          <>
                            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-700" />
                            Masuk
                          </>
                        ) : (
                          <>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#8A6525]" />
                            Keluar
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11.5px] text-stone-700 whitespace-nowrap">
                      {entry.letterNumber || '—'}
                    </td>
                    <td className="px-4 py-3 text-stone-600 tabular-nums whitespace-nowrap">
                      {entry.dateText}
                    </td>
                    <td className="px-4 py-3 min-w-[200px]">
                      <p className="font-medium text-stone-900">{entry.subject}</p>
                      {entry.notes && (
                        <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
                          {entry.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-stone-700">{entry.counterparty}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <select
                        value={entry.status}
                        onChange={(e) =>
                          onSaveEntry({
                            ...entry,
                            status: e.target.value as MailRegisterStatus,
                          })
                        }
                        className="px-2 py-1 text-[11px] border border-stone-200 rounded-md bg-white text-stone-800 focus:outline-none focus:border-[#144535]"
                        aria-label={`Ubah status ${entry.subject}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openReminderModal(entry)}
                          className="p-1.5 text-stone-500 hover:text-[#144535] hover:bg-[#ECF2EE] rounded-md transition-colors"
                          title="Tambah pengingat kalender (.ics)"
                          aria-label={`Pengingat kalender untuk ${entry.subject}`}
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          className="p-1.5 text-stone-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                          title="Hapus entri"
                          aria-label={`Hapus ${entry.subject}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Calendar Reminder (.ics) Modal */}
      {reminderEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setReminderEntry(null)}
        >
          <form
            onSubmit={handleDownloadIcs}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xl"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
              <div className="min-w-0 pr-3">
                <h3 className="font-serif text-xl font-semibold text-stone-900">
                  Pengingat Kalender (.ics)
                </h3>
                <p className="text-xs text-stone-500 truncate mt-0.5">{reminderEntry.subject}</p>
              </div>
              <button
                type="button"
                onClick={() => setReminderEntry(null)}
                className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">
                    Tanggal Acara / Batas
                  </label>
                  <input
                    type="date"
                    required
                    value={remDate}
                    onChange={(e) => setRemDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">
                    Jam Pengingat
                  </label>
                  <input
                    type="time"
                    required
                    value={remTime}
                    onChange={(e) => setRemTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-stone-600 mb-1">
                  Alarm Notifikasi Sebelumnya
                </label>
                <select
                  value={remAlarm}
                  onChange={(e) => setRemAlarm(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-[#144535]"
                >
                  <option value={15}>15 menit sebelumnya</option>
                  <option value={30}>30 menit sebelumnya</option>
                  <option value={60}>1 jam sebelumnya</option>
                  <option value={180}>3 jam sebelumnya</option>
                  <option value={1440}>1 hari sebelumnya</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-stone-600 mb-1">
                  Catatan Disposisi / Pengingat (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={remNote}
                  onChange={(e) => setRemNote(e.target.value)}
                  placeholder="Contoh: Bawa salinan surat dan stempel resmi"
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] resize-none"
                />
              </div>

              <p className="text-[11px] text-stone-500 leading-relaxed">
                Berkas <strong>.ics</strong> kompatibel dengan Google Calendar, Apple Calendar, dan kalender bawaan HP Android maupun komputer.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-3.5 bg-[#FAF9F6] border-t border-stone-200">
              <button
                type="button"
                onClick={() => setReminderEntry(null)}
                className="px-3.5 py-2 text-xs font-medium text-stone-600 hover:text-stone-900"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                Unduh .ics
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
