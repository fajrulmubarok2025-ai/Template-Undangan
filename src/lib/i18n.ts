import type { SupportedLang } from '../types';

export interface LangMeta {
  code: SupportedLang;
  label: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  dateLocale: string;
}

export const LANGUAGES: LangMeta[] = [
  { code: 'id', label: 'Indonesia', nativeName: 'Bahasa Indonesia', dir: 'ltr', dateLocale: 'id-ID' },
  { code: 'en', label: 'English', nativeName: 'English', dir: 'ltr', dateLocale: 'en-US' },
  { code: 'ar', label: 'Arab', nativeName: 'العربية', dir: 'rtl', dateLocale: 'ar-SA' },
  { code: 'jv', label: 'Jawa', nativeName: 'Basa Jawa', dir: 'ltr', dateLocale: 'id-ID' },
  { code: 'ms', label: 'Melayu', nativeName: 'Bahasa Melayu', dir: 'ltr', dateLocale: 'ms-MY' },
];

export function getLangMeta(lang: SupportedLang): LangMeta {
  return LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
}

export function formatLocalizedDate(lang: SupportedLang, date = new Date()): string {
  const meta = getLangMeta(lang);
  try {
    return new Intl.DateTimeFormat(meta.dateLocale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
}

export const LETTER_FIELD_LABELS: Record<
  SupportedLang,
  {
    number: string;
    attachment: string;
    subject: string;
    to: string;
    at: string;
    refPrefix: string;
  }
> = {
  id: {
    number: 'Nomor',
    attachment: 'Lampiran',
    subject: 'Perihal',
    to: 'Kepada Yth.',
    at: 'di Tempat',
    refPrefix: 'NIP / ID',
  },
  en: {
    number: 'Ref. No.',
    attachment: 'Enclosure',
    subject: 'Subject',
    to: 'To',
    at: 'Present',
    refPrefix: 'ID',
  },
  ar: {
    number: 'الرقم',
    attachment: 'المرفقات',
    subject: 'الموضوع',
    to: 'إلى المحترم',
    at: 'حفظه الله',
    refPrefix: 'الرقم الوظيفي',
  },
  jv: {
    number: 'Nomer',
    attachment: 'Lampiran',
    subject: 'Bab / Wigati',
    to: 'Katur Dhumateng',
    at: 'ing Panggenan',
    refPrefix: 'NIP / ID',
  },
  ms: {
    number: 'Rujukan',
    attachment: 'Lampiran',
    subject: 'Perkara',
    to: 'Kepada',
    at: 'Di Tempat',
    refPrefix: 'No. ID',
  },
};

export interface UiStrings {
  navStudio: string;
  navTemplates: string;
  navCards: string;
  navBulk: string;
  navAgenda: string;
  navOrg: string;
  navArchive: string;
  saveCloud: string;
  signIn: string;
  signOut: string;
  exportPdf: string;
  exportWord: string;
  exportPng: string;
  shareWa: string;
  newLetter: string;
  newCard: string;
  autoNumber: string;
  allCategories: string;
  official: string;
  unofficial: string;
  notifications: string;
  markAllRead: string;
  noNotifications: string;
  collaborate: string;
  copyLink: string;
}

export const UI_STRINGS: Record<SupportedLang, UiStrings> = {
  id: {
    navStudio: 'Editor',
    navTemplates: 'Template',
    navCards: 'Kartu Ucapan',
    navBulk: 'Undangan Massal',
    navAgenda: 'Agenda',
    navOrg: 'Instansi',
    navArchive: 'Arsip Cloud',
    saveCloud: 'Simpan Cloud',
    signIn: 'Masuk Google',
    signOut: 'Keluar',
    exportPdf: 'Ekspor PDF',
    exportWord: 'Ekspor Word',
    exportPng: 'Unduh Gambar',
    shareWa: 'Bagikan WA',
    newLetter: 'Surat Baru',
    newCard: 'Kartu Baru',
    autoNumber: 'Buat Nomor Otomatis',
    allCategories: 'Semua',
    official: 'Resmi',
    unofficial: 'Tidak Resmi',
    notifications: 'Notifikasi Pintar',
    markAllRead: 'Tandai dibaca',
    noNotifications: 'Belum ada notifikasi baru.',
    collaborate: 'Kolaborasi',
    copyLink: 'Salin Tautan',
  },
  en: {
    navStudio: 'Editor',
    navTemplates: 'Templates',
    navCards: 'Greeting Cards',
    navBulk: 'Bulk Invites',
    navAgenda: 'Register',
    navOrg: 'Organization',
    navArchive: 'Cloud Archive',
    saveCloud: 'Save Cloud',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    exportPdf: 'Export PDF',
    exportWord: 'Export Word',
    exportPng: 'Download PNG',
    shareWa: 'Share WA',
    newLetter: 'New Letter',
    newCard: 'New Card',
    autoNumber: 'Auto Number',
    allCategories: 'All',
    official: 'Formal',
    unofficial: 'Informal',
    notifications: 'Smart Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No new notifications.',
    collaborate: 'Collaborate',
    copyLink: 'Copy Link',
  },
  ar: {
    navStudio: 'المحرر',
    navTemplates: 'القوالب',
    navCards: 'بطاقات التهنئة',
    navBulk: 'دعوات جماعية',
    navAgenda: 'السجل',
    navOrg: 'المؤسسة',
    navArchive: 'الأرشيف السحابي',
    saveCloud: 'حفظ سحابي',
    signIn: 'تسجيل الدخول',
    signOut: 'خروج',
    exportPdf: 'تصدير PDF',
    exportWord: 'تصدير Word',
    exportPng: 'تنزيل صورة',
    shareWa: 'مشاركة واتساب',
    newLetter: 'خطاب جديد',
    newCard: 'بطاقة جديدة',
    autoNumber: 'ترقيم تلقائي',
    allCategories: 'الكل',
    official: 'رسمي',
    unofficial: 'غير رسمي',
    notifications: 'إشعارات ذكية',
    markAllRead: 'تحديد كمقروء',
    noNotifications: 'لا توجد إشعارات جديدة.',
    collaborate: 'تعاون',
    copyLink: 'نسخ الرابط',
  },
  jv: {
    navStudio: 'Editor',
    navTemplates: 'Template',
    navCards: 'Kartu Pangapura',
    navBulk: 'Ulem Massal',
    navAgenda: 'Agenda',
    navOrg: 'Instansi',
    navArchive: 'Arsip Cloud',
    saveCloud: 'Simpen Cloud',
    signIn: 'Mlebu Google',
    signOut: 'Metu',
    exportPdf: 'Ekspor PDF',
    exportWord: 'Ekspor Word',
    exportPng: 'Undhuh Gambar',
    shareWa: 'Bagikake WA',
    newLetter: 'Serat Anyar',
    newCard: 'Kartu Anyar',
    autoNumber: 'Nomer Otomatis',
    allCategories: 'Kabeh',
    official: 'Resmi',
    unofficial: 'Ora Resmi',
    notifications: 'Notifikasi Pinter',
    markAllRead: 'Tandhani diwaca',
    noNotifications: 'Durung ana notifikasi anyar.',
    collaborate: 'Kolaborasi',
    copyLink: 'Salin Link',
  },
  ms: {
    navStudio: 'Editor',
    navTemplates: 'Templat',
    navCards: 'Kad Ucapan',
    navBulk: 'Jemputan Pukal',
    navAgenda: 'Agenda',
    navOrg: 'Organisasi',
    navArchive: 'Arkib Awan',
    saveCloud: 'Simpan Awan',
    signIn: 'Log Masuk',
    signOut: 'Log Keluar',
    exportPdf: 'Eksport PDF',
    exportWord: 'Eksport Word',
    exportPng: 'Muat Turun PNG',
    shareWa: 'Kongsi WA',
    newLetter: 'Surat Baharu',
    newCard: 'Kad Baharu',
    autoNumber: 'Nombor Auto',
    allCategories: 'Semua',
    official: 'Rasmi',
    unofficial: 'Tidak Rasmi',
    notifications: 'Notifikasi Pintar',
    markAllRead: 'Tandakan dibaca',
    noNotifications: 'Tiada notifikasi baharu.',
    collaborate: 'Kolaborasi',
    copyLink: 'Salin Pautan',
  },
};
