import { useState } from 'react';
import { X, Link2, Check, Send, Trash2, Users } from 'lucide-react';
import type { DocumentComment, NaskahDocument, PresenceEntry } from '../types';

interface CollaborationPanelProps {
  open: boolean;
  docData: NaskahDocument;
  isSignedIn: boolean;
  currentUid?: string;
  isOwner: boolean;
  presence: PresenceEntry[];
  comments: DocumentComment[];
  onClose: () => void;
  onToggleShare: (enabled: boolean) => Promise<void>;
  onAddComment: (text: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
  onSignIn: () => void;
}

export function CollaborationPanel({
  open,
  docData,
  isSignedIn,
  currentUid,
  isOwner,
  presence,
  comments,
  onClose,
  onToggleShare,
  onAddComment,
  onDeleteComment,
  onSignIn,
}: CollaborationPanelProps) {
  const [commentText, setCommentText] = useState('');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const shareUrl = `${window.location.origin}${window.location.pathname}?doc=${docData.id}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmitComment = async () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    await onAddComment(trimmed);
    setCommentText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
      <div className="bg-white w-full max-w-md h-full border-l border-stone-200 flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
          <div>
            <h2 className="font-serif text-xl font-semibold text-stone-900">
              Kolaborasi Real-Time
            </h2>
            <p className="text-xs text-stone-500 truncate max-w-[260px]">
              {docData.title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isSignedIn ? (
          <div className="p-8 text-center space-y-4 my-auto">
            <Users className="w-10 h-10 text-stone-300 mx-auto" />
            <p className="text-sm text-stone-600 leading-relaxed">
              Masuk dengan Google terlebih dahulu untuk mengaktifkan pengeditan bersama secara real-time, tautan berbagi, dan komentar dokumen.
            </p>
            <button
              onClick={onSignIn}
              className="px-5 py-2.5 text-sm font-medium bg-[#144535] text-white rounded-lg hover:bg-[#0E3226]"
            >
              Masuk dengan Google
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Share Link & Presence Section */}
            <div className="p-5 space-y-4 border-b border-stone-200">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-stone-900">
                    Izinkan Kolaborator via Tautan
                  </p>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Siapa pun yang login dengan tautan ini dapat ikut mengedit.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={docData.shareEnabled}
                  disabled={!isOwner}
                  onChange={(e) => onToggleShare(e.target.checked)}
                  className="w-4 h-4 rounded border-stone-300 text-[#144535] focus:ring-[#144535] disabled:opacity-50"
                />
              </div>

              {docData.shareEnabled && (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 px-3 py-2 text-xs font-mono bg-[#FAF9F6] border border-stone-200 rounded-lg text-stone-600"
                  />
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-stone-900 text-white rounded-lg hover:bg-stone-800 whitespace-nowrap"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                    {copied ? 'Disalin' : 'Salin'}
                  </button>
                </div>
              )}

              <div className="space-y-2 pt-2">
                <p className="text-xs font-medium text-stone-600">
                  Aktif Sekarang ({presence.length})
                </p>
                {presence.length === 0 ? (
                  <p className="text-xs text-stone-400">
                    Hanya Anda yang sedang membuka dokumen ini.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {presence.map((p) => (
                      <div
                        key={p.uid}
                        className="inline-flex items-center gap-2 text-xs text-stone-700 bg-[#FAF9F6] border border-stone-200 rounded-lg px-2.5 py-1.5"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: p.color }}
                        />
                        <span className="font-medium truncate max-w-[140px]">
                          {p.displayName}
                          {p.uid === currentUid ? ' (Anda)' : ''}
                        </span>
                        {p.activeField && (
                          <span className="text-[10px] text-stone-400">· {p.activeField}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Real-time Comments Feed */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 studio-scroll">
              <p className="text-xs font-semibold text-stone-900">
                Catatan &amp; Komentar ({comments.length})
              </p>
              {comments.length === 0 ? (
                <p className="text-xs text-stone-400 py-6 text-center">
                  Belum ada catatan revisi untuk dokumen ini.
                </p>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="bg-[#FAF9F6] border border-stone-200/80 rounded-lg p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-stone-900">
                        {c.authorName}
                      </span>
                      <div className="flex items-center gap-2">
                        {c.createdAtMs && (
                          <span className="text-[10px] text-stone-400 tabular-nums">
                            {new Date(c.createdAtMs).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                        {c.authorUid === currentUid && (
                          <button
                            onClick={() => onDeleteComment(c.id)}
                            className="text-stone-400 hover:text-red-600"
                            aria-label="Hapus komentar"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap">
                      {c.text}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Comment Composer */}
            <div className="p-4 border-t border-stone-200 flex items-center gap-2 bg-[#FAF9F6]">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmitComment();
                }}
                placeholder="Tulis catatan atau revisi..."
                className="flex-1 px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#144535]"
              />
              <button
                onClick={handleSubmitComment}
                disabled={!commentText.trim()}
                className="p-2 bg-[#144535] text-white rounded-lg hover:bg-[#0E3226] disabled:opacity-40 transition-colors"
                aria-label="Kirim komentar"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
