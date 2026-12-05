import { BookMarked, FileText, Info, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConversationSidebar } from '@/features/tutor/components/ConversationSidebar';
import { MessageComposer } from '@/features/tutor/components/MessageComposer';
import { TeachingModeSelector } from '@/features/tutor/components/TeachingModeSelector';
import { TutorContextBar } from '@/features/tutor/components/TutorContextBar';
import { TutorWelcome } from '@/features/tutor/components/TutorWelcome';
import { TEACHING_MODES } from '@/features/tutor/data/tutorModes';
import { useTutorWorkspace } from '@/features/tutor/hooks/useTutorWorkspace';
import {
  saveAssistantMessageAsExplanation,
  saveTutorMessageAsNote,
} from '@/features/tutor/lib/tutorLearningSpaceBridge';
import type { StarterPrompt, TutorMessage } from '@/features/tutor/types/tutor';

export function TutorPage() {
  const [searchParams] = useSearchParams();
  const subjectParam = searchParams.get('subject') ?? undefined;
  const topicParam = searchParams.get('topic') ?? undefined;

  const {
    conversations,
    activeConversation,
    activeConversationId,
    selectedMode,
    setSelectedMode,
    context,
    updateContext,
    clearContext,
    draft,
    setDraft,
    selectConversation,
    createConversation,
    renameConversation,
    deleteConversation,
    sendMessage,
    startNewThread,
  } = useTutorWorkspace({
    initialSubjectId: subjectParam,
    initialTopicId: topicParam,
  });

  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSelectStarter = (starter: StarterPrompt) => {
    setSelectedMode(starter.mode);
    setDraft(starter.prompt);
  };

  const handleSaveAsNote = (message: TutorMessage) => {
    const note = saveTutorMessageAsNote(message, context);
    setSavedNotice(`Saved "${note.title}" to My Notes.`);
  };

  const handleSaveExplanation = (message: TutorMessage) => {
    const exp = saveAssistantMessageAsExplanation(message, context);
    setSavedNotice(`Saved "${exp.title}" to Saved Explanations.`);
  };

  const activeMessages = activeConversation?.messages ?? [];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              AI Tutor
            </h1>
            <Badge tone="neutral">
              <MessageSquare className="h-3 w-3" aria-hidden="true" />
              <span>AI gateway not yet connected</span>
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-text-muted">
            Structured teaching workspace for guided explanations, problem solving, and revision.
            Conversations are stored locally on this device.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ConversationSidebar
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelect={selectConversation}
            onNewConversation={() => {
              createConversation();
              setSavedNotice(null);
            }}
            onRename={renameConversation}
            onDelete={deleteConversation}
          />
        </div>

        <div className="space-y-4 lg:col-span-8">
          <TutorContextBar
            context={context}
            onUpdateContext={updateContext}
            onClearContext={clearContext}
          />

          <Card className="space-y-2 p-4">
            <div className="text-xs font-medium text-text-muted">Teaching mode</div>
            <TeachingModeSelector selectedMode={selectedMode} onSelectMode={setSelectedMode} />
          </Card>

          {savedNotice ? (
            <p role="status" className="text-xs font-medium text-accent">
              {savedNotice}
            </p>
          ) : null}

          {activeMessages.length > 0 ? (
            <div className="space-y-3" aria-label="Conversation messages">
              {activeMessages.map((msg) => {
                const modeLabel = TEACHING_MODES.find((m) => m.id === msg.mode)?.label ?? msg.mode;
                return (
                  <Card key={msg.id} className="space-y-2.5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge tone={msg.role === 'user' ? 'accent' : 'neutral'}>
                          {msg.role === 'user' ? 'You' : 'Tutor'}
                        </Badge>
                        <Badge tone="neutral">{modeLabel}</Badge>
                      </div>
                      <span className="text-[11px] text-text-muted">
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-text">
                      {msg.content}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-2">
                      <Button variant="ghost" size="sm" onClick={() => handleSaveAsNote(msg)}>
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Save as note</span>
                      </Button>

                      {msg.role === 'assistant' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSaveExplanation(msg)}
                        >
                          <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Save explanation</span>
                        </Button>
                      ) : null}
                    </div>
                  </Card>
                );
              })}

              <Card className="flex items-start gap-3 border-accent/30 bg-surface p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <div className="space-y-1 text-xs leading-relaxed text-text-muted">
                  <p className="font-medium text-text">Live AI responses are unavailable</p>
                  <p>
                    Your message has been saved to this local conversation. Server-side AI gateway
                    integration is scheduled for the backend phase—no simulated responses are
                    generated here.
                  </p>
                  <button
                    type="button"
                    onClick={startNewThread}
                    className="font-medium text-accent hover:opacity-80"
                  >
                    Return to welcome screen
                  </button>
                </div>
              </Card>
            </div>
          ) : (
            <TutorWelcome onSelectPrompt={handleSelectStarter} />
          )}

          <MessageComposer
            draft={draft}
            onDraftChange={setDraft}
            onSend={(content) => {
              setSavedNotice(null);
              return sendMessage(content);
            }}
          />
        </div>
      </div>
    </div>
  );
}
