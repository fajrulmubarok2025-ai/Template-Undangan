import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  onSnapshot,
  serverTimestamp,
  type Timestamp,
  arrayUnion,
} from 'firebase/firestore';
import {
  db,
  auth,
  OperationType,
  handleFirestoreError,
  clampStr,
  generateSafeId,
  isValidFirestoreId,
} from './firebase';
import type {
  NaskahDocument,
  OrganizationProfile,
  SmartNotification,
  PresenceEntry,
  DocumentComment,
  BulkBatchLog,
  SupportedLang,
  NotificationType,
  BulkChannel,
  AuditLogAction,
  AuditLogEntry,
  MailRegisterEntry,
  CustomTemplate,
} from '../types';

function tsToMs(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

export async function saveUserProfile(preferredLang: SupportedLang): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `users/${user.uid}`;
  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        displayName: clampStr(user.displayName || user.email || 'Pengguna', 120),
        email: clampStr(user.email || '', 160),
        photoUrl: clampStr(user.photoURL || '', 500),
        preferredLang,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

function serializeOrgPayload(org: OrganizationProfile, isCreate: boolean) {
  const base = {
    name: clampStr(org.name || 'Instansi Baru', 160),
    parentName: clampStr(org.parentName, 160),
    tagline: clampStr(org.tagline, 200),
    address: clampStr(org.address, 300),
    city: clampStr(org.city, 100),
    phone: clampStr(org.phone, 60),
    email: clampStr(org.email, 160),
    website: clampStr(org.website, 160),
    letterCode: clampStr(org.letterCode || 'NK', 30),
    numberFormat: clampStr(org.numberFormat || '{seq}/{code}/{monthRoman}/{year}', 80),
    nextSeqNumber: Math.max(1, Math.min(999999, Math.round(org.nextSeqNumber || 1))),
    logoDataUrl: clampStr(org.logoDataUrl, 138000),
    showDefaultCrest: Boolean(org.showDefaultCrest),
    primaryColor: clampStr(org.primaryColor || '#144535', 20),
    headerStyle: org.headerStyle,
    stampShape: org.stampShape,
    stampColor: clampStr(org.stampColor || '#1E3A8A', 20),
    stampTextTop: clampStr(org.stampTextTop, 80),
    stampTextBottom: clampStr(org.stampTextBottom, 80),
    stampCenterText: clampStr(org.stampCenterText, 40),
    stampDataUrl: clampStr(org.stampDataUrl, 138000),
    signatureDataUrl: clampStr(org.signatureDataUrl, 138000),
    signerName: clampStr(org.signerName, 120),
    signerTitle: clampStr(org.signerTitle, 120),
    signerNip: clampStr(org.signerNip, 60),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    return {
      ...base,
      id: org.id,
      ownerId: org.ownerId,
      createdAt: serverTimestamp(),
    };
  }
  return base;
}

export async function loadOrganization(uid: string): Promise<OrganizationProfile | null> {
  const path = 'organizations';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0].data() as OrganizationProfile;
    return { ...d, id: snap.docs[0].id };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveOrganization(org: OrganizationProfile): Promise<OrganizationProfile> {
  const user = auth.currentUser;
  if (!user) throw new Error('Harus masuk terlebih dahulu untuk menyimpan profil instansi.');
  const safeId = isValidFirestoreId(org.id) && org.ownerId === user.uid ? org.id : `org_${user.uid.slice(0, 12)}`;
  const normalized: OrganizationProfile = { ...org, id: safeId, ownerId: user.uid };
  const ref = doc(db, 'organizations', safeId);
  const path = `organizations/${safeId}`;
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, serializeOrgPayload(normalized, true));
    } else {
      await updateDoc(ref, serializeOrgPayload(normalized, false));
    }
    return normalized;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

function serializeDocForCreate(d: NaskahDocument, uid: string, displayName: string) {
  const colls = Array.from(new Set([uid, ...(d.collaboratorUids || [])]))
    .filter((x) => isValidFirestoreId(x))
    .slice(0, 10);
  return {
    id: d.id,
    ownerId: uid,
    ownerName: clampStr(displayName, 120),
    collaboratorUids: colls,
    shareEnabled: Boolean(d.shareEnabled),
    lastEditedBy: clampStr(displayName, 120),
    lastEditedByUid: uid,
    docKind: d.docKind,
    category: d.category,
    templateId: clampStr(d.templateId, 80),
    language: d.language,
    title: clampStr(d.title || 'Tanpa Judul', 180),
    letterNumber: clampStr(d.letterNumber, 100),
    dateText: clampStr(d.dateText, 100),
    city: clampStr(d.city, 100),
    attachment: clampStr(d.attachment, 100),
    subject: clampStr(d.subject, 200),
    recipientName: clampStr(d.recipientName, 160),
    recipientOrg: clampStr(d.recipientOrg, 160),
    recipientAddress: clampStr(d.recipientAddress, 300),
    recipientPhone: clampStr(d.recipientPhone, 40),
    salutation: clampStr(d.salutation, 160),
    body: clampStr(d.body, 15900),
    closing: clampStr(d.closing, 2000),
    signerName: clampStr(d.signerName, 120),
    signerTitle: clampStr(d.signerTitle, 120),
    signerNip: clampStr(d.signerNip, 60),
    signatureDataUrl: clampStr(d.signatureDataUrl, 138000),
    stampVisible: Boolean(d.stampVisible),
    stampShape: d.stampShape || 'circle',
    stampColor: clampStr(d.stampColor || '#1E3A8A', 20),
    stampTextTop: clampStr(d.stampTextTop, 80),
    stampTextBottom: clampStr(d.stampTextBottom, 80),
    stampCenterText: clampStr(d.stampCenterText, 40),
    stampDataUrl: clampStr(d.stampDataUrl, 138000),
    logoVisible: Boolean(d.logoVisible),
    qrVisible: d.qrVisible !== false,
    approvedBy: clampStr(d.approvedBy || '', 120),
    approvedAtText: clampStr(d.approvedAtText || '', 100),
    orgName: clampStr(d.orgName, 160),
    orgAddress: clampStr(d.orgAddress, 300),
    orgContact: clampStr(d.orgContact, 220),
    cardThemeId: clampStr(d.cardThemeId, 60),
    cardHeading: clampStr(d.cardHeading, 160),
    cardSubheading: clampStr(d.cardSubheading, 160),
    cardMessage: clampStr(d.cardMessage, 2000),
    cardFooter: clampStr(d.cardFooter, 200),
    cardPostscript: clampStr(d.cardPostscript || '', 600),
    cardEventDetails: clampStr(d.cardEventDetails || '', 300),
    cardAccentColor: clampStr(d.cardAccentColor || '#D4AF37', 20),
    cardFontStyle: d.cardFontStyle === 'sans' ? 'sans' : 'serif',
    status: d.status || 'draft',
    revision: Math.max(1, Math.min(1000000, Math.round(d.revision || 1))),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

function serializeDocForUpdate(d: NaskahDocument, uid: string, displayName: string, isOwner: boolean) {
  const sharedFields = {
    lastEditedBy: clampStr(displayName, 120),
    lastEditedByUid: uid,
    templateId: clampStr(d.templateId, 80),
    language: d.language,
    title: clampStr(d.title || 'Tanpa Judul', 180),
    letterNumber: clampStr(d.letterNumber, 100),
    dateText: clampStr(d.dateText, 100),
    city: clampStr(d.city, 100),
    attachment: clampStr(d.attachment, 100),
    subject: clampStr(d.subject, 200),
    recipientName: clampStr(d.recipientName, 160),
    recipientOrg: clampStr(d.recipientOrg, 160),
    recipientAddress: clampStr(d.recipientAddress, 300),
    recipientPhone: clampStr(d.recipientPhone, 40),
    salutation: clampStr(d.salutation, 160),
    body: clampStr(d.body, 15900),
    closing: clampStr(d.closing, 2000),
    signerName: clampStr(d.signerName, 120),
    signerTitle: clampStr(d.signerTitle, 120),
    signerNip: clampStr(d.signerNip, 60),
    signatureDataUrl: clampStr(d.signatureDataUrl, 138000),
    stampVisible: Boolean(d.stampVisible),
    stampShape: d.stampShape || 'circle',
    stampColor: clampStr(d.stampColor || '#1E3A8A', 20),
    stampTextTop: clampStr(d.stampTextTop, 80),
    stampTextBottom: clampStr(d.stampTextBottom, 80),
    stampCenterText: clampStr(d.stampCenterText, 40),
    stampDataUrl: clampStr(d.stampDataUrl, 138000),
    logoVisible: Boolean(d.logoVisible),
    qrVisible: d.qrVisible !== false,
    orgName: clampStr(d.orgName, 160),
    orgAddress: clampStr(d.orgAddress, 300),
    orgContact: clampStr(d.orgContact, 220),
    cardThemeId: clampStr(d.cardThemeId, 60),
    cardHeading: clampStr(d.cardHeading, 160),
    cardSubheading: clampStr(d.cardSubheading, 160),
    cardMessage: clampStr(d.cardMessage, 2000),
    cardFooter: clampStr(d.cardFooter, 200),
    cardPostscript: clampStr(d.cardPostscript || '', 600),
    cardEventDetails: clampStr(d.cardEventDetails || '', 300),
    cardAccentColor: clampStr(d.cardAccentColor || '#D4AF37', 20),
    cardFontStyle: d.cardFontStyle === 'sans' ? 'sans' : 'serif',
    revision: Math.max(1, Math.min(1000000, Math.round((d.revision || 1) + 1))),
    updatedAt: serverTimestamp(),
  };

  if (isOwner) {
    return {
      ...sharedFields,
      shareEnabled: Boolean(d.shareEnabled),
      status: d.status || 'draft',
      approvedBy: clampStr(d.approvedBy || '', 120),
      approvedAtText: clampStr(d.approvedAtText || '', 100),
    };
  }
  return sharedFields;
}

function hydrateDoc(id: string, data: Record<string, unknown>): NaskahDocument {
  return {
    ...(data as unknown as NaskahDocument),
    id,
    createdAtMs: tsToMs(data.createdAt),
    updatedAtMs: tsToMs(data.updatedAt),
  };
}

export async function saveDocumentToCloud(docData: NaskahDocument): Promise<NaskahDocument> {
  const user = auth.currentUser;
  if (!user) throw new Error('Masuk dengan Google terlebih dahulu untuk menyimpan ke cloud.');
  const displayName = user.displayName || user.email || 'Pengguna';
  const safeId = isValidFirestoreId(docData.id) ? docData.id : generateSafeId('doc');
  const ref = doc(db, 'documents', safeId);
  const path = `documents/${safeId}`;
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload = serializeDocForCreate({ ...docData, id: safeId }, user.uid, displayName);
      await setDoc(ref, payload);
      return {
        ...docData,
        id: safeId,
        ownerId: user.uid,
        ownerName: displayName,
        collaboratorUids: payload.collaboratorUids,
        lastEditedBy: displayName,
        lastEditedByUid: user.uid,
        revision: payload.revision,
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      };
    } else {
      const existingData = snap.data();
      const isOwner = existingData.ownerId === user.uid;
      const payload = serializeDocForUpdate({ ...docData, id: safeId }, user.uid, displayName, isOwner);
      await updateDoc(ref, payload);
      return {
        ...docData,
        id: safeId,
        lastEditedBy: displayName,
        lastEditedByUid: user.uid,
        revision: payload.revision,
        updatedAtMs: Date.now(),
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudDocument(docId: string): Promise<void> {
  const path = `documents/${docId}`;
  try {
    await deleteDoc(doc(db, 'documents', docId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function toggleDocumentShare(docId: string, shareEnabled: boolean): Promise<void> {
  const path = `documents/${docId}`;
  try {
    await updateDoc(doc(db, 'documents', docId), {
      shareEnabled,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function joinSharedDocument(docId: string): Promise<NaskahDocument | null> {
  const user = auth.currentUser;
  if (!user || !isValidFirestoreId(docId)) return null;
  const path = `documents/${docId}`;
  try {
    const ref = doc(db, 'documents', docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data();
    const colls = Array.isArray(data.collaboratorUids) ? (data.collaboratorUids as string[]) : [];
    if (data.ownerId !== user.uid && !colls.includes(user.uid)) {
      if (!data.shareEnabled) return null;
      await updateDoc(ref, {
        collaboratorUids: arrayUnion(user.uid),
        updatedAt: serverTimestamp(),
      });
    }
    return hydrateDoc(snap.id, data as Record<string, unknown>);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export function subscribeUserDocuments(
  uid: string,
  onData: (docs: NaskahDocument[]) => void
): () => void {
  const path = 'documents';
  const q = query(
    collection(db, path),
    where('collaboratorUids', 'array-contains', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => hydrateDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeSingleDocument(
  docId: string,
  onData: (doc: NaskahDocument | null) => void
): () => void {
  const path = `documents/${docId}`;
  return onSnapshot(
    doc(db, 'documents', docId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(hydrateDoc(snap.id, snap.data() as Record<string, unknown>));
    },
    (error) => handleFirestoreError(error, OperationType.GET, path)
  );
}

// ---------- Presence & Comments (Real-Time Collaboration) ----------
const PRESENCE_COLORS = ['#144535', '#1E3A8A', '#8A6525', '#7C2D12', '#4C1D95'];

function pickPresenceColor(uid: string): string {
  let sum = 0;
  for (let i = 0; i < uid.length; i++) sum += uid.charCodeAt(i);
  return PRESENCE_COLORS[sum % PRESENCE_COLORS.length];
}

export async function updatePresence(docId: string, activeField: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidFirestoreId(docId)) return;
  const path = `documents/${docId}/presence/${user.uid}`;
  try {
    await setDoc(doc(db, 'documents', docId, 'presence', user.uid), {
      uid: user.uid,
      displayName: clampStr(user.displayName || user.email || 'Kolaborator', 120),
      color: pickPresenceColor(user.uid),
      activeField: clampStr(activeField, 60),
      lastSeen: serverTimestamp(),
    });
  } catch {
    // Non-fatal if doc hasn't been synced yet
  }
}

export async function removePresence(docId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidFirestoreId(docId)) return;
  try {
    await deleteDoc(doc(db, 'documents', docId, 'presence', user.uid));
  } catch {
    // Ignore cleanup errors on unmount
  }
}

export function subscribePresence(
  docId: string,
  onData: (entries: PresenceEntry[]) => void
): () => void {
  const path = `documents/${docId}/presence`;
  const q = query(collection(db, 'documents', docId, 'presence'), limit(15));
  return onSnapshot(
    q,
    (snap) => {
      const list: PresenceEntry[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid || d.id),
          displayName: String(data.displayName || 'Kolaborator'),
          color: String(data.color || '#144535'),
          activeField: String(data.activeField || ''),
          lastSeenMs: tsToMs(data.lastSeen),
        };
      });
      onData(list);
    },
    (error) => {
      console.warn('Presence listener info:', path, error.message);
    }
  );
}

export function subscribeComments(
  docId: string,
  onData: (comments: DocumentComment[]) => void
): () => void {
  const q = query(collection(db, 'documents', docId, 'comments'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list: DocumentComment[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            authorUid: String(data.authorUid || ''),
            authorName: String(data.authorName || 'Kolaborator'),
            text: String(data.text || ''),
            createdAtMs: tsToMs(data.createdAt),
          };
        })
        .sort((a, b) => (a.createdAtMs || 0) - (b.createdAtMs || 0));
      onData(list);
    },
    (error) => {
      console.warn('Comments listener info:', error.message);
    }
  );
}

export async function addDocumentComment(docId: string, text: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const commentId = generateSafeId('cmt');
  const path = `documents/${docId}/comments/${commentId}`;
  try {
    await setDoc(doc(db, 'documents', docId, 'comments', commentId), {
      id: commentId,
      authorUid: user.uid,
      authorName: clampStr(user.displayName || user.email || 'Pengguna', 120),
      text: clampStr(text.trim(), 1000),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteDocumentComment(docId: string, commentId: string): Promise<void> {
  const path = `documents/${docId}/comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'documents', docId, 'comments', commentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Smart Notifications ----------
export function subscribeNotifications(
  uid: string,
  onData: (items: SmartNotification[]) => void
): () => void {
  const path = 'notifications';
  const q = query(collection(db, path), where('userId', '==', uid), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const items: SmartNotification[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId || uid),
            title: String(data.title || ''),
            message: String(data.message || ''),
            type: (data.type as NotificationType) || 'info',
            docId: data.docId ? String(data.docId) : undefined,
            isRead: Boolean(data.isRead),
            createdAtMs: tsToMs(data.createdAt),
          };
        })
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function createNotification(params: {
  title: string;
  message: string;
  type: NotificationType;
  docId?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const notifId = generateSafeId('ntf');
  const path = `notifications/${notifId}`;
  try {
    await setDoc(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: user.uid,
      title: clampStr(params.title, 140),
      message: clampStr(params.message, 400),
      type: params.type,
      docId: clampStr(params.docId || '', 128),
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function markNotificationRead(notifId: string): Promise<void> {
  const path = `notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'notifications', notifId), { isRead: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ---------- Bulk Batch Logs ----------
export async function logBulkBatch(params: {
  docId: string;
  docTitle: string;
  totalRecipients: number;
  sentCount: number;
  channel: BulkChannel;
  recipientsPreview: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !isValidFirestoreId(params.docId)) return;
  const batchId = generateSafeId('blk');
  const path = `bulkBatches/${batchId}`;
  try {
    await setDoc(doc(db, 'bulkBatches', batchId), {
      id: batchId,
      ownerId: user.uid,
      docId: params.docId,
      docTitle: clampStr(params.docTitle, 180),
      totalRecipients: Math.max(1, Math.min(1000, params.totalRecipients)),
      sentCount: Math.max(0, Math.min(1000, params.sentCount)),
      channel: params.channel,
      recipientsPreview: clampStr(params.recipientsPreview, 1000),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Skip logging if doc is local-only and not yet saved to cloud
  }
}

export async function loadBulkBatches(uid: string): Promise<BulkBatchLog[]> {
  const path = 'bulkBatches';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId || uid),
          docId: String(data.docId || ''),
          docTitle: String(data.docTitle || ''),
          totalRecipients: Number(data.totalRecipients || 0),
          sentCount: Number(data.sentCount || 0),
          channel: (data.channel as BulkChannel) || 'whatsapp',
          recipientsPreview: data.recipientsPreview ? String(data.recipientsPreview) : '',
          createdAtMs: tsToMs(data.createdAt),
        };
      })
      .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// ---------- Audit Logs (Immutable Approval Trail) ----------
export function subscribeAuditLogs(
  docId: string,
  onData: (logs: AuditLogEntry[]) => void
): () => void {
  if (!isValidFirestoreId(docId)) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'documents', docId, 'auditLogs'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list: AuditLogEntry[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            actorUid: String(data.actorUid || ''),
            actorName: String(data.actorName || 'Pengguna'),
            action: (data.action as AuditLogAction) || 'review',
            note: data.note ? String(data.note) : '',
            createdAtMs: tsToMs(data.createdAt),
          };
        })
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      onData(list);
    },
    (error) => {
      console.warn('Audit logs listener info:', error.message);
    }
  );
}

export async function addAuditLog(
  docId: string,
  action: AuditLogAction,
  note?: string
): Promise<AuditLogEntry | null> {
  const user = auth.currentUser;
  if (!user || !isValidFirestoreId(docId)) return null;
  const logId = generateSafeId('aud');
  const actorName = clampStr(user.displayName || user.email || 'Pengguna', 120);
  const safeNote = clampStr(note || '', 300);
  const path = `documents/${docId}/auditLogs/${logId}`;
  try {
    await setDoc(doc(db, 'documents', docId, 'auditLogs', logId), {
      id: logId,
      actorUid: user.uid,
      actorName,
      action,
      note: safeNote,
      createdAt: serverTimestamp(),
    });
    return {
      id: logId,
      actorUid: user.uid,
      actorName,
      action,
      note: safeNote,
      createdAtMs: Date.now(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// ---------- Mail Register (Agenda Surat Masuk & Keluar) ----------
export function subscribeMailRegister(
  uid: string,
  onData: (entries: MailRegisterEntry[]) => void
): () => void {
  const path = 'mailRegister';
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const items: MailRegisterEntry[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            direction: (data.direction === 'in' ? 'in' : 'out') as MailRegisterEntry['direction'],
            letterNumber: data.letterNumber ? String(data.letterNumber) : '',
            dateText: String(data.dateText || ''),
            monthKey: String(data.monthKey || ''),
            subject: String(data.subject || ''),
            counterparty: String(data.counterparty || ''),
            category: data.category ? String(data.category) : '',
            status: (data.status as MailRegisterEntry['status']) || 'baru',
            notes: data.notes ? String(data.notes) : '',
            linkedDocId: data.linkedDocId ? String(data.linkedDocId) : '',
            createdAtMs: tsToMs(data.createdAt),
            updatedAtMs: tsToMs(data.updatedAt),
          };
        })
        .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function saveMailEntry(entry: MailRegisterEntry): Promise<MailRegisterEntry> {
  const user = auth.currentUser;
  if (!user) throw new Error('Masuk dengan Google terlebih dahulu untuk menyimpan agenda.');
  const safeId = isValidFirestoreId(entry.id) ? entry.id : generateSafeId('mail');
  const monthKey = /^\d{4}-\d{2}$/.test(entry.monthKey)
    ? entry.monthKey
    : new Date().toISOString().slice(0, 7);
  const path = `mailRegister/${safeId}`;
  const ref = doc(db, 'mailRegister', safeId);
  const shared = {
    direction: entry.direction === 'in' ? 'in' : 'out',
    letterNumber: clampStr(entry.letterNumber || '', 100),
    dateText: clampStr(entry.dateText || new Date().toISOString().slice(0, 10), 40),
    monthKey,
    subject: clampStr(entry.subject || 'Tanpa Perihal', 200),
    counterparty: clampStr(entry.counterparty || 'Umum', 160),
    category: clampStr(entry.category || '', 60),
    status: entry.status || 'baru',
    notes: clampStr(entry.notes || '', 500),
    linkedDocId: clampStr(entry.linkedDocId || '', 128),
    updatedAt: serverTimestamp(),
  };
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...shared,
        id: safeId,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, shared);
    }
    return {
      ...entry,
      id: safeId,
      ownerId: user.uid,
      monthKey,
      updatedAtMs: Date.now(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteMailEntry(entryId: string): Promise<void> {
  const path = `mailRegister/${entryId}`;
  try {
    await deleteDoc(doc(db, 'mailRegister', entryId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Custom Organization Templates ----------
export function subscribeCustomTemplates(
  uid: string,
  onData: (templates: CustomTemplate[]) => void
): () => void {
  const path = 'customTemplates';
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const items: CustomTemplate[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            name: String(data.name || ''),
            description: data.description ? String(data.description) : '',
            category: (data.category === 'unofficial' ? 'unofficial' : 'official') as CustomTemplate['category'],
            language: (data.language as SupportedLang) || 'id',
            subject: data.subject ? String(data.subject) : '',
            attachment: data.attachment ? String(data.attachment) : '',
            salutation: data.salutation ? String(data.salutation) : '',
            body: String(data.body || ''),
            closing: data.closing ? String(data.closing) : '',
            createdAtMs: tsToMs(data.createdAt),
            updatedAtMs: tsToMs(data.updatedAt),
          };
        })
        .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function saveCustomTemplate(tpl: CustomTemplate): Promise<CustomTemplate> {
  const user = auth.currentUser;
  if (!user) throw new Error('Masuk dengan Google terlebih dahulu untuk menyimpan template kustom.');
  const safeId = isValidFirestoreId(tpl.id) ? tpl.id : generateSafeId('tpl');
  const path = `customTemplates/${safeId}`;
  const ref = doc(db, 'customTemplates', safeId);
  const shared = {
    name: clampStr(tpl.name || 'Template Kustom', 140),
    description: clampStr(tpl.description || '', 260),
    category: tpl.category === 'unofficial' ? 'unofficial' : 'official',
    language: tpl.language || 'id',
    subject: clampStr(tpl.subject || '', 200),
    attachment: clampStr(tpl.attachment || '', 100),
    salutation: clampStr(tpl.salutation || '', 160),
    body: clampStr(tpl.body || ' ', 15900),
    closing: clampStr(tpl.closing || '', 2000),
    updatedAt: serverTimestamp(),
  };
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...shared,
        id: safeId,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, shared);
    }
    return {
      ...tpl,
      id: safeId,
      ownerId: user.uid,
      updatedAtMs: Date.now(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCustomTemplate(tplId: string): Promise<void> {
  const path = `customTemplates/${tplId}`;
  try {
    await deleteDoc(doc(db, 'customTemplates', tplId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Verification Lookup (public doc share / own doc) ----------
export async function fetchDocumentForVerification(docId: string): Promise<NaskahDocument | null> {
  if (!isValidFirestoreId(docId)) return null;
  try {
    const snap = await getDoc(doc(db, 'documents', docId));
    if (!snap.exists()) return null;
    return hydrateDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch {
    return null;
  }
}

