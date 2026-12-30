import { forwardRef } from 'react';
import type { NaskahDocument, OrganizationProfile } from '../types';
import { getCardTheme } from '../data/cardThemes';
import { getLangMeta } from '../lib/i18n';
import { DEFAULT_ORG_EMBLEM_URL } from '../data/templates';

interface GreetingCardPreviewProps {
  docData: NaskahDocument;
  org: OrganizationProfile;
  compact?: boolean;
  side?: 'front' | 'back';
}

function isLightHexColor(hex: string): boolean {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

export const GreetingCardPreview = forwardRef<HTMLDivElement, GreetingCardPreviewProps>(
  ({ docData, org, compact = false, side = 'front' }, ref) => {
    const theme = getCardTheme(docData.cardThemeId);
    const langMeta = getLangMeta(docData.language);
    const isRtl = langMeta.dir === 'rtl';
    const accent = docData.cardAccentColor || theme.accentColor;
    const hasLightPaper = isLightHexColor(theme.bgColor);
    const logoSrc = org.logoDataUrl || (org.showDefaultCrest ? DEFAULT_ORG_EMBLEM_URL : '');

    if (side === 'back') {
      const backBg = hasLightPaper ? '#FBF9F4' : '#F6F3EC';
      const backText = '#23201C';
      const backMuted = '#6C6459';
      return (
        <div
          ref={ref}
          dir={langMeta.dir}
          className={`relative w-full aspect-[4/3] overflow-hidden select-none shadow-[0_6px_32px_rgba(26,24,22,0.14)] ${
            compact ? 'rounded-lg' : 'rounded-sm'
          }`}
          style={{
            backgroundColor: backBg,
            color: backText,
            maxWidth: compact ? '100%' : '760px',
          }}
        >
          {/* Matching stationery double hairline border */}
          <div
            className="absolute inset-4 pointer-events-none"
            style={{ border: `1px solid ${accent}`, opacity: 0.7 }}
          />
          <div
            className="absolute inset-6 pointer-events-none"
            style={{ border: `1px solid ${accent}`, opacity: 0.3 }}
          />
          {['top-3.5 left-3.5', 'top-3.5 right-3.5', 'bottom-3.5 left-3.5', 'bottom-3.5 right-3.5'].map(
            (pos) => (
              <span
                key={pos}
                className={`absolute ${pos} w-1.5 h-1.5 rotate-45 pointer-events-none`}
                style={{ backgroundColor: accent }}
              />
            )
          )}

          <div className="relative z-10 h-full w-full flex flex-col items-center justify-between text-center px-12 sm:px-20 py-10 sm:py-12">
            {/* Top emblem / monogram */}
            <div className="flex flex-col items-center gap-2">
              {docData.logoVisible && logoSrc ? (
                <img
                  src={logoSrc}
                  alt={org.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 object-contain opacity-90"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-full border flex items-center justify-center font-serif text-lg font-semibold"
                  style={{ borderColor: accent, color: theme.bgColor }}
                >
                  {(docData.orgName || org.name || 'N').charAt(0).toUpperCase()}
                </div>
              )}
              <p
                className="text-[10.5px] tracking-[0.2em] uppercase font-sans font-medium"
                style={{ color: backMuted }}
              >
                {docData.orgName || org.name}
              </p>
            </div>

            {/* Middle event details & postscript */}
            <div className="max-w-md space-y-4">
              {docData.cardEventDetails ? (
                <div className="space-y-1.5">
                  <p
                    className="text-[10px] font-sans uppercase tracking-[0.18em] font-semibold"
                    style={{ color: hasLightPaper ? '#144535' : accent }}
                  >
                    Detail Acara
                  </p>
                  <p
                    className={`${
                      isRtl ? 'font-arabic text-base' : 'font-serif text-base sm:text-lg'
                    } leading-relaxed whitespace-pre-wrap text-stone-800`}
                  >
                    {docData.cardEventDetails}
                  </p>
                </div>
              ) : (
                <p className="font-serif italic text-lg text-stone-600">
                  “{docData.cardHeading || theme.title[docData.language]}”
                </p>
              )}

              <div className="flex items-center justify-center gap-3">
                <span className="h-[1px] w-10" style={{ backgroundColor: accent, opacity: 0.6 }} />
                <span className="w-1.5 h-1.5 rotate-45" style={{ backgroundColor: accent }} />
                <span className="h-[1px] w-10" style={{ backgroundColor: accent, opacity: 0.6 }} />
              </div>

              {docData.cardPostscript ? (
                <p
                  className={`${
                    isRtl ? 'font-arabic text-base' : 'font-sans text-xs sm:text-[13px]'
                  } leading-relaxed text-stone-600 whitespace-pre-wrap`}
                >
                  {docData.cardPostscript}
                </p>
              ) : (
                <p className="font-sans text-[11.5px] text-stone-500 leading-relaxed">
                  Kartu ini dikirimkan dengan penuh rasa hormat dan doa terbaik.
                  Tambahkan detail acara atau catatan P.S. pada panel kanan.
                </p>
              )}
            </div>

            {/* Bottom metadata */}
            <div className="space-y-0.5 text-center">
              <p className="font-serif italic text-xs text-stone-700">
                {docData.cardFooter || org.name}
              </p>
              <p className="font-mono text-[10px] text-stone-400">
                {docData.city ? `${docData.city} · ` : ''}
                {docData.dateText}
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        dir={langMeta.dir}
        className={`relative w-full aspect-[4/3] overflow-hidden select-none shadow-[0_6px_32px_rgba(26,24,22,0.14)] ${
          compact ? 'rounded-lg' : 'rounded-sm'
        }`}
        style={{
          backgroundColor: theme.bgColor,
          color: theme.textColor,
          maxWidth: compact ? '100%' : '760px',
        }}
      >
        {/* Background generated fine-art stationery image */}
        {theme.imageUrl && (
          <img
            src={theme.imageUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
              theme.imageCropClass || 'scale-[1.24]'
            }`}
          />
        )}

        {/* Measured readability wash for photo stationery backgrounds */}
        {theme.imageUrl && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: hasLightPaper
                ? 'radial-gradient(circle at center, rgba(250,248,243,0.72) 0%, rgba(250,248,243,0.22) 70%, rgba(250,248,243,0) 100%)'
                : 'radial-gradient(circle at center, rgba(10,18,16,0.36) 0%, rgba(10,18,16,0.10) 72%, rgba(10,18,16,0) 100%)',
            }}
          />
        )}

        {/* Bespoke vector double/ornate borders & soft vignette for pure CSS themes */}
        {!theme.imageUrl && (
          <>
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: hasLightPaper
                  ? 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 65%), radial-gradient(circle at 80% 85%, rgba(0,0,0,0.04) 0%, rgba(0,0,0,0) 60%)'
                  : 'radial-gradient(circle at 28% 22%, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 58%), radial-gradient(circle at 82% 85%, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 62%)',
              }}
            />
            <div
              className="absolute inset-4 pointer-events-none"
              style={{ border: `1px solid ${accent}`, opacity: 0.65 }}
            />
            <div
              className="absolute inset-6 pointer-events-none"
              style={{
                border:
                  theme.borderStyle === 'double'
                    ? `1px solid ${accent}`
                    : `1px dashed ${accent}`,
                opacity: 0.4,
              }}
            />
            {/* Minimalist geometric corner diamonds */}
            {['top-3.5 left-3.5', 'top-3.5 right-3.5', 'bottom-3.5 left-3.5', 'bottom-3.5 right-3.5'].map(
              (pos) => (
                <span
                  key={pos}
                  className={`absolute ${pos} w-2 h-2 rotate-45 pointer-events-none`}
                  style={{ backgroundColor: accent }}
                />
              )
            )}
          </>
        )}

        {/* Centered Editorial Typography Content */}
        <div
          className={`relative z-10 h-full w-full flex flex-col items-center justify-center text-center ${
            compact ? 'px-8 py-6' : 'px-16 sm:px-24 py-12'
          }`}
        >
          {docData.logoVisible && logoSrc && !compact && (
            <img
              src={logoSrc}
              alt={org.name}
              referrerPolicy="no-referrer"
              className={`w-11 h-11 object-contain mb-4 ${
                hasLightPaper ? 'opacity-90' : 'bg-white/95 p-1 rounded-full'
              }`}
            />
          )}

          {docData.cardSubheading && (
            <p
              className={`${compact ? 'text-[10px]' : 'text-xs sm:text-[13px]'} tracking-[0.18em] ${
                isRtl ? 'font-arabic text-base tracking-normal' : 'font-sans uppercase font-medium'
              } mb-3`}
              style={{ color: theme.subTextColor }}
            >
              {docData.cardSubheading}
            </p>
          )}

          <h2
            className={`${
              compact
                ? 'text-xl leading-snug'
                : 'text-3xl sm:text-[42px] leading-[1.16]'
            } ${
              isRtl
                ? 'font-arabic font-bold'
                : docData.cardFontStyle === 'sans'
                ? 'font-sans font-semibold tracking-tight'
                : 'font-serif font-semibold'
            } text-balance max-w-lg`}
            style={{ color: theme.textColor }}
          >
            {docData.cardHeading || theme.title[docData.language]}
          </h2>

          {/* Minimal hairline ornament */}
          <div className={`flex items-center gap-3 ${compact ? 'my-3' : 'my-5'}`}>
            <span className="h-[1px] w-10" style={{ backgroundColor: accent, opacity: 0.7 }} />
            <span
              className="w-1.5 h-1.5 rotate-45"
              style={{ backgroundColor: accent }}
            />
            <span className="h-[1px] w-10" style={{ backgroundColor: accent, opacity: 0.7 }} />
          </div>

          {docData.cardMessage && (
            <p
              className={`${
                compact ? 'text-[11px] line-clamp-3' : 'text-sm sm:text-[15.5px] leading-relaxed'
              } ${
                isRtl ? 'font-arabic text-lg leading-loose' : 'font-sans'
              } max-w-md opacity-95`}
              style={{ color: theme.textColor }}
            >
              {docData.cardMessage}
            </p>
          )}

          {docData.signatureDataUrl && !compact && (
            <img
              src={docData.signatureDataUrl}
              alt="Tanda tangan"
              className={`max-h-11 object-contain mt-5 ${
                hasLightPaper ? 'mix-blend-multiply opacity-85' : 'invert brightness-200 opacity-90'
              }`}
            />
          )}

          {docData.cardFooter && (
            <p
              className={`${compact ? 'text-[10px] mt-3' : 'text-xs sm:text-[13px] mt-6'} ${
                isRtl ? 'font-arabic text-sm' : 'font-serif italic tracking-wide'
              }`}
              style={{ color: theme.subTextColor }}
            >
              {docData.cardFooter}
            </p>
          )}
        </div>
      </div>
    );
  }
);

GreetingCardPreview.displayName = 'GreetingCardPreview';
