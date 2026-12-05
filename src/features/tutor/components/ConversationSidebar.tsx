import { MessageSquarePlus, Pencil, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import type { TutorConversation } from '@/features/tutor/types/tutor';

interface ConversationSidebarProps {
  conversations: readonly TutorConversation[];
  activeConversationId: string | null;
  onSelect: (id: string) => void;
  onNewConversation: () => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export function ConversationSidebar({
  conversations,
  activeConversationId,
  onSelect,
  onNewConversation,
  onRename,
  onDelete,
}: ConversationSidebarProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleRenameSubmit = (event: FormEvent, id: string) => {
    event.preventDefault();
    if (!renameValue.trim()) return;
    onRename(id, renameValue);
    setRenamingId(null);
    setRenameValue('');
  };

  return (
    <aside
      aria-label="Tutor conversations"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-surface-elevated p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-text">Conversations</h2>
        <Button variant="secondary" size="sm" onClick={onNewConversation}>
          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New</span>
        </Button>
      </div>

      {conversations.length > 0 ? (
        <ul className="space-y-1.5">
          {conversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            const isRenaming = renamingId === conv.id;
            const isConfirmingDelete = confirmDeleteId === conv.id;

            return (
              <li
                key={conv.id}
                className={`rounded-xl border p-2 transition-colors ${
                  isActive
                    ? 'border-accent/40 bg-accent-soft/50'
                    : 'border-transparent bg-surface/60 hover:bg-surface'
                }`}
              >
                {isRenaming ? (
                  <form
                    onSubmit={(e) => handleRenameSubmit(e, conv.id)}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      aria-label="Rename conversation"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      className="min-w-0 flex-1 rounded-lg border border-border bg-surface-elevated px-2 py-1 text-xs text-text"
                    />
                    <Button type="submit" variant="primary" size="sm">
                      Save
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setRenamingId(null)}>
                      Cancel
                    </Button>
                  </form>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelect(conv.id)}
                      aria-current={isActive ? 'true' : undefined}
                      className="min-w-0 flex-1 truncate text-left text-xs font-medium text-text hover:text-accent"
                    >
                      {conv.title}
                    </button>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        aria-label={`Rename ${conv.title}`}
                        onClick={() => {
                          setRenamingId(conv.id);
                          setRenameValue(conv.title);
                        }}
                        className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                      </button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              onDelete(conv.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            Confirm
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${conv.title}`}
                          onClick={() => setConfirmDeleteId(conv.id)}
                          className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs leading-relaxed text-text-muted">
          No saved conversations yet. Send a message or click New to start a local thread.
        </p>
      )}
    </aside>
  );
}
