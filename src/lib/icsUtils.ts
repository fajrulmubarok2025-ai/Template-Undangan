import { saveAs } from 'file-saver';
import type { MailRegisterEntry } from '../types';

function escapeIcsText(raw: string): string {
  return (raw || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsUtcStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

function toIcsLocalDateTime(dateStr: string, timeStr: string): string {
  const cleanDate = dateStr.replace(/-/g, '');
  const [hh = '09', mm = '00'] = (timeStr || '09:00').split(':');
  return `${cleanDate}T${hh.padStart(2, '0')}${mm.padStart(2, '0')}00`;
}

export function downloadAgendaIcsReminder(params: {
  entry: MailRegisterEntry;
  reminderDate: string; // YYYY-MM-DD
  reminderTime: string; // HH:mm
  reminderNote?: string;
  alarmMinutesBefore?: number;
}): void {
  const { entry, reminderDate, reminderTime, reminderNote, alarmMinutesBefore = 60 } = params;
  const now = new Date();
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(reminderDate)
    ? reminderDate
    : new Date().toISOString().slice(0, 10);
  const startLocal = toIcsLocalDateTime(safeDate, reminderTime);

  const [hh = 9, mm = 0] = (reminderTime || '09:00').split(':').map((v) => parseInt(v, 10) || 0);
  const endHour = String((hh + 1) % 24).padStart(2, '0');
  const endDateStr = hh === 23 ? nextDayIso(safeDate) : safeDate;
  const endLocal = `${endDateStr.replace(/-/g, '')}T${endHour}${String(mm).padStart(2, '0')}00`;

  const dirLabel = entry.direction === 'in' ? 'Surat Masuk' : 'Surat Keluar';
  const summary = `${dirLabel}: ${entry.subject}`;
  const descriptionParts = [
    `${dirLabel} — ${entry.counterparty}`,
    entry.letterNumber ? `Nomor: ${entry.letterNumber}` : '',
    entry.category ? `Kategori: ${entry.category}` : '',
    reminderNote ? `Pengingat: ${reminderNote}` : '',
    entry.notes ? `Catatan: ${entry.notes}` : '',
  ].filter(Boolean);

  const uid = `naskah-${entry.id}-${Date.now()}@naskah.studio`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Naskah Studio//Agenda Surat//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtcStamp(now)}`,
    `DTSTART:${startLocal}`,
    `DTEND:${endLocal}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descriptionParts.join('\n'))}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Pengingat: ${entry.subject}`)}`,
    `TRIGGER:-PT${Math.max(5, Math.round(alarmMinutesBefore))}M`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const slug = (entry.subject || 'agenda').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  saveAs(blob, `pengingat-${slug || 'surat'}.ics`);
}

function nextDayIso(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
