import { X, CheckCheck, Bell, FileText, Users, Send, Hash } from 'lucide-react';
import type { SmartNotification, NotificationType } from '../types';

interface NotificationDrawerProps {
  open: boolean;
  notifications: SmartNotification[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSelectNotification: (n: SmartNotification) => void;
}

function renderIcon(type: NotificationType) {
  switch (type) {
    case 'collab':
      return <Users className="w-4 h-4 text-[#144535]" />;
    case 'number':
      return <Hash className="w-4 h-4 text-[#8A6525]" />;
    case 'bulk':
      return <Send className="w-4 h-4 text-emerald-700" />;
    case 'export':
      return <FileText className="w-4 h-4 text-blue-800" />;
    default:
      return <Bell className="w-4 h-4 text-stone-500" />;
  }
}

export function NotificationDrawer({
  open,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onSelectNotification,
}: NotificationDrawerProps) {
  if (!open) return null;
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px] animate-modal-backdrop"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-sm h-full border-l border-stone-200 shadow-2xl flex flex-col animate-drawer-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
          <div>
            <h2 className="font-serif text-xl font-semibold text-stone-900">
              Notifikasi Pintar
            </h2>
            <p className="text-xs text-stone-500">
              {unreadCount > 0 ? `${unreadCount} belum dibaca` : 'Semua sudah dibaca'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#144535] hover:underline pressable"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Baca semua
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100 pressable"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-stone-100 studio-scroll">
          {notifications.length === 0 ? (
            <div className="px-6 py-16 flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#ECF2EE] text-[#144535] flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-stone-800">Belum ada notifikasi</p>
                <p className="text-xs text-stone-500 max-w-[220px] leading-relaxed">
                  Riwayat simpan, ekspor PDF/PNG, dan pencatatan agenda akan tampil di sini.
                </p>
              </div>
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  if (!n.isRead) onMarkRead(n.id);
                  onSelectNotification(n);
                }}
                className={`w-full text-left px-5 py-4 flex items-start gap-3 transition-colors hover:bg-stone-50 ${
                  !n.isRead ? 'bg-[#ECF2EE]/45' : ''
                }`}
              >
                <div className="mt-0.5 shrink-0">{renderIcon(n.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className={`text-xs ${!n.isRead ? 'font-semibold text-stone-900' : 'font-medium text-stone-700'} truncate`}>
                      {n.title}
                    </p>
                    {n.createdAtMs && (
                      <span className="text-[10px] text-stone-400 shrink-0 tabular-nums">
                        {new Date(n.createdAtMs).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed mt-1">{n.message}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
