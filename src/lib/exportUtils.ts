import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
  ImageRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from 'docx';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import type {
  NaskahDocument,
  OrganizationProfile,
  BulkRecipient,
  LetterheadFontId,
} from '../types';
import { LETTER_FIELD_LABELS, getLangMeta } from './i18n';
import { applyAutoFill } from './letterNumber';
import { getLetterheadFont } from './letterheadFonts';
import { buildStampSvgMarkup, dataUrlToUint8Array, svgToPngBytes } from './imageUtils';
import { buildVerificationUrl, generateQrDataUrl } from '../components/QrCodeBadge';

export function sanitizeFilename(name: string): string {
  return (
    (name || 'dokumen')
      .toLowerCase()
      .replace(/[^a-z0-9\s-_]/gi, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 60) || 'dokumen'
  );
}

export async function renderNodeToPngDataUrl(node: HTMLElement, pixelRatio = 2): Promise<string> {
  return toPng(node, {
    pixelRatio,
    cacheBust: true,
    backgroundColor: '#ffffff',
  });
}

export async function exportNodeToPng(node: HTMLElement, filename: string): Promise<string> {
  const dataUrl = await renderNodeToPngDataUrl(node, 2.2);
  saveAs(dataUrl, `${sanitizeFilename(filename)}.png`);
  return dataUrl;
}

export async function exportNodeToPdf(
  node: HTMLElement,
  filename: string,
  orientation: 'portrait' | 'landscape' = 'portrait'
): Promise<void> {
  const dataUrl = await renderNodeToPngDataUrl(node, 2.2);
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
  });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const imgProps = pdf.getImageProperties(dataUrl);
  const ratio = Math.min(pageW / imgProps.width, pageH / imgProps.height);
  const renderW = imgProps.width * ratio;
  const renderH = imgProps.height * ratio;
  const offsetX = (pageW - renderW) / 2;
  const offsetY = orientation === 'landscape' ? (pageH - renderH) / 2 : 0;

  pdf.addImage(dataUrl, 'PNG', offsetX, offsetY, renderW, renderH);
  pdf.save(`${sanitizeFilename(filename)}.pdf`);
}

export async function exportDualCardPdf(
  frontNode: HTMLElement,
  backNode: HTMLElement,
  filename: string
): Promise<void> {
  const [frontUrl, backUrl] = await Promise.all([
    renderNodeToPngDataUrl(frontNode, 2.2),
    renderNodeToPngDataUrl(backNode, 2.2),
  ]);
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();

  const placeCentered = (dataUrl: string) => {
    const props = pdf.getImageProperties(dataUrl);
    const ratio = Math.min(pageW / props.width, pageH / props.height);
    const w = props.width * ratio;
    const h = props.height * ratio;
    pdf.addImage(dataUrl, 'PNG', (pageW - w) / 2, (pageH - h) / 2, w, h);
  };

  placeCentered(frontUrl);
  pdf.addPage('a4', 'landscape');
  placeCentered(backUrl);
  pdf.save(`${sanitizeFilename(filename)}-2-sisi.pdf`);
}

export async function exportDualCardCombinedPng(
  frontNode: HTMLElement,
  backNode: HTMLElement,
  filename: string
): Promise<string> {
  const [frontUrl, backUrl] = await Promise.all([
    renderNodeToPngDataUrl(frontNode, 2),
    renderNodeToPngDataUrl(backNode, 2),
  ]);
  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  const [frontImg, backImg] = await Promise.all([loadImg(frontUrl), loadImg(backUrl)]);

  const pad = 48;
  const gap = 36;
  const cardW = Math.max(frontImg.width, backImg.width);
  const cardH = Math.max(frontImg.height, backImg.height);
  const canvas = document.createElement('canvas');
  canvas.width = cardW + pad * 2;
  canvas.height = cardH * 2 + gap + pad * 2;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ECEAE4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frontImg, pad, pad, cardW, cardH);
    ctx.drawImage(backImg, pad, pad + cardH + gap, cardW, cardH);
  }
  const combinedUrl = canvas.toDataURL('image/png');
  saveAs(combinedUrl, `${sanitizeFilename(filename)}-2-sisi.png`);
  return combinedUrl;
}

export async function buildDocxBlob(
  docData: NaskahDocument,
  org: OrganizationProfile,
  overrideRecipient?: BulkRecipient,
  headerFont?: LetterheadFontId
): Promise<Blob> {
  const langMeta = getLangMeta(docData.language);
  const isRtl = langMeta.dir === 'rtl';
  const labels = LETTER_FIELD_LABELS[docData.language];
  const kopFont = getLetterheadFont(headerFont);
  const alignStart = isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT;
  const alignEnd = isRtl ? AlignmentType.LEFT : AlignmentType.RIGHT;

  const autoVars: Record<string, string> = {
    nama: overrideRecipient?.nama || docData.recipientName,
    instansi: overrideRecipient?.instansi || docData.recipientOrg,
    jabatan: overrideRecipient?.jabatan || '',
    alamat: overrideRecipient?.alamat || docData.recipientAddress,
    tanggal_acara: overrideRecipient?.tanggalAcara || docData.dateText,
    waktu_acara: overrideRecipient?.waktuAcara || '09:00 WIB - selesai',
    lokasi_acara: overrideRecipient?.lokasiAcara || org.address,
    pengirim: docData.orgName || org.name,
  };

  const children: (Paragraph | Table)[] = [];

  // Letterhead for formal letters
  if (docData.logoVisible && docData.category === 'official') {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: (org.parentName || '').toUpperCase(),
            size: 18,
            color: '57534E',
            font: kopFont.wordFont,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: (docData.orgName || org.name).toUpperCase(),
            bold: true,
            size: 28,
            color: '144535',
            font: kopFont.wordFont,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 140 },
        border: {
          bottom: { color: '144535', space: 6, style: BorderStyle.DOUBLE, size: 12 },
        },
        children: [
          new TextRun({
            text: `${docData.orgAddress || org.address}  |  ${docData.orgContact || `${org.phone} · ${org.email}`}`,
            size: 17,
            color: '57534E',
          }),
        ],
      })
    );
  }

  // City & date
  children.push(
    new Paragraph({
      alignment: alignEnd,
      spacing: { before: 140, after: 160 },
      children: [
        new TextRun({
          text: `${docData.city ? `${docData.city}, ` : ''}${docData.dateText}`,
          size: 22,
        }),
      ],
    })
  );

  // Formal metadata table
  if (docData.category === 'official') {
    const metaRows: [string, string][] = [];
    if (docData.letterNumber) metaRows.push([labels.number, docData.letterNumber]);
    if (docData.attachment) metaRows.push([labels.attachment, docData.attachment]);
    if (docData.subject) metaRows.push([labels.subject, docData.subject]);

    if (metaRows.length > 0) {
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
          },
          rows: metaRows.map(
            ([k, v]) =>
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 22, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: k, size: 22 })] })],
                  }),
                  new TableCell({
                    width: { size: 78, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: `: ${v}`, size: 22, bold: k === labels.subject })],
                      }),
                    ],
                  }),
                ],
              })
          ),
        })
      );
    }
  }

  // Recipient block
  children.push(
    new Paragraph({
      alignment: alignStart,
      spacing: { before: 220, after: 40 },
      children: [new TextRun({ text: labels.to, size: 22 })],
    }),
    new Paragraph({
      alignment: alignStart,
      spacing: { after: 20 },
      children: [new TextRun({ text: autoVars.nama, bold: true, size: 22 })],
    })
  );
  if (autoVars.instansi) {
    children.push(
      new Paragraph({
        alignment: alignStart,
        spacing: { after: 20 },
        children: [new TextRun({ text: autoVars.instansi, size: 22 })],
      })
    );
  }
  if (autoVars.alamat) {
    children.push(
      new Paragraph({
        alignment: alignStart,
        spacing: { after: 180 },
        children: [new TextRun({ text: autoVars.alamat, size: 22 })],
      })
    );
  }

  // Salutation
  if (docData.salutation) {
    children.push(
      new Paragraph({
        alignment: alignStart,
        spacing: { before: 120, after: 120 },
        children: [new TextRun({ text: applyAutoFill(docData.salutation, autoVars), size: 22 })],
      })
    );
  }

  // Body paragraphs
  const bodyText = applyAutoFill(docData.body, autoVars);
  const paragraphs = bodyText.split('\n');
  paragraphs.forEach((line) => {
    children.push(
      new Paragraph({
        alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.JUSTIFIED,
        spacing: { after: line.trim() ? 90 : 60, line: 300 },
        bidirectional: isRtl,
        children: [new TextRun({ text: line, size: 22 })],
      })
    );
  });

  // Closing
  if (docData.closing) {
    children.push(
      new Paragraph({
        alignment: alignStart,
        spacing: { before: 200, after: 160 },
        children: [new TextRun({ text: applyAutoFill(docData.closing, autoVars), size: 22 })],
      })
    );
  }

  // Signer title
  children.push(
    new Paragraph({
      alignment: alignEnd,
      spacing: { before: 160, after: 60 },
      children: [new TextRun({ text: docData.signerTitle || '', size: 22 })],
    })
  );

  // Embedded signature and stamp images
  const imgRuns: ImageRun[] = [];
  if (docData.stampVisible) {
    try {
      const stampBytes = docData.stampDataUrl
        ? dataUrlToUint8Array(docData.stampDataUrl)
        : await svgToPngBytes(
            buildStampSvgMarkup({
              shape: docData.stampShape || org.stampShape,
              color: docData.stampColor || org.stampColor,
              topText: docData.stampTextTop || org.stampTextTop,
              bottomText: docData.stampTextBottom || org.stampTextBottom,
              centerText: docData.stampCenterText || org.stampCenterText,
            }),
            200,
            docData.stampShape === 'rect' ? 90 : 200
          );
      imgRuns.push(
        new ImageRun({
          data: stampBytes,
          transformation: {
            width: docData.stampShape === 'rect' ? 110 : 80,
            height: docData.stampShape === 'rect' ? 50 : 80,
          },
          type: 'png',
        })
      );
    } catch {
      // Skip stamp if SVG rasterization fails
    }
  }

  if (docData.signatureDataUrl) {
    try {
      const sigBytes = dataUrlToUint8Array(docData.signatureDataUrl);
      imgRuns.push(
        new ImageRun({
          data: sigBytes,
          transformation: { width: 130, height: 52 },
          type: 'png',
        })
      );
    } catch {
      // Skip invalid image
    }
  }

  if (imgRuns.length > 0) {
    children.push(
      new Paragraph({
        alignment: alignEnd,
        spacing: { before: 60, after: 60 },
        children: imgRuns,
      })
    );
  } else {
    children.push(new Paragraph({ spacing: { before: 420 } }));
  }

  // Signer name & NIP
  children.push(
    new Paragraph({
      alignment: alignEnd,
      spacing: { after: 20 },
      children: [
        new TextRun({
          text: docData.signerName || '',
          bold: true,
          underline: {},
          size: 22,
        }),
      ],
    })
  );
  if (docData.signerNip) {
    children.push(
      new Paragraph({
        alignment: alignEnd,
        children: [new TextRun({ text: `${labels.refPrefix}: ${docData.signerNip}`, size: 19, color: '57534E' })],
      })
    );
  }

  // Verification QR code for formal letters
  if (docData.category === 'official' && docData.qrVisible !== false) {
    try {
      const verifyUrl = buildVerificationUrl(docData.id, docData.letterNumber);
      const qrDataUrl = await generateQrDataUrl(verifyUrl, 140);
      const qrBytes = dataUrlToUint8Array(qrDataUrl);
      children.push(
        new Paragraph({
          alignment: alignStart,
          spacing: { before: 260, after: 40 },
          children: [
            new ImageRun({
              data: qrBytes,
              transformation: { width: 58, height: 58 },
              type: 'png',
            }),
          ],
        }),
        new Paragraph({
          alignment: alignStart,
          children: [
            new TextRun({
              text: `Dokumen Terverifikasi · ${verifyUrl}`,
              size: 14,
              color: '57534E',
            }),
          ],
        })
      );
    } catch {
      // Skip QR if generation fails
    }
  }

  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 900, right: 1100, bottom: 900, left: 1100 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(wordDoc);
}

export async function exportToWord(
  docData: NaskahDocument,
  org: OrganizationProfile,
  headerFont?: LetterheadFontId
): Promise<void> {
  const blob = await buildDocxBlob(docData, org, undefined, headerFont);
  saveAs(blob, `${sanitizeFilename(docData.title)}.docx`);
}

export async function exportBulkDocxZip(
  docData: NaskahDocument,
  org: OrganizationProfile,
  recipients: BulkRecipient[]
): Promise<void> {
  const zip = new JSZip();
  for (let i = 0; i < recipients.length; i++) {
    const r = recipients[i];
    const blob = await buildDocxBlob(docData, org, r);
    const idx = String(i + 1).padStart(3, '0');
    zip.file(`${idx}_${sanitizeFilename(r.nama)}.docx`, blob);
  }
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  saveAs(zipBlob, `undangan-massal_${sanitizeFilename(docData.title)}.zip`);
}

export async function exportBulkMergedPdf(
  docData: NaskahDocument,
  org: OrganizationProfile,
  recipients: BulkRecipient[]
): Promise<void> {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const labels = LETTER_FIELD_LABELS[docData.language];

  recipients.forEach((r, idx) => {
    if (idx > 0) pdf.addPage();
    const vars: Record<string, string> = {
      nama: r.nama,
      instansi: r.instansi,
      jabatan: r.jabatan,
      alamat: r.alamat,
      tanggal_acara: r.tanggalAcara || docData.dateText,
      waktu_acara: r.waktuAcara || '09:00 WIB - selesai',
      lokasi_acara: r.lokasiAcara || org.address,
      pengirim: docData.orgName || org.name,
    };

    let y = 22;
    if (docData.logoVisible && docData.category === 'official') {
      pdf.setFont('times', 'bold');
      pdf.setFontSize(14);
      pdf.setTextColor(20, 69, 53);
      pdf.text((docData.orgName || org.name).toUpperCase(), 105, y, { align: 'center' });
      y += 6;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(87, 83, 78);
      pdf.text(docData.orgAddress || org.address, 105, y, { align: 'center' });
      y += 4;
      pdf.setDrawColor(20, 69, 53);
      pdf.setLineWidth(0.7);
      pdf.line(20, y, 190, y);
      pdf.setLineWidth(0.25);
      pdf.line(20, y + 1.4, 190, y + 1.4);
      y += 12;
    }

    pdf.setTextColor(26, 24, 22);
    pdf.setFont('times', 'normal');
    pdf.setFontSize(11);
    pdf.text(`${docData.city ? `${docData.city}, ` : ''}${docData.dateText}`, 190, y, { align: 'right' });
    y += 10;

    if (docData.category === 'official' && docData.letterNumber) {
      pdf.text(`${labels.number}: ${docData.letterNumber.replace(/^\d+/, String(idx + 1).padStart(3, '0'))}`, 20, y);
      y += 6;
      if (docData.subject) {
        pdf.text(`${labels.subject}: ${docData.subject}`, 20, y);
        y += 8;
      }
    }

    pdf.text(`${labels.to}`, 20, y);
    y += 5;
    pdf.setFont('times', 'bold');
    pdf.text(r.nama, 20, y);
    y += 5;
    pdf.setFont('times', 'normal');
    if (r.instansi) {
      pdf.text(r.instansi, 20, y);
      y += 5;
    }
    if (r.alamat) {
      pdf.text(r.alamat, 20, y);
      y += 5;
    }
    y += 6;

    if (docData.salutation) {
      pdf.text(applyAutoFill(docData.salutation, vars), 20, y);
      y += 8;
    }

    const bodyLines = pdf.splitTextToSize(applyAutoFill(docData.body, vars), 170);
    pdf.text(bodyLines, 20, y);
    y += bodyLines.length * 5.6 + 8;

    if (docData.closing) {
      const closingLines = pdf.splitTextToSize(applyAutoFill(docData.closing, vars), 170);
      pdf.text(closingLines, 20, y);
      y += closingLines.length * 5.6 + 14;
    }

    pdf.text(docData.signerTitle || '', 145, y);
    y += 22;
    pdf.setFont('times', 'bold');
    pdf.text(docData.signerName || '', 145, y);
    if (docData.signerNip) {
      y += 5;
      pdf.setFont('times', 'normal');
      pdf.setFontSize(9.5);
      pdf.text(`${labels.refPrefix}: ${docData.signerNip}`, 145, y);
    }
  });

  pdf.save(`undangan-massal_${sanitizeFilename(docData.title)}.pdf`);
}

export function normalizeWaPhone(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const cleanPhone = normalizeWaPhone(phone);
  const encoded = encodeURIComponent(text);
  return cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export async function shareNodeToWhatsApp(
  node: HTMLElement,
  mode: 'image' | 'pdf',
  phone: string,
  title: string,
  message: string,
  orientation: 'portrait' | 'landscape' = 'portrait'
): Promise<{ usedWebShare: boolean; waUrl: string }> {
  const dataUrl = await renderNodeToPngDataUrl(node, 2.2);
  let file: File;

  if (mode === 'pdf') {
    const pdf = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgProps = pdf.getImageProperties(dataUrl);
    const ratio = Math.min(pageW / imgProps.width, pageH / imgProps.height);
    const renderW = imgProps.width * ratio;
    const renderH = imgProps.height * ratio;
    pdf.addImage(dataUrl, 'PNG', (pageW - renderW) / 2, orientation === 'landscape' ? (pageH - renderH) / 2 : 0, renderW, renderH);
    const pdfBlob = pdf.output('blob');
    file = new File([pdfBlob], `${sanitizeFilename(title)}.pdf`, { type: 'application/pdf' });
  } else {
    const bytes = dataUrlToUint8Array(dataUrl);
    const imgBlob = new Blob([bytes], { type: 'image/png' });
    file = new File([imgBlob], `${sanitizeFilename(title)}.png`, { type: 'image/png' });
  }

  const waUrl = buildWhatsAppUrl(phone, message);

  // Try native Web Share API with file attachment (works on mobile & supported desktop browsers)
  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title,
        text: message,
      });
      return { usedWebShare: true, waUrl };
    } catch {
      // Fall back to direct download + WhatsApp link
    }
  }

  saveAs(file, file.name);
  return { usedWebShare: false, waUrl };
}

function escapeHtml(raw: string | undefined): string {
  return (raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildStandaloneLetterHtml(
  docData: NaskahDocument,
  org: OrganizationProfile,
  qrDataUrl = '',
  headerFont?: LetterheadFontId
): string {
  const langMeta = getLangMeta(docData.language);
  const isRtl = langMeta.dir === 'rtl';
  const labels = LETTER_FIELD_LABELS[docData.language];
  const kopFont = getLetterheadFont(headerFont);
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(org.primaryColor || '') ? org.primaryColor : '#144535';

  const autoVars: Record<string, string> = {
    nama: docData.recipientName || '',
    instansi: docData.recipientOrg || '',
    jabatan: '',
    alamat: docData.recipientAddress || '',
    tanggal_acara: docData.dateText || '',
    waktu_acara: '09:00 WIB - selesai',
    lokasi_acara: org.address || '',
    pengirim: docData.orgName || org.name,
  };

  const bodyHtml = escapeHtml(applyAutoFill(docData.body, autoVars)).replace(/\n/g, '<br/>');
  const salutationHtml = escapeHtml(applyAutoFill(docData.salutation, autoVars));
  const closingHtml = escapeHtml(applyAutoFill(docData.closing, autoVars)).replace(/\n/g, '<br/>');
  const logoSrc = org.logoDataUrl && org.logoDataUrl.startsWith('data:image/') ? org.logoDataUrl : '';
  const sigSrc = docData.signatureDataUrl && docData.signatureDataUrl.startsWith('data:image/') ? docData.signatureDataUrl : '';
  const stampHtml = docData.stampVisible
    ? docData.stampDataUrl && docData.stampDataUrl.startsWith('data:image/')
      ? `<img src="${docData.stampDataUrl}" alt="Stempel" class="stamp-img" />`
      : `<div class="stamp-svg">${buildStampSvgMarkup({
          shape: docData.stampShape || org.stampShape,
          color: docData.stampColor || org.stampColor,
          topText: docData.stampTextTop || org.stampTextTop,
          bottomText: docData.stampTextBottom || org.stampTextBottom,
          centerText: docData.stampCenterText || org.stampCenterText,
        })}</div>`
    : '';

  const showKop = docData.logoVisible && docData.category === 'official';
  const verifyHtml =
    docData.category === 'official' && docData.qrVisible !== false && qrDataUrl
      ? `<div style="display:flex;align-items:center;gap:10px;font-family:-apple-system,sans-serif;">
          <img src="${qrDataUrl}" alt="QR Verifikasi" style="width:62px;height:62px;border:1px solid #E5E3DD;padding:2px;background:#fff;" />
          <div style="font-size:10px;color:#57534E;line-height:1.35;">
            <strong style="color:#144535;text-transform:uppercase;letter-spacing:0.04em;display:block;">Dokumen Terverifikasi</strong>
            <span>Pindai QR untuk cek keaslian</span>
            ${docData.letterNumber ? `<div style="font-family:monospace;font-size:9px;margin-top:2px;">${escapeHtml(docData.letterNumber)}</div>` : ''}
          </div>
        </div>`
      : '<div></div>';

  return `<!doctype html>
<html lang="${escapeHtml(docData.language)}" dir="${langMeta.dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(docData.title)} — Naskah</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${kopFont.googleFontFamily}&display=swap" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px 16px 48px; background: #F4F3EF; color: #1A1816; font-family: ${
      isRtl ? '"Traditional Arabic", Georgia, serif' : 'Georgia, "Times New Roman", serif'
    }; line-height: 1.72; }
    .toolbar { max-width: 794px; margin: 0 auto 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .toolbar-info { font-size: 12px; color: #57534E; }
    .btn { background: #144535; color: #fff; border: none; border-radius: 8px; padding: 8px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .btn:hover { background: #0E3226; }
    .sheet { max-width: 794px; margin: 0 auto; background: #fff; border: 1px solid #E5E3DD; padding: 48px 56px; box-shadow: 0 2px 24px rgba(26,24,22,0.07); }
    .kop { display: flex; align-items: center; gap: 18px; padding-bottom: 14px; border-bottom: 3px solid ${accent}; position: relative; margin-bottom: 6px; }
    .kop-subline { border-bottom: 1px solid #1A1816; margin-bottom: 28px; }
    .kop-logo { width: 72px; height: 72px; object-fit: contain; flex-shrink: 0; }
    .kop-text { flex: 1; text-align: center; }
    .kop-parent { font-family: ${kopFont.htmlCssFamily}; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #57534E; margin: 0; }
    .kop-name { font-family: ${kopFont.htmlCssFamily}; font-size: 22px; font-weight: 700; text-transform: uppercase; color: ${accent}; margin: 2px 0; }
    .kop-tag { font-family: ${kopFont.htmlCssFamily}; font-style: italic; font-size: 12px; color: #57534E; margin: 0; }
    .kop-addr { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 11px; color: #57534E; margin: 6px 0 0; }
    .date-row { text-align: ${isRtl ? 'left' : 'right'}; font-size: 14px; margin-bottom: 18px; }
    .meta { border-collapse: collapse; margin-bottom: 22px; font-size: 14px; }
    .meta td { padding: 2px 6px 2px 0; vertical-align: top; }
    .meta .mono { font-family: ui-monospace, SFMono-Regular, monospace; font-size: 13px; }
    .recipient { margin-bottom: 22px; font-size: 14px; }
    .recipient p { margin: 2px 0; }
    .body { font-size: 15px; text-align: ${isRtl ? 'right' : 'justify'}; margin: 16px 0 24px; }
    .closing { font-size: 15px; margin-bottom: 36px; }
    .sig-wrap { display: flex; justify-content: ${isRtl ? 'flex-start' : 'flex-end'}; }
    .sig-box { width: 250px; text-align: center; }
    .sig-stage { position: relative; height: 108px; display: flex; align-items: center; justify-content: center; margin: 6px 0; }
    .sig-img { max-height: 92px; max-width: 195px; object-fit: contain; position: relative; z-index: 2; mix-blend-mode: multiply; }
    .stamp-svg, .stamp-img { position: absolute; ${isRtl ? 'right: -28px;' : 'left: -34px;'} top: 50%; transform: translateY(-50%) rotate(-6deg); opacity: 0.78; z-index: 1; pointer-events: none; mix-blend-mode: multiply; }
    .stamp-svg svg { width: 104px; height: auto; display: block; }
    .stamp-img { width: 96px; height: 96px; object-fit: contain; }
    .signer-name { font-weight: 700; text-decoration: underline; text-underline-offset: 4px; margin: 0; font-size: 15px; }
    .signer-nip { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 11.5px; color: #57534E; margin: 4px 0 0; }
    @media (max-width: 640px) {
      body { padding: 12px 8px 32px; }
      .sheet { padding: 24px 20px; }
      .kop { flex-direction: column; text-align: center; }
      .toolbar { flex-direction: column; align-items: stretch; }
      .btn { width: 100%; }
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { border: none; box-shadow: none; padding: 18px 24px; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span class="toolbar-info">Arsip Offline Naskah · Dapat dibuka di komputer &amp; HP</span>
    <button class="btn" onclick="window.print()">Cetak / Simpan sebagai PDF</button>
  </div>
  <article class="sheet">
    ${
      showKop
        ? `<header class="kop">
            ${logoSrc ? `<img src="${logoSrc}" alt="Logo" class="kop-logo" />` : ''}
            <div class="kop-text">
              ${org.parentName ? `<p class="kop-parent">${escapeHtml(org.parentName)}</p>` : ''}
              <h1 class="kop-name">${escapeHtml(docData.orgName || org.name)}</h1>
              ${org.tagline ? `<p class="kop-tag">${escapeHtml(org.tagline)}</p>` : ''}
              <p class="kop-addr">${escapeHtml(docData.orgAddress || org.address)}<br/>${escapeHtml(docData.orgContact || `${org.phone} · ${org.email} · ${org.website}`)}</p>
            </div>
          </header>
          <div class="kop-subline"></div>`
        : `<div style="border-bottom:1px solid #E5E3DD;padding-bottom:14px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:baseline;gap:12px;">
            <h1 style="font-size:24px;margin:0;">${escapeHtml(docData.title)}</h1>
            <span style="font-family:sans-serif;font-size:12px;color:#57534E;">${escapeHtml(docData.city ? `${docData.city}, ` : '')}${escapeHtml(docData.dateText)}</span>
          </div>`
    }
    ${
      docData.category === 'official'
        ? `<div class="date-row">${escapeHtml(docData.city ? `${docData.city}, ` : '')}${escapeHtml(docData.dateText)}</div>
           <table class="meta">
             ${docData.letterNumber ? `<tr><td>${escapeHtml(labels.number)}</td><td>:</td><td class="mono">${escapeHtml(docData.letterNumber)}</td></tr>` : ''}
             ${docData.attachment ? `<tr><td>${escapeHtml(labels.attachment)}</td><td>:</td><td>${escapeHtml(docData.attachment)}</td></tr>` : ''}
             ${docData.subject ? `<tr><td>${escapeHtml(labels.subject)}</td><td>:</td><td><strong>${escapeHtml(docData.subject)}</strong></td></tr>` : ''}
           </table>`
        : ''
    }
    <div class="recipient">
      <p>${escapeHtml(labels.to)}</p>
      <p><strong>${escapeHtml(autoVars.nama)}</strong></p>
      ${autoVars.instansi ? `<p>${escapeHtml(autoVars.instansi)}</p>` : ''}
      <p>${escapeHtml(autoVars.alamat || labels.at)}</p>
    </div>
    ${salutationHtml ? `<p style="font-size:15px;">${salutationHtml}</p>` : ''}
    <div class="body">${bodyHtml}</div>
    ${closingHtml ? `<div class="closing">${closingHtml}</div>` : ''}
    <div class="sig-wrap" style="justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;">
      ${verifyHtml}
      <div class="sig-box">
        <p style="font-size:14px;margin:0 0 4px;">${escapeHtml(docData.signerTitle)}</p>
        <div class="sig-stage">
          ${stampHtml}
          ${sigSrc ? `<img src="${sigSrc}" alt="Tanda tangan" class="sig-img" />` : ''}
        </div>
        <p class="signer-name">${escapeHtml(docData.signerName)}</p>
        ${docData.signerNip ? `<p class="signer-nip">${escapeHtml(labels.refPrefix)}: ${escapeHtml(docData.signerNip)}</p>` : ''}
      </div>
    </div>
  </article>
</body>
</html>`;
}

function buildStandaloneCardHtml(docData: NaskahDocument, org: OrganizationProfile): string {
  const langMeta = getLangMeta(docData.language);
  const isRtl = langMeta.dir === 'rtl';
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(docData.cardAccentColor || '') ? docData.cardAccentColor : '#D4AF37';
  const isLightTheme = docData.cardThemeId === 'wedding_olive' || docData.cardThemeId === 'celebration_sage';
  const bg =
    docData.cardThemeId === 'eid_emerald'
      ? '#123C2D'
      : docData.cardThemeId === 'graduation_navy'
      ? '#13283F'
      : docData.cardThemeId === 'condolence_charcoal'
      ? '#1E1D1B'
      : docData.cardThemeId === 'corporate_burgundy'
      ? '#4A1D24'
      : '#F8F5EE';
  const fg = isLightTheme ? '#23201C' : '#FBF7EC';
  const sub = isLightTheme ? '#6C6459' : '#E5CFA0';
  const sigSrc = docData.signatureDataUrl && docData.signatureDataUrl.startsWith('data:image/') ? docData.signatureDataUrl : '';

  return `<!doctype html>
<html lang="${escapeHtml(docData.language)}" dir="${langMeta.dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(docData.cardHeading || docData.title)} — Kartu Ucapan</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; padding: 24px 16px; background: #ECEAE4; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; font-family: Georgia, "Times New Roman", serif; }
    .toolbar { width: 100%; max-width: 760px; display: flex; justify-content: space-between; align-items: center; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .btn { background: #144535; color: #fff; border: none; border-radius: 8px; padding: 8px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .card { width: 100%; max-width: 760px; aspect-ratio: 4/3; background: ${bg}; color: ${fg}; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 48px 56px; box-shadow: 0 12px 36px rgba(0,0,0,0.16); }
    .card::before { content: ""; position: absolute; inset: 16px; border: 1px solid ${accent}; opacity: 0.7; pointer-events: none; }
    .card::after { content: ""; position: absolute; inset: 24px; border: 1px solid ${accent}; opacity: 0.35; pointer-events: none; }
    .sub { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase; color: ${sub}; margin: 0 0 12px; }
    h1 { font-size: clamp(24px, 4.5vw, 40px); margin: 0; line-height: 1.18; font-weight: 600; }
    .divider { width: 72px; height: 1px; background: ${accent}; margin: 20px auto; opacity: 0.8; }
    .msg { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 15px; line-height: 1.7; max-width: 480px; margin: 0; opacity: 0.94; }
    .sig { max-height: 44px; margin-top: 18px; ${isLightTheme ? 'mix-blend-mode:multiply;' : 'filter:invert(1) brightness(2);'} }
    .footer { font-style: italic; font-size: 13px; color: ${sub}; margin: 20px 0 0; }
    @media (max-width: 600px) { .card { aspect-ratio: auto; min-height: 420px; padding: 42px 28px; } }
    @media print { body { background: #fff; padding: 0; } .toolbar { display: none; } .card { box-shadow: none; max-width: none; } }
  </style>
</head>
<body>
  <div class="toolbar">
    <span style="font-size:12px;color:#57534E;">Kartu Ucapan Offline · Naskah</span>
    <button class="btn" onclick="window.print()">Cetak / Simpan PDF</button>
  </div>
  <div class="card">
    ${docData.cardSubheading ? `<p class="sub">${escapeHtml(docData.cardSubheading)}</p>` : ''}
    <h1>${escapeHtml(docData.cardHeading || docData.title)}</h1>
    <div class="divider"></div>
    <p class="msg">${escapeHtml(docData.cardMessage).replace(/\n/g, '<br/>')}</p>
    ${sigSrc ? `<img src="${sigSrc}" alt="Tanda tangan" class="sig" />` : ''}
    <p class="footer">${escapeHtml(docData.cardFooter || org.name)}</p>
  </div>
</body>
</html>`;
}

export async function exportDocumentToHtml(
  docData: NaskahDocument,
  org: OrganizationProfile,
  headerFont?: LetterheadFontId
): Promise<void> {
  let qrDataUrl = '';
  if (docData.docKind !== 'card' && docData.category === 'official' && docData.qrVisible !== false) {
    try {
      const verifyUrl = buildVerificationUrl(docData.id, docData.letterNumber);
      qrDataUrl = await generateQrDataUrl(verifyUrl, 160);
    } catch {
      qrDataUrl = '';
    }
  }
  const html =
    docData.docKind === 'card'
      ? buildStandaloneCardHtml(docData, org)
      : buildStandaloneLetterHtml(docData, org, qrDataUrl, headerFont);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  saveAs(blob, `${sanitizeFilename(docData.title)}.html`);
}

export function exportArchiveToHtml(docs: NaskahDocument[], org: OrganizationProfile): void {
  const rows = docs
    .map(
      (d) => `<section class="item">
        <div class="meta">${escapeHtml(d.docKind === 'card' ? 'Kartu Ucapan' : d.category === 'official' ? 'Surat Resmi' : 'Surat Pribadi')} · ${escapeHtml(d.language.toUpperCase())} ${d.letterNumber ? `· ${escapeHtml(d.letterNumber)}` : ''}</div>
        <h2>${escapeHtml(d.title)}</h2>
        ${d.recipientName ? `<p class="sub">Kepada: <strong>${escapeHtml(d.recipientName)}</strong>${d.recipientOrg ? ` (${escapeHtml(d.recipientOrg)})` : ''}</p>` : ''}
        <p class="body">${escapeHtml(d.docKind === 'card' ? d.cardMessage : d.body).replace(/\n/g, '<br/>')}</p>
      </section>`
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Arsip Dokumen Offline — ${escapeHtml(org.name)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px 16px; background: #F4F3EF; color: #1A1816; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.6; }
    .wrap { max-width: 900px; margin: 0 auto; }
    header { border-bottom: 2px solid #144535; padding-bottom: 16px; margin-bottom: 28px; display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 12px; }
    h1 { font-family: Georgia, serif; margin: 0; font-size: 30px; color: #144535; }
    .btn { background: #144535; color: #fff; border: none; border-radius: 8px; padding: 8px 14px; font-size: 12px; font-weight: 600; cursor: pointer; }
    .item { background: #fff; border: 1px solid #E5E3DD; border-radius: 10px; padding: 24px; margin-bottom: 18px; page-break-inside: avoid; }
    .meta { font-size: 11.5px; color: #78716C; font-family: ui-monospace, monospace; }
    h2 { font-family: Georgia, serif; font-size: 22px; margin: 6px 0 10px; }
    .sub { font-size: 13px; color: #57534E; margin: 0 0 12px; }
    .body { font-family: Georgia, serif; font-size: 14.5px; color: #1A1816; margin: 0; }
    @media print { body { background: #fff; padding: 0; } .btn { display: none; } }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>Arsip Offline — ${escapeHtml(org.name)}</h1>
        <p style="margin:4px 0 0;font-size:12px;color:#57534E;">Total ${docs.length} dokumen · Diunduh ${escapeHtml(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))}</p>
      </div>
      <button class="btn" onclick="window.print()">Cetak Arsip</button>
    </header>
    ${rows || '<p>Belum ada dokumen.</p>'}
  </div>
</body>
</html>`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  saveAs(blob, `arsip-naskah_${sanitizeFilename(org.name)}.html`);
}

