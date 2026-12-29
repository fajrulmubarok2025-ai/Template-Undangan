import { useEffect, useState } from 'react';
import { Lock, Delete, ShieldCheck } from 'lucide-react';

const PIN_STORAGE_KEY = 'naskah_app_pin_config';

export interface PinConfig {
  salt: string;
  hash: string;
  length: number;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

function generateSalt(): string {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

export function loadPinConfig(): PinConfig | null {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PinConfig>;
    if (
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      typeof parsed.length === 'number' &&
      parsed.length >= 4 &&
      parsed.length <= 6
    ) {
      return { salt: parsed.salt, hash: parsed.hash, length: parsed.length };
    }
    return null;
  } catch {
    return null;
  }
}

export function isPinLockEnabled(): boolean {
  return loadPinConfig() !== null;
}

export async function savePin(pin: string): Promise<PinConfig> {
  const salt = generateSalt();
  const hash = await sha256Hex(`${salt}:${pin}`);
  const cfg: PinConfig = { salt, hash, length: pin.length };
  localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(cfg));
  return cfg;
}

export async function verifyPin(pin: string, config?: PinConfig | null): Promise<boolean> {
  const cfg = config || loadPinConfig();
  if (!cfg) return true;
  const computed = await sha256Hex(`${cfg.salt}:${pin}`);
  return computed === cfg.hash;
}

export function clearPin(): void {
  localStorage.removeItem(PIN_STORAGE_KEY);
}

interface PinLockGateProps {
  onUnlocked: () => void;
}

export function PinLockGate({ onUnlocked }: PinLockGateProps) {
  const config = loadPinConfig();
  const targetLen = config?.length || 4;
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const attemptUnlock = async (nextDigits: string) => {
    setChecking(true);
    setError('');
    try {
      const ok = await verifyPin(nextDigits, config);
      if (ok) {
        onUnlocked();
      } else {
        setError('PIN salah. Silakan coba lagi.');
        setDigits('');
      }
    } finally {
      setChecking(false);
    }
  };

  const pushDigit = (d: string) => {
    if (checking || digits.length >= targetLen) return;
    const next = digits + d;
    setDigits(next);
    setError('');
    if (next.length === targetLen) {
      void attemptUnlock(next);
    }
  };

  const popDigit = () => {
    if (checking) return;
    setDigits((prev) => prev.slice(0, -1));
    setError('');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        popDigit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!config) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#F4F3EF] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Kunci PIN Aplikasi Naskah"
    >
      <div className="w-full max-w-xs bg-white border border-stone-200 rounded-2xl shadow-[0_18px_50px_rgba(20,69,53,0.12)] px-6 py-8 text-center space-y-6">
        <div className="flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-[#144535] text-[#E5CFA0] flex items-center justify-center shadow-sm">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#144535] tracking-tight">Naskah</h1>
          <p className="text-xs text-stone-500">
            Masukkan PIN {targetLen} digit untuk membuka aplikasi
          </p>
        </div>

        {/* PIN dots */}
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-3">
            {Array.from({ length: targetLen }).map((_, i) => (
              <span
                key={i}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                  i < digits.length
                    ? 'bg-[#144535] border-[#144535] scale-110'
                    : 'bg-transparent border-stone-300'
                }`}
              />
            ))}
          </div>
          <p className="h-4 text-[11px] font-medium text-red-600">{error}</p>
        </div>

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              disabled={checking}
              onClick={() => pushDigit(d)}
              className="h-12 rounded-xl bg-[#FAF9F6] border border-stone-200 text-base font-semibold text-stone-900 hover:bg-[#ECF2EE] hover:border-[#144535]/40 active:scale-95 transition-all tabular-nums"
            >
              {d}
            </button>
          ))}
          <div className="h-12 flex items-center justify-center text-stone-300">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <button
            type="button"
            disabled={checking}
            onClick={() => pushDigit('0')}
            className="h-12 rounded-xl bg-[#FAF9F6] border border-stone-200 text-base font-semibold text-stone-900 hover:bg-[#ECF2EE] hover:border-[#144535]/40 active:scale-95 transition-all tabular-nums"
          >
            0
          </button>
          <button
            type="button"
            disabled={checking || digits.length === 0}
            onClick={popDigit}
            className="h-12 rounded-xl bg-[#FAF9F6] border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 flex items-center justify-center transition-all"
            aria-label="Hapus digit"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
