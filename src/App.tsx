import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Building2,
  ChevronDown,
  FileText,
  FolderArchive,
  LayoutGrid,
  Lock,
  Mail,
  Menu,
  Save,
  Send,
  Settings,
  WifiOff,
  X,
} from 'lucide-react';
import {
  LETTER_TEMPLATES,
  createDefaultOrganization,
  createInitialDocumentFromTemplate,
} from './data/templates';
import { CARD_THEMES, getCardDefaults } from './data/cardThemes';
import { formatLetterNumber } from './lib/letterNumber';
import { DEFAULT_LETTERHEAD_FONT, LETTERHEAD_FONTS } from './lib/letterheadFonts';
import { exportArchiveToHtml, exportDocumentToHtml } from './lib/exportUtils';
import { exportFullBackupJson, parseBackupJson } from './lib/backupUtils';
import { generateSafeId } from './lib/idUtils';
import { formatLocalizedDate } from './lib/i18n';
import { useOnlineStatus } from './hooks/usePWA';
import type {
  ActiveView,
  AppPreferences,
  BulkBatchLog,
  CustomTemplate,
  LetterTemplate,
  MailRegisterEntry,
  NaskahDocument,
  NotificationType,
  OrganizationProfile,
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
import { SettingsModal } from './components/SettingsModal';
import { VerificationModal } from './components/VerificationModal';
import { FamilyPhotoModal, FAMILY_PHOTO_URL } from './components/FamilyPhotoModal';
import { PinLockGate, isPinLockEnabled } from './components/PinLockGate';

const STORAGE_KEYS = {
  prefs: 'naskah_prefs',
  activeDraft: 'naskah_active_draft',
  savedDocs: 'naskah_saved_docs',
  org: 'naskah_org_profile',
  notifications: 'naskah_notifications',
  bulkBatches: 'naskah_bulk_batches',
  mailRegister: 'naskah_mail_register',
  customTemplates: 'naskah_custom_templates',
  favTemplates: 'naskah_fav_templates',
  favCards: 'naskah_fav_cards',
} as const;

const DEFAULT_PREFS: AppPreferences = {
  deviceViewMode: 'auto',
  previewScale: 100,
  uiFontScale: 'normal',
  headerFont: DEFAULT_LETTERHEAD_FONT,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function loadSavedPrefs(): AppPreferences {
  const parsed = readJson<Partial<AppPreferences>>(STORAGE_KEYS.prefs, {});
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
}

function loadInitialOrg(): OrganizationProfile {
  const defaults = createDefaultOrganization('local');
  const saved = readJson<Partial<OrganizationProfile> | null>(STORAGE_KEYS.org, null);
  return saved ? { ...defaults, ...saved, ownerId: 'local' } : defaults;
}

function loadInitialDoc(org: OrganizationProfile): NaskahDocument {
  const savedDraft = readJson<NaskahDocument | null>(STORAGE_KEYS.activeDraft, null);
  if (savedDraft && typeof savedDraft.id === 'string' && typeof savedDraft.title === 'string') {
    return { ...savedDraft, ownerId: 'local' };
  }
  return createInitialDocumentFromTemplate(LETTER_TEMPLATES[0], org, 'id', 'local', 'Pengguna');
}

function NaskahWorkspace() {
  const [activeView, setActiveView] = useState<ActiveView>('studio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const [org, setOrg] = useState<OrganizationProfile>(() => loadInitialOrg());
  const [docData, setDocData] = useState<NaskahDocument>(() => loadInitialDoc(loadInitialOrg()));
  const [savedDocs, setSavedDocs] = useState<NaskahDocument[]>(() =>
    readJson<NaskahDocument[]>(STORAGE_KEYS.savedDocs, [])
  );
  const [bulkBatches, setBulkBatches] = useState<BulkBatchLog[]>(() =>
    readJson<BulkBatchLog[]>(STORAGE_KEYS.bulkBatches, [])
  );
  const [notifications, setNotifications] = useState<SmartNotification[]>(() =>
    readJson<SmartNotification[]>(STORAGE_KEYS.notifications, [])
  );
  const [mailEntries, setMailEntries] = useState<MailRegisterEntry[]>(() =>
    readJson<MailRegisterEntry[]>(STORAGE_KEYS.mailRegister, [])
  );
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>(() =>
    readJson<CustomTemplate[]>(STORAGE_KEYS.customTemplates, [])
  );
  const [favTemplates, setFavTemplates] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.favTemplates, [])
  );
  const [favCards, setFavCards] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.favCards, [])
  );

  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

  const [sigModalOpen, setSigModalOpen] = useState(false);
  const [sigTarget, setSigTarget] = useState<'doc' | 'org'>('doc');
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [verifyModal, setVerifyModal] = useState<{ docId: string; letterNumber?: string } | null>(
    null
  );
  const [familyPhotoOpen, setFamilyPhotoOpen] = useState(false);
  const [pinEnabled, setPinEnabled] = useState<boolean>(() => isPinLockEnabled());
  const [appLocked, setAppLocked] = useState<boolean>(() => isPinLockEnabled());
  const [prefs, setPrefs] = useState<AppPreferences>(() => loadSavedPrefs());
  const isOnline = useOnlineStatus();

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedDocsRef = useRef(savedDocs);
  savedDocsRef.current = savedDocs;

  const updatePrefs = useCallback((patch: Partial<AppPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      writeJson(STORAGE_KEYS.prefs, next);
      return next;
    });
  }, []);

  useEffect(() => {
    const px =
      prefs.uiFontScale === 'compact' ? '14px' : prefs.uiFontScale === 'large' ? '17px' : '16px';
    document.documentElement.style.fontSize = px;
  }, [prefs.uiFontScale]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const showToast = useCallback((title: string, message: string) => {
    setToast({ title, message });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3800);
  }, []);

  const notify = useCallback(
    (title: string, message: string, type: NotificationType = 'info', docId?: string) => {
      showToast(title, message);
      const entry: SmartNotification = {
        id: generateSafeId('notif'),
        userId: 'local',
        docId: docId || docData.id,
        type,
        title,
        message,
        isRead: false,
        createdAtMs: Date.now(),
      };
      setNotifications((prev) => {
        const next = [entry, ...prev].slice(0, 40);
        writeJson(STORAGE_KEYS.notifications, next);
        return next;
      });
    },
    [showToast, docData.id]
  );

  // Upsert a document in local archive storage
  const persistDocLocal = useCallback((target: NaskahDocument, bumpRevision: boolean): NaskahDocument => {
    const updated: NaskahDocument = {
      ...target,
      ownerId: 'local',
      ownerName: target.ownerName || 'Pengguna',
      revision: bumpRevision ? (target.revision || 0) + 1 : target.revision || 1,
      lastEditedBy: 'Pengguna',
      lastEditedByUid: 'local',
      updatedAtMs: Date.now(),
    };
    setSavedDocs((prev) => {
      const idx = prev.findIndex((d) => d.id === updated.id);
      const next =
        idx >= 0
          ? prev.map((d) => (d.id === updated.id ? updated : d))
          : [updated, ...prev];
      writeJson(STORAGE_KEYS.savedDocs, next);
      return next;
    });
    return updated;
  }, []);

  // Auto-save active draft ALWAYS (even if not yet archived) + sync archived copies
  const queueLocalAutoSave = useCallback(
    (nextDoc: NaskahDocument) => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        setIsSaving(true);
        try {
          writeJson(STORAGE_KEYS.activeDraft, nextDoc);
          const alreadySaved = savedDocsRef.current.some((d) => d.id === nextDoc.id);
          if (alreadySaved) {
            persistDocLocal(nextDoc, false);
          }
        } finally {
          setIsSaving(false);
        }
      }, 700);
    },
    [persistDocLocal]
  );

  const handleDocChange = useCallback(
    (patch: Partial<NaskahDocument>) => {
      setDocData((prev) => {
        const next = { ...prev, ...patch };
        queueLocalAutoSave(next);
        return next;
      });
    },
    [queueLocalAutoSave]
  );

  const handleSaveDocLocal = async () => {
    setIsSaving(true);
    try {
      const saved = persistDocLocal(docData, true);
      setDocData(saved);
      writeJson(STORAGE_KEYS.activeDraft, saved);
      notify(
        'Tersimpan di Arsip',
        `"${saved.title}" berhasil disimpan di perangkat (v${saved.revision}).`,
        'info',
        saved.id
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveOrgLocal = async () => {
    const savedOrg: OrganizationProfile = { ...org, ownerId: 'local' };
    setOrg(savedOrg);
    writeJson(STORAGE_KEYS.org, savedOrg);
    setDocData((prev) => {
      const next = {
        ...prev,
        orgName: savedOrg.name,
        orgAddress: savedOrg.address,
        orgContact: `${savedOrg.phone} · ${savedOrg.email} · ${savedOrg.website}`,
        signerName: prev.signerName || savedOrg.signerName,
        signerTitle: prev.signerTitle || savedOrg.signerTitle,
        signerNip: prev.signerNip || savedOrg.signerNip,
        stampShape: savedOrg.stampShape,
        stampColor: savedOrg.stampColor,
        stampTextTop: savedOrg.stampTextTop,
        stampTextBottom: savedOrg.stampTextBottom,
        stampCenterText: savedOrg.stampCenterText,
        stampDataUrl: savedOrg.stampDataUrl,
      };
      writeJson(STORAGE_KEYS.activeDraft, next);
      return next;
    });
    notify('Profil Instansi Disimpan', `Kop surat & stempel "${savedOrg.name}" tersimpan.`, 'info');
  };

  const handleGenerateAutoNumber = () => {
    const categoryCode = docData.category === 'official' ? 'UND' : 'PRI';
    const nextNum = formatLetterNumber(
      org.numberFormat,
      org.nextSeqNumber,
      org.letterCode,
      categoryCode
    );
    const updatedOrg = { ...org, nextSeqNumber: org.nextSeqNumber + 1 };
    setOrg(updatedOrg);
    writeJson(STORAGE_KEYS.org, updatedOrg);
    handleDocChange({ letterNumber: nextNum });
    notify('Nomor Surat Otomatis', `Nomor ${nextNum} diterapkan.`, 'number', docData.id);
  };

  const handleSelectTemplate = (tpl: LetterTemplate, lang: SupportedLang) => {
    const next = createInitialDocumentFromTemplate(tpl, org, lang, 'local', 'Pengguna');
    setDocData(next);
    writeJson(STORAGE_KEYS.activeDraft, next);
    setActiveView('studio');
    showToast('Template Dimuat', `${tpl.labels[lang].name} siap diedit.`);
  };

  const handleOpenCards = () => {
    if (docData.docKind !== 'card') {
      const theme = CARD_THEMES[0];
      const defs = getCardDefaults(theme, docData.language);
      const next: NaskahDocument = {
        ...docData,
        docKind: 'card',
        category: 'greeting',
        cardThemeId: theme.id,
        cardSubheading: defs.subheading,
        cardHeading: defs.heading,
        cardMessage: defs.message,
        cardFooter: defs.footer,
        cardAccentColor: theme.accentColor,
        title: `Kartu: ${defs.heading}`,
      };
      setDocData(next);
      writeJson(STORAGE_KEYS.activeDraft, next);
    }
    setActiveView('cards');
  };

  const handleOpenSavedDoc = (d: NaskahDocument) => {
    setDocData(d);
    writeJson(STORAGE_KEYS.activeDraft, d);
    setActiveView(d.docKind === 'card' ? 'cards' : 'studio');
  };

  const handleDuplicateSavedDoc = (d: NaskahDocument) => {
    const cloned: NaskahDocument = {
      ...d,
      id: generateSafeId('doc'),
      title: `${d.title} (Salinan)`,
      revision: 1,
      status: 'draft',
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
    const next = [cloned, ...savedDocs];
    setSavedDocs(next);
    writeJson(STORAGE_KEYS.savedDocs, next);
    setDocData(cloned);
    writeJson(STORAGE_KEYS.activeDraft, cloned);
    setActiveView(cloned.docKind === 'card' ? 'cards' : 'studio');
    showToast('Dokumen Diduplikat', `"${cloned.title}" siap diedit.`);
  };

  const handleDeleteSavedDoc = (docId: string) => {
    setSavedDocs((prev) => {
      const next = prev.filter((d) => d.id !== docId);
      writeJson(STORAGE_KEYS.savedDocs, next);
      return next;
    });
    showToast('Dokumen Dihapus', 'Dokumen telah dihapus dari arsip perangkat.');
  };

  const handleToggleFavTemplate = (id: string) => {
    setFavTemplates((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      writeJson(STORAGE_KEYS.favTemplates, next);
      return next;
    });
  };

  const handleToggleFavCard = (id: string) => {
    setFavCards((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      writeJson(STORAGE_KEYS.favCards, next);
      return next;
    });
  };

  const handleLogBulkBatch = useCallback(
    (entry: Omit<BulkBatchLog, 'id' | 'ownerId' | 'createdAtMs'>) => {
      const newLog: BulkBatchLog = {
        ...entry,
        id: generateSafeId('batch'),
        ownerId: 'local',
        createdAtMs: Date.now(),
      };
      setBulkBatches((prev) => {
        const next = [newLog, ...prev].slice(0, 50);
        writeJson(STORAGE_KEYS.bulkBatches, next);
        return next;
      });
    },
    []
  );

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, isRead: true } : n));
      writeJson(STORAGE_KEYS.notifications, next);
      return next;
    });
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, isRead: true }));
      writeJson(STORAGE_KEYS.notifications, next);
      return next;
    });
  };

  // ---------- Full JSON Backup & Restore ----------
  const handleExportBackupJson = () => {
    const fileName = exportFullBackupJson({
      prefs,
      org,
      savedDocs,
      mailEntries,
      customTemplates,
      bulkBatches,
      favoriteTemplates: favTemplates,
      favoriteCards: favCards,
    });
    notify('Cadangan JSON Diekspor', `Berkas "${fileName}" berhasil disimpan.`, 'export');
  };

  const handleImportBackupJson = async (file: File): Promise<string> => {
    const payload = await parseBackupJson(file);
    if (payload.prefs) {
      updatePrefs(payload.prefs);
    }
    if (payload.org) {
      const restoredOrg = { ...createDefaultOrganization('local'), ...payload.org, ownerId: 'local' };
      setOrg(restoredOrg);
      writeJson(STORAGE_KEYS.org, restoredOrg);
    }
    setSavedDocs(payload.savedDocs);
    writeJson(STORAGE_KEYS.savedDocs, payload.savedDocs);
    setMailEntries(payload.mailEntries);
    writeJson(STORAGE_KEYS.mailRegister, payload.mailEntries);
    setCustomTemplates(payload.customTemplates);
    writeJson(STORAGE_KEYS.customTemplates, payload.customTemplates);
    setBulkBatches(payload.bulkBatches);
    writeJson(STORAGE_KEYS.bulkBatches, payload.bulkBatches);
    setFavTemplates(payload.favoriteTemplates);
    writeJson(STORAGE_KEYS.favTemplates, payload.favoriteTemplates);
    setFavCards(payload.favoriteCards);
    writeJson(STORAGE_KEYS.favCards, payload.favoriteCards);

    const summary = `Berhasil memulihkan ${payload.savedDocs.length} dokumen, ${payload.mailEntries.length} agenda, dan ${payload.customTemplates.length} template kustom.`;
    showToast('Data Dipulihkan', summary);
    return summary;
  };

  // ---------- Custom Organization Templates ----------
  const handleSaveAsCustomTemplate = async (name: string, description: string) => {
    const newTpl: CustomTemplate = {
      id: generateSafeId('tpl'),
      ownerId: 'local',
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

    setCustomTemplates((prev) => {
      const next = [newTpl, ...prev];
      writeJson(STORAGE_KEYS.customTemplates, next);
      return next;
    });
    notify('Template Disimpan', `"${newTpl.name}" tersimpan di perangkat ini.`, 'info');
  };

  const handleSelectCustomTemplate = (tpl: CustomTemplate) => {
    const next: NaskahDocument = {
      ...docData,
      id: generateSafeId('doc'),
      ownerId: 'local',
      ownerName: 'Pengguna',
      collaboratorUids: [],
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
      qrVisible: false,
    };
    setDocData(next);
    writeJson(STORAGE_KEYS.activeDraft, next);
    setActiveView('studio');
    showToast('Template Kustom Dimuat', `"${tpl.name}" siap diedit.`);
  };

  const handleDeleteCustomTemplate = (tplId: string) => {
    setCustomTemplates((prev) => {
      const next = prev.filter((t) => t.id !== tplId);
      writeJson(STORAGE_KEYS.customTemplates, next);
      return next;
    });
    showToast('Template Dihapus', 'Template kustom berhasil dihapus.');
  };

  // ---------- Mail Register ----------
  const handleSaveMailEntry = async (entry: MailRegisterEntry) => {
    setMailEntries((prev) => {
      const idx = prev.findIndex((e) => e.id === entry.id);
      const next =
        idx >= 0
          ? prev.map((e) => (e.id === entry.id ? { ...entry, updatedAtMs: Date.now() } : e))
          : [{ ...entry, updatedAtMs: Date.now() }, ...prev];
      writeJson(STORAGE_KEYS.mailRegister, next);
      return next;
    });
  };

  const handleDeleteMailEntry = async (entryId: string) => {
    setMailEntries((prev) => {
      const next = prev.filter((e) => e.id !== entryId);
      writeJson(STORAGE_KEYS.mailRegister, next);
      return next;
    });
    showToast('Entri Dihapus', 'Baris agenda surat telah dihapus.');
  };

  const handleLogActiveDocToAgenda = async () => {
    const todayIso = new Date().toISOString().slice(0, 10);
    await handleSaveMailEntry({
      id: generateSafeId('mail'),
      ownerId: 'local',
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
    notify(
      'Dicatat ke Agenda',
      `"${docData.subject || docData.title}" masuk ke Agenda Surat Keluar.`,
      'info',
      docData.id
    );
  };

  // Streamlined 4 Core Nav Items + 3 Secondary Tools in "Lainnya"
  const coreNavItems: { id: ActiveView; label: string; icon: typeof FileText; onClick: () => void }[] = [
    { id: 'studio', label: 'Surat', icon: FileText, onClick: () => setActiveView('studio') },
    { id: 'cards', label: 'Kartu', icon: Mail, onClick: handleOpenCards },
    { id: 'templates', label: 'Template', icon: LayoutGrid, onClick: () => setActiveView('templates') },
    { id: 'archive', label: 'Arsip', icon: FolderArchive, onClick: () => setActiveView('archive') },
  ];

  const secondaryNavItems: { id: ActiveView; label: string; desc: string; icon: typeof Building2 }[] = [
    { id: 'organization', label: 'Kop & Instansi', desc: 'Logo, stempel, font kop & penomoran', icon: Building2 },
    { id: 'agenda', label: 'Agenda Surat', desc: 'Buku surat masuk & keluar', icon: BookOpen },
    { id: 'bulk', label: 'Kirim Massal', desc: 'Buat undangan banyak penerima sekaligus', icon: Send },
  ];

  const isSecondaryActive = secondaryNavItems.some((s) => s.id === activeView);

  const verifyLocalDoc =
    verifyModal && docData.id === verifyModal.docId
      ? docData
      : verifyModal
      ? savedDocs.find((d) => d.id === verifyModal.docId) || null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EF] text-[#1A1816]">
      {/* Calm, Airy Top Bar */}
      <header className="no-print sticky top-0 z-40 h-14 sm:h-16 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-stone-200 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-6">
        <button
          onClick={() => setActiveView('studio')}
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#144535] whitespace-nowrap shrink-0"
        >
          Naskah
        </button>

        {/* Desktop 4 Core Links + "Lainnya" Dropdown */}
        <nav className="hidden lg:flex items-center gap-7">
          {coreNavItems.map((item) => (
            <button
              key={item.id}
              onClick={item.onClick}
              className={`text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeView === item.id
                  ? 'text-[#144535] border-[#144535]'
                  : 'text-stone-600 border-transparent hover:text-stone-900'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreMenuOpen((v) => !v)}
              className={`inline-flex items-center gap-1 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                isSecondaryActive
                  ? 'text-[#144535] border-[#144535]'
                  : 'text-stone-600 border-transparent hover:text-stone-900'
              }`}
            >
              Lainnya
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {moreMenuOpen && (
              <div
                className="absolute left-0 mt-2 w-64 bg-white border border-stone-200 rounded-xl shadow-lg py-1.5 z-40 animate-menu-pop-left"
                onMouseLeave={() => setMoreMenuOpen(false)}
              >
                {secondaryNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveView(item.id);
                        setMoreMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 hover:bg-stone-50 transition-colors ${
                        activeView === item.id ? 'bg-[#ECF2EE]/60' : ''
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#144535] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-stone-900">{item.label}</p>
                        <p className="text-[11px] text-stone-500 mt-0.5">{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls */}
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
            aria-label="Notifikasi"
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
            title="Pengaturan, Cadangan & Update"
            aria-label="Pengaturan"
          >
            <Settings className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          </button>

          <button
            onClick={handleSaveDocLocal}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-50 pressable whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5 shrink-0" />
            <span>{isSaving ? '...' : 'Simpan'}</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className={`lg:hidden p-1.5 rounded-lg shrink-0 ${
              isSecondaryActive ? 'text-[#144535] bg-[#ECF2EE]' : 'text-stone-700 hover:bg-stone-200/60'
            }`}
            aria-label="Menu lainnya"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Secondary Tools Drawer (Instansi, Agenda, Kirim Massal) */}
      {mobileMenuOpen && (
        <div className="no-print lg:hidden bg-[#FAF9F6] border-b border-stone-200 px-3 py-3 space-y-1.5 animate-menu-pop">
          {secondaryNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveView(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-3 border transition-colors ${
                  activeView === item.id
                    ? 'bg-[#144535] border-[#144535] text-white'
                    : 'bg-white border-stone-200 text-stone-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <div>
                  <p className="text-xs font-semibold">{item.label}</p>
                  <p
                    className={`text-[11px] ${
                      activeView === item.id ? 'text-white/75' : 'text-stone-500'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content Viewport (with bottom padding on mobile for Bottom Nav Bar) */}
      <main className="flex-1 pb-20 lg:pb-0">
        <div key={activeView} className="animate-page-enter">
        {activeView === 'studio' && (
          <LetterEditorStudio
            docData={docData}
            org={org}
            isSaving={isSaving}
            prefs={prefs}
            onChange={handleDocChange}
            onGenerateAutoNumber={handleGenerateAutoNumber}
            onOpenSignature={() => {
              setSigTarget('doc');
              setSigModalOpen(true);
            }}
            onOpenOrg={() => setActiveView('organization')}
            onSaveAsTemplate={handleSaveAsCustomTemplate}
            onLogToAgenda={handleLogActiveDocToAgenda}
            onNotify={(t, m, type) => {
              notify(t, m, type, docData.id);
            }}
          />
        )}

        {activeView === 'templates' && (
          <TemplatesGallery
            currentLang={docData.language}
            customTemplates={customTemplates}
            favoriteIds={favTemplates}
            onToggleFavorite={handleToggleFavTemplate}
            onSelectTemplate={handleSelectTemplate}
            onSelectCustomTemplate={handleSelectCustomTemplate}
            onDeleteCustomTemplate={handleDeleteCustomTemplate}
            onOpenCards={handleOpenCards}
          />
        )}

        {activeView === 'cards' && (
          <CardsStudio
            docData={docData}
            org={org}
            prefs={prefs}
            favoriteIds={favCards}
            onToggleFavorite={handleToggleFavCard}
            onChange={handleDocChange}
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
            onLogBatch={handleLogBulkBatch}
            onNotify={(t, m, type) => {
              notify(t, m, type, docData.id);
            }}
          />
        )}

        {activeView === 'agenda' && (
          <AgendaPanel
            entries={mailEntries}
            activeDoc={docData}
            isSignedIn={false}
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
            isSignedIn={false}
            headerFont={prefs.headerFont}
            onChangeHeaderFont={(font) => updatePrefs({ headerFont: font })}
            onChange={(patch) => setOrg((prev) => ({ ...prev, ...patch }))}
            onSaveCloud={handleSaveOrgLocal}
            onOpenSignature={() => {
              setSigTarget('org');
              setSigModalOpen(true);
            }}
          />
        )}

        {activeView === 'archive' && (
          <ArchivePanel
            docs={savedDocs}
            batches={bulkBatches}
            onOpenDoc={handleOpenSavedDoc}
            onDuplicateDoc={handleDuplicateSavedDoc}
            onDeleteDoc={handleDeleteSavedDoc}
            onCreateNew={() => setActiveView('templates')}
          />
        )}
        </div>
      </main>

      {/* Mobile / APK Thumb-Friendly Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi utama"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF9F6]/98 backdrop-blur-sm border-t border-stone-200 grid grid-cols-4 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(26,24,22,0.05)]"
      >
        {coreNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                item.onClick();
                setMobileMenuOpen(false);
              }}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10.5px] font-medium pressable ${
                active ? 'text-[#144535] bg-[#ECF2EE]/55' : 'text-stone-500'
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-0 left-1/2 -translate-x-1/2 h-[2.5px] rounded-b-full bg-[#144535] transition-all duration-200 ${
                  active ? 'w-9 opacity-100' : 'w-0 opacity-0'
                }`}
              />
              <Icon className={`w-5 h-5 transition-transform duration-150 ${active ? 'stroke-[2.25] -translate-y-[0.5px]' : 'stroke-[1.75]'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Drawers */}
      <SignaturePadModal
        open={sigModalOpen}
        defaultName={sigTarget === 'org' ? org.signerName : docData.signerName}
        currentSignature={sigTarget === 'org' ? org.signatureDataUrl : docData.signatureDataUrl}
        onClose={() => setSigModalOpen(false)}
        onSave={(dataUrl) => {
          if (sigTarget === 'org') {
            const nextOrg = { ...org, signatureDataUrl: dataUrl };
            setOrg(nextOrg);
            writeJson(STORAGE_KEYS.org, nextOrg);
            showToast('Tanda Tangan Disimpan', 'Tanda tangan default instansi diperbarui.');
          } else {
            handleDocChange({ signatureDataUrl: dataUrl });
            showToast('Tanda Tangan Diterapkan', 'Tanda tangan digital berhasil ditambahkan.');
          }
        }}
      />

      <NotificationDrawer
        open={notifOpen}
        notifications={notifications}
        onClose={() => setNotifOpen(false)}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllRead}
        onSelectNotification={(n) => {
          if (n.docId) {
            const match = savedDocs.find((d) => d.id === n.docId);
            if (match) {
              handleOpenSavedDoc(match);
              setNotifOpen(false);
            }
          }
        }}
      />

      <SettingsModal
        open={settingsOpen}
        prefs={prefs}
        activeDocTitle={docData.title}
        activeDocKind={docData.docKind}
        archiveCount={savedDocs.length > 0 ? savedDocs.length : 1}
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
          const list = savedDocs.length > 0 ? savedDocs : [docData];
          exportArchiveToHtml(list, org);
          notify(
            'Arsip HTML Diunduh',
            `${list.length} dokumen berhasil dikemas ke berkas HTML offline.`,
            'export',
            docData.id
          );
        }}
        onExportBackupJson={handleExportBackupJson}
        onImportBackupJson={handleImportBackupJson}
        onLockNow={() => setAppLocked(true)}
        onPinStatusChange={(enabled) => setPinEnabled(enabled)}
      />

      {verifyModal && (
        <VerificationModal
          docId={verifyModal.docId}
          letterNumber={verifyModal.letterNumber}
          localDoc={verifyLocalDoc}
          onClose={() => setVerifyModal(null)}
        />
      )}

      <FamilyPhotoModal open={familyPhotoOpen} onClose={() => setFamilyPhotoOpen(false)} />

      {appLocked && <PinLockGate onUnlocked={() => setAppLocked(false)} />}

      {/* Quiet Offline Banner positioned cleanly above bottom nav bar on mobile */}
      {!isOnline && (
        <div className="no-print fixed bottom-20 lg:bottom-5 left-3 sm:left-5 z-50 flex items-center gap-2 bg-amber-900 text-amber-50 text-xs font-medium px-3.5 py-2 rounded-xl shadow-lg border border-amber-700/60 animate-toast-in">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>Offline · Data tersimpan di perangkat</span>
        </div>
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div className="no-print fixed bottom-20 lg:bottom-5 right-3 sm:right-5 z-50 max-w-xs sm:max-w-sm bg-stone-900 text-white rounded-xl px-4 py-3 shadow-xl border border-stone-700/60 animate-toast-in">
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
