import { useEffect } from 'react';
import { X } from 'lucide-react';

export const FAMILY_PHOTO_URL = '/assets/keluarga_fajrul_opt.jpg';
const PERMANENT_TITLE = 'Keluarga Fajrul';
const PERMANENT_MESSAGE = 'Semoga selalu diberi kesehatan, keberkahan, dan kebahagiaan bersama.';

interface FamilyPhotoModalProps {
  open: boolean;
  onClose: () => void;
}

export function FamilyPhotoModal({ open, onClose }: FamilyPhotoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 backdrop-blur-sm p-4 sm:p-6 animate-[fadeIn_180ms_ease-out]"
      role="dialog"
      aria-modal="true"
      aria-label={PERMANENT_TITLE}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#FAF9F6] border border-[#D4AF37]/50 rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.45)] overflow-hidden animate-[zoomIn_220ms_cubic-bezier(0.22,1,0.36,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-stone-950/60 text-white hover:bg-stone-950/85 flex items-center justify-center transition-colors"
          aria-label="Tutup foto"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-3 pb-0 sm:p-4 sm:pb-0">
          <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-900 aspect-square">
            <img
              src={FAMILY_PHOTO_URL}
              alt={PERMANENT_TITLE}
              className="w-full h-full object-cover object-top select-none pointer-events-none"
              draggable={false}
            />
          </div>
        </div>

        <div className="px-5 py-4 sm:px-6 sm:py-5 text-center space-y-1.5">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#144535] leading-tight">
            {PERMANENT_TITLE}
          </h2>
          <div className="flex items-center justify-center gap-2 py-0.5">
            <span className="h-[1px] w-8 bg-[#D4AF37]/60" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#D4AF37]" />
            <span className="h-[1px] w-8 bg-[#D4AF37]/60" />
          </div>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-sm mx-auto">
            {PERMANENT_MESSAGE}
          </p>
        </div>
      </div>
    </div>
  );
}
