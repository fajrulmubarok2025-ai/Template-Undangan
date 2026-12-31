import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { X, Eraser, Upload, PenTool, Type, Check } from 'lucide-react';
import { compressImageFile, renderTypedSignature } from '../lib/imageUtils';

interface SignaturePadModalProps {
  open: boolean;
  defaultName: string;
  currentSignature?: string;
  onClose: () => void;
  onSave: (dataUrl: string) => void;
}

export function SignaturePadModal({
  open,
  defaultName,
  currentSignature,
  onClose,
  onSave,
}: SignaturePadModalProps) {
  const [tab, setTab] = useState<'draw' | 'type' | 'upload'>('draw');
  const [inkColor, setInkColor] = useState('#1A1816');
  const [typedName, setTypedName] = useState(defaultName || '');
  const [uploadedUrl, setUploadedUrl] = useState(currentSignature || '');
  const [hasDrawn, setHasDrawn] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (open) {
      setTypedName(defaultName || '');
      setUploadedUrl(currentSignature || '');
      setHasDrawn(false);
    }
  }, [open, defaultName, currentSignature]);

  if (!open) return null;

  const getPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startStroke = (clientX: number, clientY: number) => {
    drawingRef.current = true;
    lastPointRef.current = getPoint(clientX, clientY);
    setHasDrawn(true);
  };

  const moveStroke = (clientX: number, clientY: number) => {
    if (!drawingRef.current || !lastPointRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const next = getPoint(clientX, clientY);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    lastPointRef.current = next;
  };

  const endStroke = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 420, true);
      setUploadedUrl(dataUrl);
    } catch {
      // ignore invalid file
    }
  };

  const handleApply = () => {
    if (tab === 'draw' && canvasRef.current && hasDrawn) {
      onSave(canvasRef.current.toDataURL('image/png'));
      onClose();
      return;
    }
    if (tab === 'type' && typedName.trim()) {
      onSave(renderTypedSignature(typedName.trim(), inkColor));
      onClose();
      return;
    }
    if (tab === 'upload' && uploadedUrl) {
      onSave(uploadedUrl);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-modal-backdrop"
      onClick={onClose}
    >
      <div
        className="bg-white border border-stone-200 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl animate-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <h2 className="font-serif text-2xl font-semibold text-stone-900">
            Tanda Tangan Digital
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
            <button
              onClick={() => setTab('draw')}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'draw' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              Goreskan
            </button>
            <button
              onClick={() => setTab('type')}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'type' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              Kaligrafi Nama
            </button>
            <button
              onClick={() => setTab('upload')}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'upload' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Unggah PNG
            </button>
          </div>

          {tab !== 'upload' && (
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-600">Warna Tinta</span>
              <div className="flex items-center gap-2">
                {['#1A1816', '#1E3A8A', '#144535'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setInkColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      inkColor === c ? 'border-stone-900 scale-110' : 'border-transparent'
                    }`}
                    aria-label={`Pilih tinta ${c}`}
                  />
                ))}
              </div>
            </div>
          )}

          {tab === 'draw' && (
            <div className="space-y-2">
              <div className="relative bg-[#FAF9F6] border border-stone-300 rounded-lg overflow-hidden touch-none">
                <canvas
                  ref={canvasRef}
                  width={560}
                  height={200}
                  className="w-full h-44 cursor-crosshair block"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    startStroke(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => moveStroke(e.clientX, e.clientY)}
                  onPointerUp={endStroke}
                  onPointerLeave={endStroke}
                />
                {!hasDrawn && (
                  <span className="absolute inset-0 flex items-center justify-center text-xs text-stone-400 pointer-events-none select-none">
                    Goreskan tanda tangan Anda di area ini
                  </span>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Bersihkan Kanvas
                </button>
              </div>
            </div>
          )}

          {tab === 'type' && (
            <div className="space-y-3">
              <input
                type="text"
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                placeholder="Ketik nama penandatangan..."
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#144535]/20 focus:border-[#144535]"
              />
              <div className="h-32 bg-[#FAF9F6] border border-stone-200 rounded-lg flex flex-col items-center justify-center px-4">
                <span
                  style={{ color: inkColor }}
                  className="font-serif italic font-semibold text-4xl tracking-tight text-center leading-tight"
                >
                  {typedName || 'Nama Anda'}
                </span>
                <div
                  style={{ backgroundColor: inkColor }}
                  className="w-48 h-[1.5px] mt-2 opacity-70"
                />
              </div>
            </div>
          )}

          {tab === 'upload' && (
            <div className="space-y-3">
              <label className="flex flex-col items-center justify-center h-36 bg-[#FAF9F6] border border-dashed border-stone-300 rounded-lg cursor-pointer hover:bg-stone-100/70 transition-colors p-4 text-center">
                <Upload className="w-5 h-5 text-stone-500 mb-2" />
                <span className="text-sm font-medium text-stone-800">
                  Pilih gambar tanda tangan (PNG transparan disarankan)
                </span>
                <span className="text-xs text-stone-500 mt-1">
                  Otomatis dioptimalkan agar ringan untuk penyimpanan perangkat
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              {uploadedUrl && (
                <div className="bg-white border border-stone-200 rounded-lg p-3 flex items-center justify-center">
                  <img
                    src={uploadedUrl}
                    alt="Pratinjau tanda tangan"
                    className="max-h-24 object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#FAF9F6] border-t border-stone-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-stone-700 hover:text-stone-900 rounded-lg hover:bg-stone-200/60 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleApply}
            disabled={
              (tab === 'draw' && !hasDrawn) ||
              (tab === 'type' && !typedName.trim()) ||
              (tab === 'upload' && !uploadedUrl)
            }
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Check className="w-4 h-4" />
            Terapkan Tanda Tangan
          </button>
        </div>
      </div>
    </div>
  );
}
