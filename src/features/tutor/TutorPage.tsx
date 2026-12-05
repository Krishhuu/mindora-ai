import { AlertCircle, BookMarked, FileText, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getSubjectById, getTopicById } from '@/features/subjects/lib/searchSubjects';
import { ConversationSidebar } from '@/features/tutor/components/ConversationSidebar';
import { MarkdownMessage } from '@/features/tutor/components/MarkdownMessage';
import { MessageComposer } from '@/features/tutor/components/MessageComposer';
import { TeachingModeSelector } from '@/features/tutor/components/TeachingModeSelector';
import { TutorContextBar } from '@/features/tutor/components/TutorContextBar';
import { TutorWelcome } from '@/features/tutor/components/TutorWelcome';
import { TEACHING_MODES } from '@/features/tutor/data/tutorModes';
import { useTutorWorkspace } from '@/features/tutor/hooks/useTutorWorkspace';
import {
  requestGeneralTutorReply,
  type GeneralTutorApiHistoryTurn,
} from '@/features/tutor/lib/generalTutorApi';
import {
  saveAssistantMessageAsExplanation,
  saveTutorMessageAsNote,
} from '@/features/tutor/lib/tutorLearningSpaceBridge';
import type { StarterPrompt, TeachingModeId, TutorMessage } from '@/features/tutor/types/tutor';

interface PendingRetryRequest {
  conversationId: string;
  message: string;
  mode: TeachingModeId;
  history: readonly GeneralTutorApiHistoryTurn[];
}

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
    appendAssistantMessage,
  } = useTutorWorkspace({
    initialSubjectId: subjectParam,
    initialTopicId: topicParam,
  });

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [failedRequest, setFailedRequest] = useState<PendingRetryRequest | null>(null);
  const inFlightRef = useRef(false);

  const selectedSubject = getSubjectById(context.subjectId);
  const selectedTopic = selectedSubject
    ? getTopicById(selectedSubject, context.topicId)
    : undefined;

  const dispatchTutorRequest = async (params: PendingRetryRequest) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setIsGenerating(true);
    setAiError(null);
    setFailedRequest(null);

    try {
      const result = await requestGeneralTutorReply({
        message: params.message,
        mode: params.mode,
        context: {
          learningLevel: context.learningLevel,
          ...(selectedSubject ? { subjectName: selectedSubject.name } : {}),
          ...(selectedTopic ? { topicName: selectedTopic.name } : {}),
        },
        history: params.history,
      });

      appendAssistantMessage(params.conversationId, result.reply, result.mode);
    } catch (error) {
      setAiError(
        error instanceof Error ? error.message : 'Unable to reach the Gemini AI tutor right now.',
      );
      setFailedRequest(params);
    } finally {
      inFlightRef.current = false;
      setIsGenerating(false);
    }
  };

  const handleSend = (rawContent: string): { ok: true } | { ok: false; error: string } => {
    if (inFlightRef.current) {
      return { ok: false, error: 'Please wait for the current AI response to finish.' };
    }

    const result = sendMessage(rawContent);
    if (!result.ok) {
      return result;
    }

    void dispatchTutorRequest({
      conversationId: result.conversationId,
      message: result.message.content,
      mode: result.message.mode,
      history: result.history,
    });

    return { ok: true };
  };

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
            <Badge tone="accent">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Live Gemini AI</span>
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-text-muted">
            Structured teaching workspace for guided explanations, problem solving, quizzes, and
            revision. Conversations are saved locally on this device.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ConversationSidebar
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelect={(id) => {
              selectConversation(id);
              setAiError(null);
              setFailedRequest(null);
            }}
            onNewConversation={() => {
              createConversation();
              setSavedNotice(null);
              setAiError(null);
              setFailedRequest(null);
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
                          {msg.role === 'user' ? 'You' : 'Gemini Tutor'}
                        </Badge>
                        <Badge tone="neutral">{modeLabel}</Badge>
                      </div>
                      <span className="text-[11px] text-text-muted">
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    {msg.role === 'assistant' ? (
                      <MarkdownMessage content={msg.content} />
                    ) : (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-text">
                        {msg.content}
                      </p>
                    )}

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

              {isGenerating ? (
                <Card
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-2.5 border-border bg-surface p-4 text-xs text-text-muted"
                >
                  <Loader2 className="h-4 w-4 animate-spin text-accent" aria-hidden="true" />
                  <span>Thinking with Gemini...</span>
                </Card>
              ) : null}

              {aiError ? (
                <Card
                  role="alert"
                  className="flex flex-wrap items-start justify-between gap-3 border-accent/40 bg-accent-soft/30 p-4"
                >
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed text-text">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{aiError}</span>
                  </div>
                  {failedRequest ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isGenerating}
                      onClick={() => void dispatchTutorRequest(failedRequest)}
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry</span>
                    </Button>
                  ) : null}
                </Card>
              ) : null}
            </div>
          ) : (
            <TutorWelcome onSelectPrompt={handleSelectStarter} />
          )}

          <MessageComposer
            draft={draft}
            onDraftChange={setDraft}
            onSend={handleSend}
            disabled={isGenerating}
          />
        </div>
      </div>
    </div>
  );
}
