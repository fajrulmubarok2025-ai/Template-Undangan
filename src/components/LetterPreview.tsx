import { forwardRef } from 'react';
import type {
  NaskahDocument,
  OrganizationProfile,
  BulkRecipient,
  LetterheadFontId,
} from '../types';
import { getLangMeta, LETTER_FIELD_LABELS } from '../lib/i18n';
import { applyAutoFill } from '../lib/letterNumber';
import { getLetterheadFont } from '../lib/letterheadFonts';
import { DEFAULT_ORG_EMBLEM_URL } from '../data/templates';
import { StampSvg } from './StampSvg';
import { QrCodeBadge } from './QrCodeBadge';

interface LetterPreviewProps {
  docData: NaskahDocument;
  org: OrganizationProfile;
  overrideRecipient?: BulkRecipient;
  highlightField?: string;
  compact?: boolean;
  headerFont?: LetterheadFontId;
  onVerifyClick?: () => void;
}

export const LetterPreview = forwardRef<HTMLDivElement, LetterPreviewProps>(
  ({ docData, org, overrideRecipient, compact = false, headerFont, onVerifyClick }, ref) => {
    const langMeta = getLangMeta(docData.language);
    const isRtl = langMeta.dir === 'rtl';
    const labels = LETTER_FIELD_LABELS[docData.language];
    const accent = org.primaryColor || '#144535';
    const kopFont = getLetterheadFont(headerFont);

    const autoVars: Record<string, string> = {
      nama: overrideRecipient?.nama || docData.recipientName || '[Nama Penerima]',
      instansi: overrideRecipient?.instansi || docData.recipientOrg || '[Instansi]',
      jabatan: overrideRecipient?.jabatan || '',
      alamat: overrideRecipient?.alamat || docData.recipientAddress || '',
      tanggal_acara: overrideRecipient?.tanggalAcara || docData.dateText || '[Tanggal]',
      waktu_acara: overrideRecipient?.waktuAcara || '09:00 WIB - selesai',
      lokasi_acara: overrideRecipient?.lokasiAcara || org.address || '[Lokasi]',
      pengirim: docData.orgName || org.name,
    };

    const resolvedLogo =
      org.logoDataUrl || (org.showDefaultCrest ? DEFAULT_ORG_EMBLEM_URL : '');

    const showKop = docData.logoVisible && docData.category === 'official';
    const bodyContent = applyAutoFill(docData.body, autoVars);
    const salutationContent = applyAutoFill(docData.salutation, autoVars);
    const closingContent = applyAutoFill(docData.closing, autoVars);

    return (
      <div
        ref={ref}
        dir={langMeta.dir}
        className={`print-canvas bg-white text-[#1A1816] w-full mx-auto shadow-[0_2px_24px_rgba(26,24,22,0.08)] border border-stone-200/80 ${
          compact ? 'p-8 text-[13px]' : 'px-10 py-12 sm:px-14 sm:py-14 text-[14.5px]'
        } ${isRtl ? 'font-arabic' : 'font-serif'}`}
        style={{
          minHeight: compact ? '520px' : '980px',
          maxWidth: '794px',
          lineHeight: isRtl ? 1.9 : 1.72,
        }}
      >
        {/* Kop Surat / Organization Letterhead */}
        {showKop && (
          <div className="mb-8">
            {org.headerStyle === 'minimal' ? (
              <div
                className="flex items-center justify-between pb-4 border-b"
                style={{ borderColor: accent }}
              >
                <div className="flex items-center gap-4">
                  {resolvedLogo && (
                    <img
                      src={resolvedLogo}
                      alt={org.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 object-contain"
                    />
                  )}
                  <div>
                    <p
                      className={`${kopFont.className} text-base font-bold tracking-tight leading-snug`}
                      style={{ color: accent }}
                    >
                      {docData.orgName || org.name}
                    </p>
                    {org.tagline && (
                      <p className={`${kopFont.className} italic text-[11.5px] text-stone-500 mt-0.5`}>
                        {org.tagline}
                      </p>
                    )}
                  </div>
                </div>
                <div className="font-sans text-[10.5px] text-stone-500 text-right leading-relaxed max-w-[230px]">
                  <p>{docData.orgAddress || org.address}</p>
                  <p>{org.phone} · {org.email}</p>
                </div>
              </div>
            ) : org.headerStyle === 'modern' ? (
              <div className="pb-5">
                <div
                  className="flex items-center gap-5 pb-4"
                  style={{ borderBottom: `3px solid ${accent}` }}
                >
                  {resolvedLogo && (
                    <img
                      src={resolvedLogo}
                      alt={org.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 object-contain shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    {org.parentName && (
                      <p className={`${kopFont.className} text-[11.5px] font-medium text-stone-500 tracking-wide`}>
                        {org.parentName}
                      </p>
                    )}
                    <h1
                      className={`${kopFont.className} text-xl sm:text-2xl font-bold tracking-tight leading-tight mt-0.5`}
                      style={{ color: accent }}
                    >
                      {docData.orgName || org.name}
                    </h1>
                    <p className="font-sans text-[11px] text-stone-600 mt-1">
                      {docData.orgAddress || org.address} · {docData.orgContact || `${org.phone} · ${org.email}`}
                    </p>
                  </div>
                </div>
              </div>
            ) : org.headerStyle === 'centered' ? (
              <div
                className="text-center pb-5 border-b-2"
                style={{ borderColor: accent }}
              >
                {resolvedLogo && (
                  <img
                    src={resolvedLogo}
                    alt={org.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-contain mx-auto mb-2.5"
                  />
                )}
                {org.parentName && (
                  <p className={`${kopFont.className} text-xs tracking-wider text-stone-600`}>
                    {org.parentName}
                  </p>
                )}
                <h1
                  className={`${kopFont.className} text-2xl sm:text-[26px] font-bold tracking-tight leading-snug mt-0.5`}
                  style={{ color: accent }}
                >
                  {docData.orgName || org.name}
                </h1>
                {org.tagline && (
                  <p className={`${kopFont.className} italic text-xs text-stone-600 mt-0.5`}>
                    {org.tagline}
                  </p>
                )}
                <p className="font-sans text-[11px] text-stone-500 mt-1">
                  {docData.orgAddress || org.address} · {docData.orgContact || `${org.phone} · ${org.email}`}
                </p>
              </div>
            ) : (
              /* Classic Indonesian formal double-rule letterhead */
              <div>
                <div className="flex items-center gap-5 pb-3.5">
                  {resolvedLogo && (
                    <img
                      src={resolvedLogo}
                      alt={org.name}
                      referrerPolicy="no-referrer"
                      className="w-[74px] h-[74px] object-contain shrink-0"
                    />
                  )}
                  <div className="flex-1 text-center">
                    {org.parentName && (
                      <p className={`${kopFont.className} text-sm font-medium tracking-wide text-stone-700 uppercase`}>
                        {org.parentName}
                      </p>
                    )}
                    <h1
                      className={`${kopFont.className} text-[23px] sm:text-[25px] font-bold tracking-tight leading-tight uppercase`}
                      style={{ color: accent }}
                    >
                      {docData.orgName || org.name}
                    </h1>
                    {org.tagline && (
                      <p className={`${kopFont.className} italic text-xs text-stone-600 mt-0.5`}>
                        {org.tagline}
                      </p>
                    )}
                    <p className="font-sans text-[10.5px] text-stone-600 mt-1">
                      {docData.orgAddress || org.address}
                      <br />
                      {docData.orgContact || `Telp. ${org.phone} · Email: ${org.email} · ${org.website}`}
                    </p>
                  </div>
                  {resolvedLogo && <div className="w-[74px] shrink-0 hidden sm:block" />}
                </div>
                <div className="border-t-[3px] border-b border-stone-900 h-[5px]" style={{ borderTopColor: accent }} />
              </div>
            )}
          </div>
        )}

        {/* Informal Letter Subtle Accent Header */}
        {docData.category === 'unofficial' && (
          <div className="mb-8 pb-4 border-b border-stone-200 flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              {docData.title}
            </h2>
            <span className="font-sans text-xs text-stone-500 whitespace-nowrap shrink-0">
              {docData.city ? `${docData.city}, ` : ''}
              {docData.dateText}
            </span>
          </div>
        )}

        {/* Formal Metadata & Date Row */}
        {docData.category === 'official' && (
          <div className="mb-7 space-y-4">
            <div className={`flex ${isRtl ? 'justify-start' : 'justify-end'} text-sm`}>
              <span>
                {docData.city ? `${docData.city}, ` : ''}
                {docData.dateText}
              </span>
            </div>
            {(docData.letterNumber || docData.attachment || docData.subject) && (
              <table className="w-full max-w-[520px] text-sm border-collapse">
                <tbody>
                  {docData.letterNumber && (
                    <tr>
                      <td className="w-28 py-0.5 align-top text-stone-700">{labels.number}</td>
                      <td className="w-4 py-0.5 align-top">:</td>
                      <td className="py-0.5 font-mono text-[13px] tabular-nums text-stone-900">
                        {docData.letterNumber}
                      </td>
                    </tr>
                  )}
                  {docData.attachment && (
                    <tr>
                      <td className="py-0.5 align-top text-stone-700">{labels.attachment}</td>
                      <td className="py-0.5 align-top">:</td>
                      <td className="py-0.5 text-stone-900">{docData.attachment}</td>
                    </tr>
                  )}
                  {docData.subject && (
                    <tr>
                      <td className="py-0.5 align-top text-stone-700">{labels.subject}</td>
                      <td className="py-0.5 align-top">:</td>
                      <td className="py-0.5 font-semibold text-stone-900">{docData.subject}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Recipient Block */}
        <div className="mb-6 text-sm leading-relaxed">
          <p className="text-stone-700">{labels.to}</p>
          <p className="font-semibold text-stone-900">{autoVars.nama}</p>
          {autoVars.instansi && <p>{autoVars.instansi}</p>}
          {autoVars.alamat ? <p className="max-w-sm">{autoVars.alamat}</p> : <p>{labels.at}</p>}
        </div>

        {/* Salutation */}
        {salutationContent && (
          <p className="mb-4 text-[15px]">{salutationContent}</p>
        )}

        {/* Body Content */}
        <div className="space-y-3 text-[15px] whitespace-pre-wrap text-justify">
          {bodyContent}
        </div>

        {/* Closing */}
        {closingContent && (
          <div className="mt-7 text-[15px] whitespace-pre-wrap leading-relaxed">
            {closingContent}
          </div>
        )}

        {/* Signature & Official Stamp Block */}
        <div className={`mt-12 flex items-end justify-between gap-6 ${isRtl ? 'flex-row-reverse' : ''}`}>
          {/* QR Code Verification Footer (Official letters only) */}
          <div className="pb-1">
            {docData.category === 'official' && docData.qrVisible !== false && !compact && (
              <QrCodeBadge
                docId={docData.id}
                letterNumber={docData.letterNumber}
                size={60}
                onClick={onVerifyClick}
              />
            )}
          </div>

          <div className="w-64 text-center relative shrink-0">
            {docData.signerTitle && (
              <p className="text-sm text-stone-800 mb-2">{docData.signerTitle}</p>
            )}

            <div className="relative h-28 flex items-center justify-center my-1">
              {/* Official Stamp Overlay */}
              {docData.stampVisible && (
                <div
                  className={`absolute ${
                    isRtl ? '-right-7' : '-left-9'
                  } top-1/2 -translate-y-1/2 -rotate-6 z-0`}
                >
                  <StampSvg
                    shape={docData.stampShape || org.stampShape}
                    color={docData.stampColor || org.stampColor}
                    topText={docData.stampTextTop || org.stampTextTop}
                    bottomText={docData.stampTextBottom || org.stampTextBottom}
                    centerText={docData.stampCenterText || org.stampCenterText}
                    customDataUrl={docData.stampDataUrl || org.stampDataUrl}
                    size={104}
                  />
                </div>
              )}

              {/* Digital Signature */}
              {docData.signatureDataUrl ? (
                <img
                  src={docData.signatureDataUrl}
                  alt="Tanda Tangan"
                  referrerPolicy="no-referrer"
                  className="relative z-10 max-h-24 max-w-[200px] object-contain mix-blend-multiply"
                />
              ) : (
                <span className="text-[11px] font-sans text-stone-300 select-none">
                  (Area Tanda Tangan)
                </span>
              )}
            </div>

            <p className="font-bold underline underline-offset-4 text-[15px] text-stone-900 relative z-10">
              {docData.signerName || 'Nama Penandatangan'}
            </p>
            {docData.signerNip && (
              <p className="font-sans text-[11.5px] text-stone-600 mt-1 tabular-nums">
                {labels.refPrefix}: {docData.signerNip}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }
);

LetterPreview.displayName = 'LetterPreview';
