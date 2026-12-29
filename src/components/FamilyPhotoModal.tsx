import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ImagePlus, Pencil, Trash2, X } from 'lucide-react';
import { compressImageFile } from '../lib/imageUtils';

export const FAMILY_PHOTO_URL = '/assets/keluarga_fajrul_opt.jpg';
const GALLERY_STORAGE_KEY = 'naskah_family_gallery';
const LEGACY_CAPTION_KEY = 'naskah_family_caption';

interface FamilyGalleryItem {
  id: string;
  src: string;
  title: string;
  message: string;
  isDefault?: boolean;
}

const DEFAULT_ITEM: FamilyGalleryItem = {
  id: 'default_family',
  src: FAMILY_PHOTO_URL,
  title: 'Keluarga Fajrul',
  message: 'Semoga selalu diberi kesehatan, keberkahan, dan kebahagiaan bersama.',
  isDefault: true,
};

function loadGallery(): FamilyGalleryItem[] {
  try {
    const raw = localStorage.getItem(GALLERY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FamilyGalleryItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) =>
          item.id === 'default_family' ? { ...item, src: FAMILY_PHOTO_URL, isDefault: true } : item
        );
      }
    }
    // Migrate legacy single-caption format if present
    const legacy = localStorage.getItem(LEGACY_CAPTION_KEY);
    if (legacy) {
      const cap = JSON.parse(legacy) as { title?: string; message?: string };
      return [
        {
          ...DEFAULT_ITEM,
          title: cap.title?.trim() || DEFAULT_ITEM.title,
          message: cap.message?.trim() || DEFAULT_ITEM.message,
        },
      ];
    }
  } catch {
    // ignore storage errors
  }
  return [DEFAULT_ITEM];
}

function saveGallery(items: FamilyGalleryItem[]): void {
  try {
    localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

interface FamilyPhotoModalProps {
  open: boolean;
  onClose: () => void;
}

export function FamilyPhotoModal({ open, onClose }: FamilyPhotoModalProps) {
  const [items, setItems] = useState<FamilyGalleryItem[]>(() => loadGallery());
  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftMessage, setDraftMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const safeIndex = Math.min(index, Math.max(0, items.length - 1));
  const current = items[safeIndex] || DEFAULT_ITEM;

  useEffect(() => {
    if (!open) return;
    setEditing(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && items.length > 1) {
        setIndex((i) => (i + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && items.length > 1) {
        setIndex((i) => (i - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, items.length]);

  if (!open) return null;

  const updateItems = (next: FamilyGalleryItem[]) => {
    setItems(next);
    saveGallery(next);
  };

  const handleSaveCaption = (e: React.FormEvent) => {
    e.preventDefault();
    const next = items.map((it) =>
      it.id === current.id
        ? {
            ...it,
            title: draftTitle.trim() || DEFAULT_ITEM.title,
            message: draftMessage.trim() || '',
          }
        : it
    );
    updateItems(next);
    setEditing(false);
  };

  const handleAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 720, false);
      const newItem: FamilyGalleryItem = {
        id: `fam_${Date.now()}`,
        src: dataUrl,
        title: file.name.replace(/\.[^.]+$/, '').slice(0, 48) || 'Kenangan Keluarga',
        message: 'Momen berharga keluarga.',
      };
      const next = [...items, newItem];
      updateItems(next);
      setIndex(next.length - 1);
      setDraftTitle(newItem.title);
      setDraftMessage(newItem.message);
      setEditing(true);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteCurrent = () => {
    if (current.isDefault || items.length <= 1) return;
    const next = items.filter((it) => it.id !== current.id);
    updateItems(next);
    setIndex(Math.max(0, safeIndex - 1));
    setEditing(false);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 backdrop-blur-sm p-4 sm:p-6 animate-[fadeIn_180ms_ease-out]"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-[#FAF9F6] border border-[#D4AF37]/50 rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.45)] overflow-hidden animate-[zoomIn_220ms_cubic-bezier(0.22,1,0.36,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-stone-950/60 text-white hover:bg-stone-950/85 flex items-center justify-center transition-colors"
          aria-label="Tutup foto"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Framed Photo Carousel */}
        <div className="p-3 pb-0 sm:p-4 sm:pb-0">
          <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-900 aspect-square">
            <img
              src={current.src}
              alt={current.title}
              className="w-full h-full object-cover object-top"
            />
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setIndex((i) => (i - 1 + items.length) % items.length);
                  }}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-stone-950/55 text-white hover:bg-stone-950/80 flex items-center justify-center transition-colors"
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setIndex((i) => (i + 1) % items.length);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-stone-950/55 text-white hover:bg-stone-950/80 flex items-center justify-center transition-colors"
                  aria-label="Foto berikutnya"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-stone-950/45 px-2.5 py-1 rounded-full">
                  {items.map((it, i) => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setIndex(i);
                      }}
                      className={`h-1.5 rounded-full transition-all ${
                        i === safeIndex ? 'w-4 bg-[#E5CFA0]' : 'w-1.5 bg-white/60'
                      }`}
                      aria-label={`Lihat foto ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Caption & Controls */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 text-center">
          {!editing ? (
            <div className="space-y-1.5">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#144535] leading-tight">
                {current.title}
              </h2>
              <div className="flex items-center justify-center gap-2 py-0.5">
                <span className="h-[1px] w-8 bg-[#D4AF37]/60" />
                <span className="w-1.5 h-1.5 rotate-45 bg-[#D4AF37]" />
                <span className="h-[1px] w-8 bg-[#D4AF37]/60" />
              </div>
              {current.message && (
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-sm mx-auto">
                  {current.message}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setDraftTitle(current.title);
                    setDraftMessage(current.message);
                    setEditing(true);
                  }}
                  className="inline-flex items-center gap-1 font-medium text-stone-500 hover:text-[#144535] transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                  Ubah tulisan
                </button>
                <span className="text-stone-300">·</span>
                <button
                  type="button"
                  disabled={uploading || items.length >= 10}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1 font-medium text-[#144535] hover:underline disabled:opacity-50"
                >
                  <ImagePlus className="w-3 h-3" />
                  {uploading ? 'Memuat...' : 'Tambah foto'}
                </button>
                {!current.isDefault && (
                  <>
                    <span className="text-stone-300">·</span>
                    <button
                      type="button"
                      onClick={handleDeleteCurrent}
                      className="inline-flex items-center gap-1 font-medium text-red-600 hover:underline"
                    >
                      <Trash2 className="w-3 h-3" />
                      Hapus
                    </button>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleAddPhoto}
                className="hidden"
              />
            </div>
          ) : (
            <form onSubmit={handleSaveCaption} className="space-y-2.5 text-left">
              <div>
                <label className="block text-[11px] font-medium text-stone-600 mb-1">
                  Judul
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  maxLength={80}
                  className="w-full px-3 py-1.5 text-sm font-medium bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-600 mb-1">
                  Tulisan / Doa
                </label>
                <textarea
                  rows={2}
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  maxLength={220}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535] resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226]"
                >
                  <Check className="w-3.5 h-3.5" />
                  Simpan
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
