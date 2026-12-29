export type SupportedLang = 'id' | 'en' | 'ar' | 'jv' | 'ms';

export type DocKind = 'letter' | 'card';
export type DocCategory = 'official' | 'unofficial' | 'greeting';
export type DocStatus = 'draft' | 'review' | 'approved' | 'sent';
export type HeaderStyle = 'classic' | 'modern' | 'minimal' | 'centered';
export type StampShape = 'circle' | 'oval' | 'rect';
export type CardFontStyle = 'serif' | 'sans';
export type NotificationType = 'collab' | 'number' | 'export' | 'bulk' | 'status' | 'info';
export type BulkChannel = 'whatsapp' | 'pdf' | 'word' | 'zip';

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  photoUrl?: string;
  preferredLang: SupportedLang;
}

export interface OrganizationProfile {
  id: string;
  ownerId: string;
  name: string;
  parentName: string;
  tagline: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  website: string;
  letterCode: string;
  numberFormat: string;
  nextSeqNumber: number;
  logoDataUrl: string;
  showDefaultCrest: boolean;
  primaryColor: string;
  headerStyle: HeaderStyle;
  stampShape: StampShape;
  stampColor: string;
  stampTextTop: string;
  stampTextBottom: string;
  stampCenterText: string;
  stampDataUrl: string;
  signatureDataUrl: string;
  signerName: string;
  signerTitle: string;
  signerNip: string;
}

export interface NaskahDocument {
  id: string;
  ownerId: string;
  ownerName: string;
  collaboratorUids: string[];
  shareEnabled: boolean;
  lastEditedBy: string;
  lastEditedByUid: string;
  docKind: DocKind;
  category: DocCategory;
  templateId: string;
  language: SupportedLang;
  title: string;
  letterNumber: string;
  dateText: string;
  city: string;
  attachment: string;
  subject: string;
  recipientName: string;
  recipientOrg: string;
  recipientAddress: string;
  recipientPhone: string;
  salutation: string;
  body: string;
  closing: string;
  signerName: string;
  signerTitle: string;
  signerNip: string;
  signatureDataUrl: string;
  stampVisible: boolean;
  stampShape: StampShape;
  stampColor: string;
  stampTextTop: string;
  stampTextBottom: string;
  stampCenterText: string;
  stampDataUrl: string;
  logoVisible: boolean;
  qrVisible?: boolean;
  approvedBy?: string;
  approvedAtText?: string;
  orgName: string;
  orgAddress: string;
  orgContact: string;
  cardThemeId: string;
  cardHeading: string;
  cardSubheading: string;
  cardMessage: string;
  cardFooter: string;
  cardPostscript?: string;
  cardEventDetails?: string;
  cardAccentColor: string;
  cardFontStyle: CardFontStyle;
  status: DocStatus;
  revision: number;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface PresenceEntry {
  uid: string;
  displayName: string;
  color: string;
  activeField: string;
  lastSeenMs?: number;
}

export interface DocumentComment {
  id: string;
  authorUid: string;
  authorName: string;
  text: string;
  createdAtMs?: number;
}

export interface SmartNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  docId?: string;
  isRead: boolean;
  createdAtMs?: number;
}

export interface BulkBatchLog {
  id: string;
  ownerId: string;
  docId: string;
  docTitle: string;
  totalRecipients: number;
  sentCount: number;
  channel: BulkChannel;
  recipientsPreview?: string;
  createdAtMs?: number;
}

export interface BulkRecipient {
  id: string;
  nama: string;
  instansi: string;
  alamat: string;
  telepon: string;
  jabatan: string;
  tanggalAcara?: string;
  waktuAcara?: string;
  lokasiAcara?: string;
}

export interface LetterTemplate {
  id: string;
  category: 'official' | 'unofficial';
  labels: Record<SupportedLang, { name: string; description: string; badge: string }>;
  content: Record<
    SupportedLang,
    {
      title: string;
      subject: string;
      attachment: string;
      salutation: string;
      body: string;
      closing: string;
      defaultLetterCode: string;
    }
  >;
}

export interface CardTheme {
  id: string;
  category: 'formal' | 'informal';
  occasion: Record<SupportedLang, string>;
  title: Record<SupportedLang, string>;
  imageUrl?: string;
  imageCropClass?: string;
  bgColor: string;
  textColor: string;
  subTextColor: string;
  accentColor: string;
  borderStyle: 'double' | 'ornate' | 'minimal' | 'floral';
  defaults: Record<
    SupportedLang,
    {
      subheading: string;
      heading: string;
      message: string;
      footer: string;
    }
  >;
}

export type AuditLogAction = 'created' | 'review' | 'approved' | 'sent' | 'reopened' | 'signed';

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorName: string;
  action: AuditLogAction;
  note?: string;
  createdAtMs?: number;
}

export type MailDirection = 'in' | 'out';
export type MailRegisterStatus = 'baru' | 'diproses' | 'selesai' | 'diarsipkan';

export interface MailRegisterEntry {
  id: string;
  ownerId: string;
  direction: MailDirection;
  letterNumber?: string;
  dateText: string;
  monthKey: string;
  subject: string;
  counterparty: string;
  category?: string;
  status: MailRegisterStatus;
  notes?: string;
  linkedDocId?: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface CustomTemplate {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  category: 'official' | 'unofficial';
  language: SupportedLang;
  subject?: string;
  attachment?: string;
  salutation?: string;
  body: string;
  closing?: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export type ActiveView = 'studio' | 'templates' | 'cards' | 'bulk' | 'agenda' | 'organization' | 'archive';

export type DeviceViewMode = 'auto' | 'desktop' | 'mobile';
export type UiFontScale = 'compact' | 'normal' | 'large';
export type LetterheadFontId =
  | 'cormorant'
  | 'times'
  | 'playfair'
  | 'merriweather'
  | 'cinzel'
  | 'jakarta'
  | 'montserrat'
  | 'amiri';

export interface AppPreferences {
  deviceViewMode: DeviceViewMode;
  previewScale: number; // e.g., 75, 85, 100, 110
  uiFontScale: UiFontScale;
  headerFont?: LetterheadFontId;
}
