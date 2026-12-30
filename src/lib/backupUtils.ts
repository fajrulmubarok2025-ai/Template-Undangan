import { saveAs } from 'file-saver';
import type {
  AppPreferences,
  BulkBatchLog,
  CustomTemplate,
  MailRegisterEntry,
  NaskahDocument,
  OrganizationProfile,
} from '../types';

export interface NaskahBackupPayload {
  app: 'naskah';
  version: 1;
  exportedAt: string;
  prefs?: AppPreferences;
  org?: OrganizationProfile;
  savedDocs: NaskahDocument[];
  mailEntries: MailRegisterEntry[];
  customTemplates: CustomTemplate[];
  bulkBatches: BulkBatchLog[];
  favoriteTemplates: string[];
  favoriteCards: string[];
}

export function exportFullBackupJson(data: Omit<NaskahBackupPayload, 'app' | 'version' | 'exportedAt'>): string {
  const payload: NaskahBackupPayload = {
    app: 'naskah',
    version: 1,
    exportedAt: new Date().toISOString(),
    ...data,
  };
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `Naskah-Backup-${dateStamp}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  saveAs(blob, fileName);
  return fileName;
}

export async function parseBackupJson(file: File): Promise<NaskahBackupPayload> {
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Ukuran berkas cadangan terlalu besar (maksimal 20 MB).');
  }
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Format berkas tidak valid. Pilih berkas .json hasil ekspor Naskah.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Isi berkas cadangan tidak dikenali.');
  }

  const obj = parsed as Partial<NaskahBackupPayload>;
  if (obj.app !== 'naskah' && !Array.isArray(obj.savedDocs)) {
    throw new Error('Berkas ini bukan cadangan resmi dari aplikasi Naskah.');
  }

  return {
    app: 'naskah',
    version: 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    prefs: obj.prefs && typeof obj.prefs === 'object' ? obj.prefs : undefined,
    org: obj.org && typeof obj.org === 'object' ? obj.org : undefined,
    savedDocs: Array.isArray(obj.savedDocs) ? obj.savedDocs : [],
    mailEntries: Array.isArray(obj.mailEntries) ? obj.mailEntries : [],
    customTemplates: Array.isArray(obj.customTemplates) ? obj.customTemplates : [],
    bulkBatches: Array.isArray(obj.bulkBatches) ? obj.bulkBatches : [],
    favoriteTemplates: Array.isArray(obj.favoriteTemplates)
      ? obj.favoriteTemplates.filter((v): v is string => typeof v === 'string')
      : [],
    favoriteCards: Array.isArray(obj.favoriteCards)
      ? obj.favoriteCards.filter((v): v is string => typeof v === 'string')
      : [],
  };
}
