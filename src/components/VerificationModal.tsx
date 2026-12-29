import { useEffect, useState } from 'react';
import { ShieldCheck, X, CheckCircle2, AlertCircle, Lock, Loader2, ExternalLink } from 'lucide-react';
import type { NaskahDocument } from '../types';
import { fetchDocumentForVerification } from '../lib/cloudStore';
import { buildVerificationUrl, generateQrDataUrl } from './QrCodeBadge';

interface VerificationModalProps {
  docId: string;
  letterNumber?: string;
  localDoc?: NaskahDocument | null;
  onClose: () => void;
}

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draf',
  review: 'Menunggu Tinjauan',
  approved: 'Disetujui & Terkunci',
  sent: 'Telah Dikirim',
};

export function VerificationModal({
  docId,
  letterNumber,
  localDoc,
  onClose,
}: VerificationModalProps) {
  const [loading, setLoading] = useState(true);
  const [verifiedDoc, setVerifiedDoc] = useState<NaskahDocument | null>(null);
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const url = buildVerificationUrl(docId, letterNumber || localDoc?.letterNumber);
    generateQrDataUrl(url, 220)
      .then((res) => {
        if (active) setQrUrl(res);
      })
      .catch(() => {});

    fetchDocumentForVerification(docId)
      .then((remote) => {
        if (!active) return;
        if (remote) {
          setVerifiedDoc(remote);
        } else if (localDoc && localDoc.id === docId) {
          setVerifiedDoc(localDoc);
        } else {
          setVerifiedDoc(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [docId, letterNumber, localDoc]);

  const isLocked = verifiedDoc?.status === 'approved' || verifiedDoc?.status === 'sent';
  const verifyLink = buildVerificationUrl(docId, letterNumber || verifiedDoc?.letterNumber);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Verifikasi Keaslian Surat"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#144535]" />
            <div>
              <h2 className="text-sm font-semibold text-stone-900">Verifikasi Keaslian Surat</h2>
              <p className="text-[11px] font-mono text-stone-500">ID: {docId}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 transition-colors"
            aria-label="Tutup verifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {loading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-stone-500">
              <Loader2 className="w-6 h-6 animate-spin text-[#144535]" />
              <p className="text-xs">Memeriksa arsip dokumen...</p>
            </div>
          ) : verifiedDoc ? (
            <>
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-emerald-950">Dokumen Terdaftar</p>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Data surat sesuai dengan catatan di Naskah Studio.
                  </p>
                </div>
              </div>

              <dl className="divide-y divide-stone-100 text-xs border border-stone-200 rounded-xl overflow-hidden">
                <div className="grid grid-cols-3 gap-2 px-3.5 py-2.5 bg-stone-50/60">
                  <dt className="text-stone-500">Nomor Surat</dt>
                  <dd className="col-span-2 font-mono font-medium text-stone-900">
                    {verifiedDoc.letterNumber || '-'}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2 px-3.5 py-2.5">
                  <dt className="text-stone-500">Judul / Perihal</dt>
                  <dd className="col-span-2 font-medium text-stone-900">
                    {verifiedDoc.subject || verifiedDoc.title}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2 px-3.5 py-2.5 bg-stone-50/60">
                  <dt className="text-stone-500">Instansi</dt>
                  <dd className="col-span-2 text-stone-900">{verifiedDoc.orgName || '-'}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2 px-3.5 py-2.5">
                  <dt className="text-stone-500">Penandatangan</dt>
                  <dd className="col-span-2 text-stone-900">
                    {verifiedDoc.signerName || '-'}
                    {verifiedDoc.signerTitle ? (
                      <span className="block text-[11px] text-stone-500">
                        {verifiedDoc.signerTitle}
                      </span>
                    ) : null}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2 px-3.5 py-2.5 bg-stone-50/60">
                  <dt className="text-stone-500">Status</dt>
                  <dd className="col-span-2 flex items-center gap-1.5 font-medium text-stone-900">
                    {isLocked && <Lock className="w-3.5 h-3.5 text-[#144535]" />}
                    {STATUS_LABELS[verifiedDoc.status] || verifiedDoc.status}
                  </dd>
                </div>
                {verifiedDoc.approvedBy && (
                  <div className="grid grid-cols-3 gap-2 px-3.5 py-2.5">
                    <dt className="text-stone-500">Disetujui Oleh</dt>
                    <dd className="col-span-2 text-stone-900">
                      {verifiedDoc.approvedBy}
                      {verifiedDoc.approvedAtText ? (
                        <span className="block text-[11px] text-stone-500">
                          {verifiedDoc.approvedAtText}
                        </span>
                      ) : null}
                    </dd>
                  </div>
                )}
              </dl>
            </>
          ) : (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950 space-y-1">
                <p className="font-semibold">Dokumen Belum Dapat Diakses</p>
                <p className="text-amber-800 leading-relaxed">
                  Pastikan dokumen sudah disimpan ke Cloud dan tautan berbagi diaktifkan oleh pemilik surat, atau masuk dengan akun yang memiliki akses.
                </p>
                {letterNumber && (
                  <p className="font-mono text-[11px] pt-1 text-amber-900">
                    Nomor pada QR: {letterNumber}
                  </p>
                )}
              </div>
            </div>
          )}

          {qrUrl && (
            <div className="flex items-center gap-4 p-3 rounded-xl border border-stone-200 bg-[#FAF9F6]">
              <img src={qrUrl} alt="QR Code Verifikasi" className="w-16 h-16 bg-white p-1 border border-stone-200" />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[11px] font-medium text-stone-700">Tautan Verifikasi</p>
                <p className="text-[10.5px] font-mono text-stone-500 truncate">{verifyLink}</p>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(verifyLink)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#144535] hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  Salin tautan
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-stone-200 bg-stone-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
