import type { StampShape } from '../types';

/**
 * Resize and compress any user-uploaded logo/signature/stamp image
 * so it stays crisp while safely fitting under Firestore document size limits.
 */
export async function compressImageFile(
  file: File,
  maxDim = 360,
  preserveTransparency = true
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia.'));
          return;
        }
        if (!preserveTransparency) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        const mime = preserveTransparency ? 'image/png' : 'image/jpeg';
        let dataUrl = canvas.toDataURL(mime, 0.85);
        // Ensure strictly under Firestore field limit (~120KB)
        if (dataUrl.length > 115000) {
          dataUrl = canvas.toDataURL('image/webp', 0.72);
        }
        if (dataUrl.length > 115000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Render a typed calligraphy signature to a compact transparent PNG data URL.
 */
export function renderTypedSignature(name: string, color = '#1A1816'): string {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 600 58px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(name || 'Tanda Tangan', canvas.width / 2, 78);

  // Subtle natural flourish line
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(96, 118);
  ctx.quadraticCurveTo(240, 108, 384, 122);
  ctx.stroke();

  return canvas.toDataURL('image/png');
}

/**
 * Build a clean SVG official stamp markup string for live preview and rasterization.
 */
export function buildStampSvgMarkup(params: {
  shape: StampShape;
  color: string;
  topText: string;
  bottomText: string;
  centerText: string;
}): string {
  const esc = (s: string) =>
    (s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const color = params.color || '#1E3A8A';
  const top = esc((params.topText || 'INSTANSI RESMI').toUpperCase().slice(0, 34));
  const bottom = esc((params.bottomText || 'INDONESIA').toUpperCase().slice(0, 28));
  const center = esc((params.centerText || 'SAH').toUpperCase().slice(0, 18));

  if (params.shape === 'rect') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 96" width="220" height="96">
      <rect x="4" y="4" width="212" height="88" rx="4" fill="none" stroke="${color}" stroke-width="3.5"/>
      <rect x="10" y="10" width="200" height="76" rx="2" fill="none" stroke="${color}" stroke-width="1.2"/>
      <line x1="16" y1="34" x2="204" y2="34" stroke="${color}" stroke-width="1"/>
      <line x1="16" y1="62" x2="204" y2="62" stroke="${color}" stroke-width="1"/>
      <text x="110" y="26" text-anchor="middle" fill="${color}" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="1.4">${top}</text>
      <text x="110" y="53" text-anchor="middle" fill="${color}" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="700" letter-spacing="2.2">${center}</text>
      <text x="110" y="78" text-anchor="middle" fill="${color}" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="600" letter-spacing="1.2">${bottom}</text>
    </svg>`;
  }

  if (params.shape === 'oval') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 130" width="220" height="130">
      <ellipse cx="110" cy="65" rx="104" ry="59" fill="none" stroke="${color}" stroke-width="3.5"/>
      <ellipse cx="110" cy="65" rx="97" ry="52" fill="none" stroke="${color}" stroke-width="1.2"/>
      <ellipse cx="110" cy="65" rx="68" ry="26" fill="none" stroke="${color}" stroke-width="1.2"/>
      <text x="110" y="34" text-anchor="middle" fill="${color}" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" letter-spacing="1.2">${top}</text>
      <text x="110" y="70" text-anchor="middle" fill="${color}" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" letter-spacing="2">${center}</text>
      <text x="110" y="103" text-anchor="middle" fill="${color}" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="600" letter-spacing="1">${bottom}</text>
    </svg>`;
  }

  // Default circular official Indonesian institutional stamp
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="180" height="180">
    <defs>
      <path id="topArc" d="M 28,90 A 62,62 0 1,1 152,90" fill="none" />
      <path id="bottomArc" d="M 22,90 A 68,68 0 0,0 158,90" fill="none" />
    </defs>
    <circle cx="90" cy="90" r="84" fill="none" stroke="${color}" stroke-width="3.5"/>
    <circle cx="90" cy="90" r="78" fill="none" stroke="${color}" stroke-width="1.2"/>
    <circle cx="90" cy="90" r="50" fill="none" stroke="${color}" stroke-width="1.4"/>
    <line x1="43" y1="74" x2="137" y2="74" stroke="${color}" stroke-width="1"/>
    <line x1="43" y1="106" x2="137" y2="106" stroke="${color}" stroke-width="1"/>
    <text fill="${color}" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.6">
      <textPath href="#topArc" startOffset="50%" text-anchor="middle">${top}</textPath>
    </text>
    <text fill="${color}" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="600" letter-spacing="1.5">
      <textPath href="#bottomArc" startOffset="50%" text-anchor="middle">${bottom}</textPath>
    </text>
    <text x="90" y="95" text-anchor="middle" fill="${color}" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" letter-spacing="1.6">${center}</text>
  </svg>`;
}

export async function svgToPngBytes(svgMarkup: string, width = 320, height = 320): Promise<Uint8Array> {
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.globalAlpha = 0.85;
      ctx.drawImage(img, 0, 0, width, height);
    }
    const pngDataUrl = canvas.toDataURL('image/png');
    return dataUrlToUint8Array(pngDataUrl);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function dataUrlToUint8Array(dataUrl: string): Uint8Array<ArrayBuffer> {
  const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
  const binary = atob(base64);
  const len = binary.length;
  const buffer = new ArrayBuffer(len);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
