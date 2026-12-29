import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function buildVerificationUrl(docId: string, letterNumber?: string): string {
  if (typeof window === 'undefined') {
    return `https://naskah.app/?verify=${encodeURIComponent(docId)}`;
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  const params = new URLSearchParams();
  params.set('verify', docId);
  if (letterNumber) params.set('no', letterNumber);
  return `${base}?${params.toString()}`;
}

export async function generateQrDataUrl(url: string, size = 160): Promise<string> {
  return QRCode.toDataURL(url, {
    width: size,
    margin: 1,
    color: {
      dark: '#144535',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M',
  });
}

interface QrCodeBadgeProps {
  docId: string;
  letterNumber?: string;
  size?: number;
  label?: string;
  onClick?: () => void;
}

export function QrCodeBadge({
  docId,
  letterNumber,
  size = 64,
  label = 'Pindai verifikasi',
  onClick,
}: QrCodeBadgeProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    const url = buildVerificationUrl(docId, letterNumber);
    generateQrDataUrl(url, size * 2)
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [docId, letterNumber, size]);

  if (!dataUrl) return null;

  const content = (
    <div className="inline-flex items-center gap-2.5 text-left">
      <img
        src={dataUrl}
        alt="QR Verifikasi Surat"
        style={{ width: size, height: size }}
        className="shrink-0 border border-stone-200 bg-white p-0.5"
      />
      <div className="font-sans leading-tight max-w-[140px]">
        <p className="text-[9.5px] font-semibold uppercase tracking-wider text-[#144535]">
          Dokumen Terverifikasi
        </p>
        <p className="text-[9px] text-stone-500 mt-0.5">{label}</p>
        {letterNumber && (
          <p className="text-[8.5px] font-mono text-stone-400 truncate mt-0.5">
            {letterNumber}
          </p>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="rounded-md hover:bg-stone-50 transition-colors p-1 -m-1 focus:outline-none focus:ring-1 focus:ring-[#144535]"
        title="Buka detail verifikasi dokumen"
      >
        {content}
      </button>
    );
  }

  return content;
}
