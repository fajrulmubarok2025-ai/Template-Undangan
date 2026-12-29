import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Bell, Lock, LogOut, Menu, Settings, WifiOff, X } from 'lucide-react';
import { auth, generateSafeId, signInWithGoogle, signOutUser, testConnection } from './lib/firebase';
import {
  addAuditLog,
  addDocumentComment,
  createNotification,
  deleteCloudDocument,
  deleteCustomTemplate,
  deleteDocumentComment,
  deleteMailEntry,
  joinSharedDocument,
  loadBulkBatches,
  loadOrganization,
  markNotificationRead,
  removePresence,
  saveCustomTemplate,
  saveDocumentToCloud,
  saveMailEntry,
  saveOrganization,
  saveUserProfile,
  subscribeAuditLogs,
  subscribeComments,
  subscribeCustomTemplates,
  subscribeMailRegister,
  subscribeNotifications,
  subscribePresence,
  subscribeSingleDocument,
  subscribeUserDocuments,
  toggleDocumentShare,
  updatePresence,
} from './lib/cloudStore';
import {
  LETTER_TEMPLATES,
  createDefaultOrganization,
  createInitialDocumentFromTemplate,
} from './data/templates';
import { CARD_THEMES, getCardDefaults } from './data/cardThemes';
import { formatLetterNumber } from './lib/letterNumber';
import { DEFAULT_LETTERHEAD_FONT, LETTERHEAD_FONTS } from './lib/letterheadFonts';
import { exportArchiveToHtml, exportDocumentToHtml } from './lib/exportUtils';
import { UI_STRINGS, formatLocalizedDate } from './lib/i18n';
import { useOnlineStatus } from './hooks/usePWA';
import type {
  ActiveView,
  AppPreferences,
  AuditLogAction,
  AuditLogEntry,
  BulkBatchLog,
  CustomTemplate,
  DocStatus,
  DocumentComment,
  LetterTemplate,
  MailRegisterEntry,
  NaskahDocument,
  NotificationType,
  OrganizationProfile,
  PresenceEntry,
  SmartNotification,
  SupportedLang,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LetterEditorStudio } from './components/LetterEditorStudio';
import { TemplatesGallery } from './components/TemplatesGallery';
import { CardsStudio } from './components/CardsStudio';
import { BulkInvitationsPanel } from './components/BulkInvitationsPanel';
import { AgendaPanel } from './components/AgendaPanel';
import { OrganizationPanel } from './components/OrganizationPanel';
import { ArchivePanel } from './components/ArchivePanel';
import { SignaturePadModal } from './components/SignaturePadModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { CollaborationPanel } from './components/CollaborationPanel';
import { SettingsModal } from './components/SettingsModal';
import { VerificationModal } from './components/VerificationModal';
import { FamilyPhotoModal, FAMILY_PHOTO_URL } from './components/FamilyPhotoModal';
import { PinLockGate, isPinLockEnabled } from './components/PinLockGate';

const DEFAULT_PREFS: AppPreferences = {
  deviceViewMode: 'auto',
  previewScale: 100,
  uiFontScale: 'normal',
  headerFont: DEFAULT_LETTERHEAD_FONT,
};

function loadSavedPrefs(): AppPreferences {
  try {
    const raw = localStorage.getItem('naskah_prefs');
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    const validHeaderFont = LETTERHEAD_FONTS.some((f) => f.id === parsed.headerFont)
      ? parsed.headerFont
      : DEFAULT_LETTERHEAD_FONT;
    return {
      deviceViewMode:
        parsed.deviceViewMode === 'desktop' || parsed.deviceViewMode === 'mobile'
          ? parsed.deviceViewMode
          : 'auto',
      previewScale:
        typeof parsed.previewScale === 'number' && parsed.previewScale >= 70 && parsed.previewScale <= 120
          ? parsed.previewScale
          : 100,
      uiFontScale:
        parsed.uiFontScale === 'compact' || parsed.uiFontScale === 'large'
          ? parsed.uiFontScale
          : 'normal',
      headerFont: validHeaderFont,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function NaskahWorkspace() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('studio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [org, setOrg] = useState<OrganizationProfile>(() => createDefaultOrganization('local'));
  const [docData, setDocData] = useState<NaskahDocument>(() => {
    const initialOrg = createDefaultOrganization('local');
    return createInitialDocumentFromTemplate(LETTER_TEMPLATES[0], initialOrg, 'id', 'local', 'Pengguna');
  });
  const [cloudDocs, setCloudDocs] = useState<NaskahDocument[]>([]);
  const [bulkBatches, setBulkBatches] = useState<BulkBatchLog[]>([]);
  const [notifications, setNotifications] = useState<SmartNotification[]>([]);
  const [presence, setPresence] = useState<PresenceEntry[]>([]);
  const [comments, setComments] = useState<DocumentComment[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [mailEntries, setMailEntries] = useState<MailRegisterEntry[]>(() => {
    try {
      const raw = localStorage.getItem('naskah_mail_register');
      return raw ? (JSON.parse(raw) as MailRegisterEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>(() => {
    try {
      const raw = localStorage.getItem('naskah_custom_templates');
      return raw ? (JSON.parse(raw) as CustomTemplate[]) : [];
    } catch {
      return [];
    }
  });

  const [isDocInCloud, setIsDocInCloud] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

  const [sigModalOpen, setSigModalOpen] = useState(false);
  const [sigTarget, setSigTarget] = useState<'doc' | 'org'>('doc');
  const [notifOpen, setNotifOpen] = useState(false);
  const [collabOpen, setCollabOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [verifyModal, setVerifyModal] = useState<{ docId: string; letterNumber?: string } | null>(
    null
  );
  const [familyPhotoOpen, setFamilyPhotoOpen] = useState(false);
  const [pinEnabled, setPinEnabled] = useState<boolean>(() => isPinLockEnabled());
  const [appLocked, setAppLocked] = useState<boolean>(() => isPinLockEnabled());
  const [prefs, setPrefs] = useState<AppPreferences>(() => loadSavedPrefs());
  const isOnline = useOnlineStatus();

  const updatePrefs = useCallback((patch: Partial<AppPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem('naskah_prefs', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const px =
      prefs.uiFontScale === 'compact' ? '14px' : prefs.uiFontScale === 'large' ? '17px' : '16px';
    document.documentElement.style.fontSize = px;
  }, [prefs.uiFontScale]);

  const isRemoteUpdateRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingShareDocRef = useRef<string | null>(null);

  const ui = UI_STRINGS[docData.language] || UI_STRINGS.id;
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const isOwner = !user || !isDocInCloud || docData.ownerId === user.uid;

  const showToast = useCallback((title: string, message: string) => {
    setToast({ title, message });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4200);
  }, []);

  const notify = useCallback(
    async (title: string, message: string, type: NotificationType = 'info', docId?: string) => {
      showToast(title, message);
      if (auth.currentUser) {
        await createNotification({ title, message, type, docId: docId || docData.id });
      }
    },
    [showToast, docData.id]
  );

  // Startup Firestore connection check & deep-link detection (?doc= / ?verify=)
  useEffect(() => {
    testConnection();
    const params = new URLSearchParams(window.location.search);
    const sharedDocId = params.get('doc');
    if (sharedDocId) {
      pendingShareDocRef.current = sharedDocId;
    }
    const verifyDocId = params.get('verify');
    if (verifyDocId) {
      setVerifyModal({ docId: verifyDocId, letterNumber: params.get('no') || undefined });
    }
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setCloudDocs([]);
        setNotifications([]);
        setBulkBatches([]);
        setPresence([]);
        setComments([]);
        setIsDocInCloud(false);
        return;
      }

      saveUserProfile(docData.language).catch(() => {});

      try {
        const loadedOrg = await loadOrganization(nextUser.uid);
        if (loadedOrg) {
          setOrg(loadedOrg);
          setDocData((prev) =>
            prev.ownerId === 'local'
              ? {
                  ...prev,
                  ownerId: nextUser.uid,
                  ownerName: nextUser.displayName || nextUser.email || 'Pengguna',
                  collaboratorUids: [nextUser.uid],
                  orgName: loadedOrg.name,
                  orgAddress: loadedOrg.address,
                  orgContact: `${loadedOrg.phone} · ${loadedOrg.email} · ${loadedOrg.website}`,
                  signerName: prev.signerName || loadedOrg.signerName,
                  signerTitle: prev.signerTitle || loadedOrg.signerTitle,
                  signerNip: prev.signerNip || loadedOrg.signerNip,
                  signatureDataUrl: prev.signatureDataUrl || loadedOrg.signatureDataUrl,
                }
              : prev
          );
        } else {
          setOrg((prev) => ({
            ...prev,
            id: `org_${nextUser.uid.slice(0, 12)}`,
            ownerId: nextUser.uid,
          }));
        }

        const batches = await loadBulkBatches(nextUser.uid);
        setBulkBatches(batches);

        if (pendingShareDocRef.current) {
          const joined = await joinSharedDocument(pendingShareDocRef.current);
          pendingShareDocRef.current = null;
          if (joined) {
            isRemoteUpdateRef.current = true;
            setDocData(joined);
            setIsDocInCloud(true);
            setActiveView(joined.docKind === 'card' ? 'cards' : 'studio');
            showToast('Bergabung ke Kolaborasi', `Anda kini mengedit "${joined.title}" bersama.`);
          }
        }
      } catch (err) {
        console.warn('Init user data:', err);
      }
    });
    return unsub;
  }, [showToast]);

  // Subscribe to user's cloud documents, notifications, agenda, and custom templates
  useEffect(() => {
    if (!authReady || !user?.uid) return;
    const unsubDocs = subscribeUserDocuments(user.uid, (docs) => {
      setCloudDocs(docs);
    });
    const unsubNotifs = subscribeNotifications(user.uid, (items) => {
      setNotifications(items);
    });
    const unsubMail = subscribeMailRegister(user.uid, (items) => {
      setMailEntries(items);
    });
    const unsubCustomTpls = subscribeCustomTemplates(user.uid, (items) => {
      setCustomTemplates(items);
    });
    return () => {
      unsubDocs();
      unsubNotifs();
      unsubMail();
      unsubCustomTpls();
    };
  }, [authReady, user?.uid]);

  // Real-time collaboration sync for active cloud document
  useEffect(() => {
    if (!authReady || !user?.uid || !isDocInCloud || !docData.id) return;
    const activeDocId = docData.id;

    updatePresence(activeDocId, 'melihat');

    const unsubDoc = subscribeSingleDocument(activeDocId, (remote) => {
      if (!remote) return;
      if (remote.lastEditedByUid && remote.lastEditedByUid !== user.uid) {
        isRemoteUpdateRef.current = true;
        setDocData(remote);
      }
    });
    const unsubPresence = subscribePresence(activeDocId, (entries) => {
      setPresence(entries);
    });
    const unsubComments = subscribeComments(activeDocId, (list) => {
      setComments(list);
    });
    const unsubAudit = subscribeAuditLogs(activeDocId, (logs) => {
      setAuditLogs(logs);
    });

    return () => {
      unsubDoc();
      unsubPresence();
      unsubComments();
      unsubAudit();
      removePresence(activeDocId);
    };
  }, [authReady, user?.uid, isDocInCloud, docData.id]);

  // Debounced auto-save when editing a cloud-synced document
  const queueCloudSave = useCallback(
    (nextDoc: NaskahDocument) => {
      if (!user || !isDocInCloud) return;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(async () => {
        setIsSaving(true);
        try {
          const saved = await saveDocumentToCloud(nextDoc);
          setDocData((prev) => ({
            ...prev,
            revision: saved.revision,
            lastEditedBy: saved.lastEditedBy,
            lastEditedByUid: saved.lastEditedByUid,
          }));
        } catch (err) {
          console.warn('Auto-save skipped:', err);
        } finally {
          setIsSaving(false);
        }
      }, 1800);
    },
    [user, isDocInCloud]
  );

  const handleDocChange = useCallback(
    (patch: Partial<NaskahDocument>) => {
      setDocData((prev) => {
        const next = { ...prev, ...patch };
        if (!isRemoteUpdateRef.current) {
          queueCloudSave(next);
        } else {
          isRemoteUpdateRef.current = false;
        }
        return next;
      });
    },
    [queueCloudSave]
  );

  const handleFieldFocus = useCallback(
    (fieldName: string) => {
      if (user && isDocInCloud) {
        updatePresence(docData.id, fieldName);
      }
    },
    [user, isDocInCloud, docData.id]
  );

  const handleSignIn = async () => {
    try {
      const signedUser = await signInWithGoogle();
      showToast('Berhasil Masuk', `Selamat datang, ${signedUser.displayName || signedUser.email}.`);
    } catch {
      showToast('Gagal Masuk', 'Proses login Google dibatalkan atau terhalang.');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    showToast('Keluar', 'Anda telah keluar dari akun cloud.');
  };

  const handleSaveDocCloud = async () => {
    if (!user) {
      await handleSignIn();
      return;
    }
    setIsSaving(true);
    try {
      const saved = await saveDocumentToCloud(docData);
      setDocData(saved);
      setIsDocInCloud(true);
      await notify(
        'Tersimpan di Cloud',
        `"${saved.title}" berhasil disinkronkan (revisi v${saved.revision}).`,
        'info',
        saved.id
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveOrgCloud = async () => {
    // Always sync org metadata onto current open document preview
    setDocData((prev) => ({
      ...prev,
      orgName: org.name,
      orgAddress: org.address,
      orgContact: `${org.phone} · ${org.email} · ${org.website}`,
      signerName: prev.signerName || org.signerName,
      signerTitle: prev.signerTitle || org.signerTitle,
      signerNip: prev.signerNip || org.signerNip,
      stampShape: org.stampShape,
      stampColor: org.stampColor,
      stampTextTop: org.stampTextTop,
      stampTextBottom: org.stampTextBottom,
      stampCenterText: org.stampCenterText,
      stampDataUrl: org.stampDataUrl,
    }));

    if (!user) {
      showToast('Profil Diterapkan', 'Perubahan profil instansi diterapkan pada pratinjau lokal.');
      return;
    }

    const saved = await saveOrganization(org);
    setOrg(saved);
    await notify('Profil Instansi Disimpan', `Kop surat & stempel "${saved.name}" tersinkron ke cloud.`, 'info');
  };

  const handleGenerateAutoNumber = async () => {
    const categoryCode = docData.category === 'official' ? 'UND' : 'PRI';
    const nextNum = formatLetterNumber(
      org.numberFormat,
      org.nextSeqNumber,
      org.letterCode,
      categoryCode
    );
    const updatedOrg = { ...org, nextSeqNumber: org.nextSeqNumber + 1 };
    setOrg(updatedOrg);
    handleDocChange({ letterNumber: nextNum });
    if (user) {
      saveOrganization(updatedOrg).catch(() => {});
    }
    await notify('Nomor Surat Otomatis Dibuat', `Nomor ${nextNum} telah diterapkan ke surat.`, 'number', docData.id);
  };

  const handleSelectTemplate = (tpl: LetterTemplate, lang: SupportedLang) => {
    const next = createInitialDocumentFromTemplate(
      tpl,
      org,
      lang,
      user?.uid || 'local',
      user?.displayName || 'Pengguna'
    );
    setDocData(next);
    setIsDocInCloud(false);
    setPresence([]);
    setComments([]);
    setActiveView('studio');
    showToast('Template Dimuat', `${tpl.labels[lang].name} siap diedit.`);
  };

  const handleOpenCards = () => {
    if (docData.docKind !== 'card') {
      const theme = CARD_THEMES[0];
      const defs = getCardDefaults(theme, docData.language);
      setDocData((prev) => ({
        ...prev,
        docKind: 'card',
        category: 'greeting',
        cardThemeId: theme.id,
        cardSubheading: defs.subheading,
        cardHeading: defs.heading,
        cardMessage: defs.message,
        cardFooter: defs.footer,
        cardAccentColor: theme.accentColor,
        title: `Kartu: ${defs.heading}`,
      }));
    }
    setActiveView('cards');
  };

  const handleOpenCloudDoc = (d: NaskahDocument) => {
    isRemoteUpdateRef.current = false;
    setDocData(d);
    setIsDocInCloud(true);
    setActiveView(d.docKind === 'card' ? 'cards' : 'studio');
  };

  const handleDeleteCloudDoc = async (docId: string) => {
    await deleteCloudDocument(docId);
    if (docData.id === docId) {
      setIsDocInCloud(false);
    }
    showToast('Dokumen Dihapus', 'Dokumen telah dihapus dari arsip cloud.');
  };

  const handleToggleShare = async (enabled: boolean) => {
    let targetId = docData.id;
    if (!isDocInCloud) {
      const saved = await saveDocumentToCloud({ ...docData, shareEnabled: enabled });
      setDocData(saved);
      setIsDocInCloud(true);
      targetId = saved.id;
    } else {
      await toggleDocumentShare(targetId, enabled);
      setDocData((prev) => ({ ...prev, shareEnabled: enabled }));
    }
    await notify(
      enabled ? 'Tautan Kolaborasi Aktif' : 'Tautan Dinonaktifkan',
      enabled
        ? 'Salin tautan untuk mengajak rekan mengedit secara real-time.'
        : 'Dokumen kembali bersifat privat.',
      'collab',
      targetId
    );
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => !n.isRead);
    await Promise.all(unread.map((n) => markNotificationRead(n.id)));
  };

  // ---------- Approval Lock & Immutable Audit Trail ----------
  const handleChangeStatus = async (nextStatus: DocStatus, note?: string) => {
    const wasLocked = docData.status === 'approved' || docData.status === 'sent';
    const isNowApproving = nextStatus === 'approved' || nextStatus === 'sent';
    const actorName = user?.displayName || user?.email || 'Pemilik';
    const nowText = new Date().toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const patch: Partial<NaskahDocument> = { status: nextStatus };
    if (isNowApproving) {
      patch.approvedBy = docData.approvedBy || actorName;
      patch.approvedAtText = docData.approvedAtText || nowText;
    } else if (wasLocked) {
      patch.approvedBy = '';
      patch.approvedAtText = '';
    }

    const updatedDoc: NaskahDocument = { ...docData, ...patch };
    setDocData(updatedDoc);

    const action: AuditLogAction =
      wasLocked && !isNowApproving
        ? 'reopened'
        : nextStatus === 'approved'
        ? 'approved'
        : nextStatus === 'sent'
        ? 'sent'
        : 'review';

    if (user) {
      try {
        const saved = await saveDocumentToCloud(updatedDoc);
        setDocData(saved);
        setIsDocInCloud(true);
        await addAuditLog(saved.id, action, note);
      } catch (err) {
        console.warn('Status save info:', err);
      }
    } else {
      setAuditLogs((prev) => [
        {
          id: generateSafeId('aud'),
          actorUid: 'local',
          actorName,
          action,
          note: note || '',
          createdAtMs: Date.now(),
        },
        ...prev,
      ]);
    }

    const msgMap: Record<DocStatus, string> = {
      draft: 'Status dokumen kembali menjadi draf.',
      review: wasLocked ? 'Kunci dibuka kembali untuk revisi.' : 'Dokumen diajukan untuk ditinjau.',
      approved: 'Surat disetujui dan dikunci agar kolaborator tidak dapat mengubah isi.',
      sent: 'Surat ditandai telah dikirim dan dikunci.',
    };
    await notify('Status Diperbarui', msgMap[nextStatus], 'status', updatedDoc.id);
  };

  // ---------- Custom Organization Templates ----------
  const handleSaveAsCustomTemplate = async (name: string, description: string) => {
    const newTpl: CustomTemplate = {
      id: generateSafeId('tpl'),
      ownerId: user?.uid || 'local',
      name,
      description,
      category: docData.category === 'unofficial' ? 'unofficial' : 'official',
      language: docData.language,
      subject: docData.subject,
      attachment: docData.attachment,
      salutation: docData.salutation,
      body: docData.body,
      closing: docData.closing,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };

    if (user) {
      const saved = await saveCustomTemplate(newTpl);
      await notify(
        'Template Instansi Disimpan',
        `"${saved.name}" kini tersedia di halaman Template.`,
        'info'
      );
    } else {
      setCustomTemplates((prev) => {
        const next = [newTpl, ...prev];
        try {
          localStorage.setItem('naskah_custom_templates', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      showToast('Template Lokal Disimpan', `"${newTpl.name}" tersimpan di perangkat ini.`);
    }
  };

  const handleSelectCustomTemplate = (tpl: CustomTemplate) => {
    const next: NaskahDocument = {
      ...docData,
      id: generateSafeId('doc'),
      ownerId: user?.uid || 'local',
      ownerName: user?.displayName || 'Pengguna',
      collaboratorUids: user?.uid ? [user.uid] : [],
      shareEnabled: false,
      docKind: 'letter',
      category: tpl.category,
      templateId: tpl.id,
      language: tpl.language,
      title: tpl.name,
      letterNumber: '',
      dateText: formatLocalizedDate(tpl.language),
      attachment: tpl.attachment || '',
      subject: tpl.subject || tpl.name,
      salutation: tpl.salutation || '',
      body: tpl.body,
      closing: tpl.closing || '',
      status: 'draft',
      approvedBy: '',
      approvedAtText: '',
      revision: 1,
      logoVisible: tpl.category === 'official',
      stampVisible: tpl.category === 'official',
      qrVisible: tpl.category === 'official',
    };
    setDocData(next);
    setIsDocInCloud(false);
    setAuditLogs([]);
    setActiveView('studio');
    showToast('Template Kustom Dimuat', `"${tpl.name}" siap diedit.`);
  };

  const handleDeleteCustomTemplate = async (tplId: string) => {
    if (user) {
      await deleteCustomTemplate(tplId);
    } else {
      setCustomTemplates((prev) => {
        const next = prev.filter((t) => t.id !== tplId);
        try {
          localStorage.setItem('naskah_custom_templates', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
    showToast('Template Dihapus', 'Template kustom berhasil dihapus.');
  };

  // ---------- Mail Register (Agenda Surat Masuk & Keluar) ----------
  const handleSaveMailEntry = async (entry: MailRegisterEntry) => {
    if (user) {
      await saveMailEntry(entry);
    } else {
      setMailEntries((prev) => {
        const idx = prev.findIndex((e) => e.id === entry.id);
        const next =
          idx >= 0
            ? prev.map((e) => (e.id === entry.id ? { ...entry, updatedAtMs: Date.now() } : e))
            : [{ ...entry, updatedAtMs: Date.now() }, ...prev];
        try {
          localStorage.setItem('naskah_mail_register', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
  };

  const handleDeleteMailEntry = async (entryId: string) => {
    if (user) {
      await deleteMailEntry(entryId);
    } else {
      setMailEntries((prev) => {
        const next = prev.filter((e) => e.id !== entryId);
        try {
          localStorage.setItem('naskah_mail_register', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
    showToast('Entri Dihapus', 'Baris agenda surat telah dihapus.');
  };

  const handleLogActiveDocToAgenda = async () => {
    const todayIso = new Date().toISOString().slice(0, 10);
    await handleSaveMailEntry({
      id: generateSafeId('mail'),
      ownerId: user?.uid || 'local',
      direction: 'out',
      letterNumber: docData.letterNumber || '',
      dateText: todayIso,
      monthKey: todayIso.slice(0, 7),
      subject: docData.subject || docData.title || 'Surat Keluar',
      counterparty: docData.recipientOrg || docData.recipientName || 'Penerima',
      category: docData.category === 'official' ? 'Resmi' : 'Pribadi',
      status: docData.status === 'sent' ? 'selesai' : 'baru',
      notes: `Dicatat dari Editor (${docData.title})`,
      linkedDocId: docData.id,
    });
    await notify(
      'Dicatat ke Agenda',
      `"${docData.subject || docData.title}" masuk ke Agenda Surat Keluar.`,
      'info',
      docData.id
    );
  };

  const navItems: { id: ActiveView; label: string; onClick: () => void }[] = [
    { id: 'studio', label: ui.navStudio, onClick: () => setActiveView('studio') },
    { id: 'templates', label: ui.navTemplates, onClick: () => setActiveView('templates') },
    { id: 'cards', label: ui.navCards, onClick: handleOpenCards },
    { id: 'bulk', label: ui.navBulk, onClick: () => setActiveView('bulk') },
    { id: 'agenda', label: ui.navAgenda, onClick: () => setActiveView('agenda') },
    { id: 'organization', label: ui.navOrg, onClick: () => setActiveView('organization') },
    { id: 'archive', label: ui.navArchive, onClick: () => setActiveView('archive') },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EF] text-[#1A1816]">
      {/* Clean Three-Zone Top Bar */}
      <header className="no-print sticky top-0 z-40 h-14 sm:h-16 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-stone-200 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          onClick={() => setActiveView('studio')}
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#144535] whitespace-nowrap shrink-0"
        >
          Naskah
        </button>

        {/* Zone 2: Clean Typography Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={item.onClick}
              className={`text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === item.id
                  ? 'text-[#144535] border-[#144535]'
                  : 'text-stone-600 border-transparent hover:text-stone-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary Action + Compact Notification/Auth Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFamilyPhotoOpen(true)}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden ring-2 ring-[#D4AF37]/75 hover:ring-[#144535] hover:scale-105 transition-all shrink-0 focus:outline-none focus:ring-[#144535]"
            title="Lihat foto keluarga"
            aria-label="Buka foto keluarga"
          >
            <img
              src={FAMILY_PHOTO_URL}
              alt="Foto keluarga"
              className="w-full h-full object-cover object-top"
            />
          </button>

          <button
            onClick={() => setNotifOpen(true)}
            className="relative p-1.5 sm:p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors"
            aria-label="Notifikasi Pintar"
          >
            <Bell className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#8A6525]" />
            )}
          </button>

          {pinEnabled && (
            <button
              type="button"
              onClick={() => setAppLocked(true)}
              className="p-1.5 sm:p-2 text-stone-600 hover:text-[#144535] hover:bg-stone-200/60 rounded-lg transition-colors"
              title="Kunci aplikasi"
              aria-label="Kunci aplikasi"
            >
              <Lock className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
            </button>
          )}

          <button
            onClick={() => setSettingsOpen(true)}
            className="p-1.5 sm:p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors"
            title="Pengaturan & Unduh HTML"
            aria-label="Pengaturan"
          >
            <Settings className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={handleSaveDocCloud}
                disabled={isSaving}
                className="px-2.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                {isSaving ? '...' : (
                  <>
                    <span className="sm:hidden">Simpan</span>
                    <span className="hidden sm:inline">{ui.saveCloud}</span>
                  </>
                )}
              </button>
              <button
                onClick={handleSignOut}
                className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors hidden sm:inline-flex"
                title={`Keluar (${user.displayName || user.email})`}
                aria-label="Keluar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleSignIn}
              className="px-2.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors whitespace-nowrap shrink-0"
            >
              {ui.signIn}
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-1.5 text-stone-700 hover:bg-stone-200/60 rounded-lg shrink-0"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="no-print lg:hidden bg-[#FAF9F6] border-b border-stone-200 px-4 py-3 grid grid-cols-2 gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                item.onClick();
                setMobileMenuOpen(false);
              }}
              className={`px-3 py-2 text-xs font-medium rounded-lg text-left ${
                activeView === item.id
                  ? 'bg-[#144535] text-white'
                  : 'bg-white border border-stone-200 text-stone-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Content Viewport */}
      <main className="flex-1">
        {activeView === 'studio' && (
          <LetterEditorStudio
            docData={docData}
            org={org}
            isSignedIn={Boolean(user)}
            isOwner={isOwner}
            isSaving={isSaving}
            isDocInCloud={isDocInCloud}
            presence={presence}
            auditLogs={auditLogs}
            prefs={prefs}
            onChange={handleDocChange}
            onFieldFocus={handleFieldFocus}
            onGenerateAutoNumber={handleGenerateAutoNumber}
            onSaveCloud={handleSaveDocCloud}
            onOpenSignature={() => {
              setSigTarget('doc');
              setSigModalOpen(true);
            }}
            onOpenCollab={() => setCollabOpen(true)}
            onOpenOrg={() => setActiveView('organization')}
            onChangeStatus={handleChangeStatus}
            onSaveAsTemplate={handleSaveAsCustomTemplate}
            onLogToAgenda={handleLogActiveDocToAgenda}
            onOpenVerifyModal={() =>
              setVerifyModal({ docId: docData.id, letterNumber: docData.letterNumber })
            }
            onChangeHeaderFont={(font) => updatePrefs({ headerFont: font })}
            onNotify={(t, m, type) => {
              notify(t, m, type, docData.id);
            }}
          />
        )}

        {activeView === 'templates' && (
          <TemplatesGallery
            currentLang={docData.language}
            customTemplates={customTemplates}
            onSelectTemplate={handleSelectTemplate}
            onSelectCustomTemplate={handleSelectCustomTemplate}
            onDeleteCustomTemplate={(tplId) => {
              void handleDeleteCustomTemplate(tplId);
            }}
            onOpenCards={handleOpenCards}
          />
        )}

        {activeView === 'cards' && (
          <CardsStudio
            docData={docData}
            org={org}
            isSignedIn={Boolean(user)}
            prefs={prefs}
            onChange={handleDocChange}
            onSaveCloud={handleSaveDocCloud}
            onOpenSignature={() => {
              setSigTarget('doc');
              setSigModalOpen(true);
            }}
            onNotify={(t, m, type) => {
              notify(t, m, type, docData.id);
            }}
          />
        )}

        {activeView === 'bulk' && (
          <BulkInvitationsPanel
            docData={docData}
            org={org}
            isSignedIn={Boolean(user)}
            onNotify={(t, m, type) => {
              notify(t, m, type, docData.id);
            }}
          />
        )}

        {activeView === 'agenda' && (
          <AgendaPanel
            entries={mailEntries}
            activeDoc={docData}
            isSignedIn={Boolean(user)}
            onSaveEntry={handleSaveMailEntry}
            onDeleteEntry={handleDeleteMailEntry}
            onNotify={(t, m, type) => {
              notify(t, m, type, docData.id);
            }}
          />
        )}

        {activeView === 'organization' && (
          <OrganizationPanel
            org={org}
            isSignedIn={Boolean(user)}
            headerFont={prefs.headerFont}
            onChangeHeaderFont={(font) => updatePrefs({ headerFont: font })}
            onChange={(patch) => setOrg((prev) => ({ ...prev, ...patch }))}
            onSaveCloud={handleSaveOrgCloud}
            onOpenSignature={() => {
              setSigTarget('org');
              setSigModalOpen(true);
            }}
          />
        )}

        {activeView === 'archive' && (
          <ArchivePanel
            docs={cloudDocs}
            batches={bulkBatches}
            isSignedIn={Boolean(user)}
            onSignIn={handleSignIn}
            onOpenDoc={handleOpenCloudDoc}
            onDeleteDoc={handleDeleteCloudDoc}
            onCreateNew={() => setActiveView('templates')}
          />
        )}
      </main>

      {/* Modals & Drawers */}
      <SignaturePadModal
        open={sigModalOpen}
        defaultName={sigTarget === 'org' ? org.signerName : docData.signerName}
        currentSignature={sigTarget === 'org' ? org.signatureDataUrl : docData.signatureDataUrl}
        onClose={() => setSigModalOpen(false)}
        onSave={(dataUrl) => {
          if (sigTarget === 'org') {
            setOrg((prev) => ({ ...prev, signatureDataUrl: dataUrl }));
            showToast('Tanda Tangan Disimpan', 'Tanda tangan default instansi diperbarui.');
          } else {
            handleDocChange({ signatureDataUrl: dataUrl });
            if (user && isDocInCloud) {
              void addAuditLog(docData.id, 'signed', 'Tanda tangan digital diterapkan');
            }
            showToast('Tanda Tangan Diterapkan', 'Tanda tangan digital berhasil ditambahkan.');
          }
        }}
      />

      <NotificationDrawer
        open={notifOpen}
        notifications={notifications}
        onClose={() => setNotifOpen(false)}
        onMarkRead={(id) => markNotificationRead(id)}
        onMarkAllRead={handleMarkAllRead}
        onSelectNotification={(n) => {
          if (n.docId) {
            const match = cloudDocs.find((d) => d.id === n.docId);
            if (match) {
              handleOpenCloudDoc(match);
              setNotifOpen(false);
            }
          }
        }}
      />

      <CollaborationPanel
        open={collabOpen}
        docData={docData}
        isSignedIn={Boolean(user)}
        currentUid={user?.uid}
        isOwner={isOwner}
        presence={presence}
        comments={comments}
        onClose={() => setCollabOpen(false)}
        onToggleShare={handleToggleShare}
        onAddComment={async (text) => {
          let targetId = docData.id;
          if (!isDocInCloud) {
            const saved = await saveDocumentToCloud(docData);
            setDocData(saved);
            setIsDocInCloud(true);
            targetId = saved.id;
          }
          await addDocumentComment(targetId, text);
        }}
        onDeleteComment={async (commentId) => {
          await deleteDocumentComment(docData.id, commentId);
        }}
        onSignIn={handleSignIn}
      />

      <SettingsModal
        open={settingsOpen}
        prefs={prefs}
        activeDocTitle={docData.title}
        activeDocKind={docData.docKind}
        archiveCount={cloudDocs.length > 0 ? cloudDocs.length : 1}
        onClose={() => setSettingsOpen(false)}
        onChangePrefs={updatePrefs}
        onResetPrefs={() => updatePrefs(DEFAULT_PREFS)}
        onDownloadCurrentHtml={() => {
          void exportDocumentToHtml(docData, org, prefs.headerFont).then(() => {
            notify(
              'HTML Offline Diunduh',
              `"${docData.title}.html" siap dibuka langsung di browser komputer atau HP.`,
              'export',
              docData.id
            );
          });
        }}
        onDownloadArchiveHtml={() => {
          const list = cloudDocs.length > 0 ? cloudDocs : [docData];
          exportArchiveToHtml(list, org);
          notify(
            'Arsip HTML Diunduh',
            `${list.length} dokumen berhasil dikemas ke berkas HTML offline.`,
            'export',
            docData.id
          );
        }}
        onLockNow={() => setAppLocked(true)}
        onPinStatusChange={(enabled) => setPinEnabled(enabled)}
      />

      {verifyModal && (
        <VerificationModal
          docId={verifyModal.docId}
          letterNumber={verifyModal.letterNumber}
          localDoc={docData.id === verifyModal.docId ? docData : null}
          onClose={() => setVerifyModal(null)}
        />
      )}

      <FamilyPhotoModal open={familyPhotoOpen} onClose={() => setFamilyPhotoOpen(false)} />

      {appLocked && <PinLockGate onUnlocked={() => setAppLocked(false)} />}

      {/* Unobtrusive Offline Banner (PWA) */}
      {!isOnline && (
        <div className="no-print fixed bottom-5 left-5 z-50 flex items-center gap-2 bg-amber-900 text-amber-50 text-xs font-medium px-3.5 py-2.5 rounded-xl shadow-lg border border-amber-700/60">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>Sedang offline · Perubahan lokal tetap tersimpan di perangkat</span>
        </div>
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 max-w-sm bg-stone-900 text-white rounded-xl px-4 py-3 shadow-xl border border-stone-700/60">
          <p className="text-xs font-semibold">{toast.title}</p>
          <p className="text-xs text-stone-300 mt-0.5 leading-relaxed">{toast.message}</p>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NaskahWorkspace />
    </ErrorBoundary>
  );
}
