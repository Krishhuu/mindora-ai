import { useCallback, useMemo, useState } from 'react';
import { createSpaceId } from '@/features/space/lib/spaceStorage';
import { getSubjectById, getTopicById } from '@/features/subjects/lib/searchSubjects';
import {
  loadTutorConversations,
  loadTutorDraft,
  saveTutorConversations,
  saveTutorDraft,
} from '@/features/tutor/lib/tutorStorage';
import type {
  LearningLevel,
  TeachingModeId,
  TutorContext,
  TutorConversation,
  TutorMessage,
} from '@/features/tutor/types/tutor';

interface UseTutorWorkspaceOptions {
  initialSubjectId?: string;
  initialTopicId?: string;
}

export function useTutorWorkspace({
  initialSubjectId,
  initialTopicId,
}: UseTutorWorkspaceOptions = {}) {
  const validatedInitialSubject = getSubjectById(initialSubjectId);
  const validatedInitialTopic = validatedInitialSubject
    ? getTopicById(validatedInitialSubject, initialTopicId)
    : undefined;

  const [conversations, setConversations] = useState<TutorConversation[]>(() =>
    loadTutorConversations(),
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [selectedMode, setSelectedMode] = useState<TeachingModeId>('explain');
  const [context, setContext] = useState<TutorContext>(() => ({
    subjectId: validatedInitialSubject?.id,
    topicId: validatedInitialTopic?.id,
    learningLevel: 'Independent',
  }));
  const [draft, setDraftState] = useState<string>(() => loadTutorDraft());

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId],
  );

  const setDraft = useCallback((nextDraft: string) => {
    setDraftState(nextDraft);
    saveTutorDraft(nextDraft);
  }, []);

  const updateContext = useCallback(
    (patch: Partial<TutorContext>) => {
      setContext((prev) => {
        const hasSubjectPatch = 'subjectId' in patch;
        const hasTopicPatch = 'topicId' in patch;
        const nextSubjectId = hasSubjectPatch ? patch.subjectId || undefined : prev.subjectId;
        const subject = getSubjectById(nextSubjectId);
        const nextTopicId =
          hasSubjectPatch && patch.subjectId !== prev.subjectId
            ? patch.topicId
            : hasTopicPatch
              ? patch.topicId || undefined
              : prev.topicId;
        const topic = subject ? getTopicById(subject, nextTopicId) : undefined;

        const nextContext: TutorContext = {
          learningLevel: patch.learningLevel ?? prev.learningLevel,
          subjectId: subject?.id,
          topicId: topic?.id,
        };

        if (activeConversationId) {
          const now = new Date().toISOString();
          setConversations((prevConvs) => {
            const nextConvs = prevConvs.map((conv) =>
              conv.id === activeConversationId
                ? { ...conv, context: nextContext, updatedAt: now }
                : conv,
            );
            saveTutorConversations(nextConvs);
            return nextConvs;
          });
        }

        return nextContext;
      });
    },
    [activeConversationId],
  );

  const clearContext = useCallback(() => {
    updateContext({ subjectId: undefined, topicId: undefined });
  }, [updateContext]);

  const setLearningLevel = useCallback(
    (learningLevel: LearningLevel) => {
      updateContext({ learningLevel });
    },
    [updateContext],
  );

  const selectConversation = useCallback(
    (conversationId: string) => {
      const target = conversations.find((c) => c.id === conversationId);
      if (!target) return;
      setActiveConversationId(target.id);
      setSelectedMode(target.mode);
      setContext(target.context);
    },
    [conversations],
  );

  const createConversation = useCallback(
    (customTitle?: string): TutorConversation => {
      const now = new Date().toISOString();
      const subject = getSubjectById(context.subjectId);
      const topic = subject ? getTopicById(subject, context.topicId) : undefined;
      const defaultTitle = topic
        ? topic.name
        : subject
          ? `${subject.name} session`
          : 'New study session';

      const conv: TutorConversation = {
        id: createSpaceId('conv'),
        title: customTitle?.trim() || defaultTitle,
        mode: selectedMode,
        context,
        messages: [],
        createdAt: now,
        updatedAt: now,
      };

      setConversations((prev) => {
        const next = [conv, ...prev];
        saveTutorConversations(next);
        return next;
      });
      setActiveConversationId(conv.id);
      return conv;
    },
    [context, selectedMode],
  );

  const renameConversation = useCallback((conversationId: string, newTitle: string) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    setConversations((prev) => {
      const next = prev.map((conv) =>
        conv.id === conversationId ? { ...conv, title: trimmed, updatedAt: now } : conv,
      );
      saveTutorConversations(next);
      return next;
    });
  }, []);

  const deleteConversation = useCallback((conversationId: string) => {
    setConversations((prev) => {
      const next = prev.filter((conv) => conv.id !== conversationId);
      saveTutorConversations(next);
      return next;
    });
    setActiveConversationId((prevId) => (prevId === conversationId ? null : prevId));
  }, []);

  const sendMessage = useCallback(
    (
      rawContent: string,
    ):
      | {
          ok: true;
          message: TutorMessage;
          conversationId: string;
          history: Array<{ role: 'user' | 'assistant'; content: string }>;
        }
      | { ok: false; error: string } => {
      const trimmed = rawContent.trim();
      if (!trimmed) {
        return { ok: false, error: 'Please enter a question or message before sending.' };
      }

      const now = new Date().toISOString();
      const message: TutorMessage = {
        id: createSpaceId('msg'),
        role: 'user',
        content: trimmed,
        mode: selectedMode,
        timestamp: now,
      };

      const existingConv = activeConversationId
        ? conversations.find((c) => c.id === activeConversationId)
        : undefined;

      const history = existingConv
        ? existingConv.messages
            .filter(
              (m): m is TutorMessage & { role: 'user' | 'assistant' } =>
                m.role === 'user' || m.role === 'assistant',
            )
            .map((m) => ({ role: m.role, content: m.content }))
        : [];

      let targetConversationId: string;

      if (existingConv) {
        targetConversationId = existingConv.id;
        setConversations((prev) => {
          const next = prev.map((conv) =>
            conv.id === existingConv.id
              ? {
                  ...conv,
                  mode: selectedMode,
                  context,
                  messages: [...conv.messages, message],
                  updatedAt: now,
                }
              : conv,
          );
          saveTutorConversations(next);
          return next;
        });
      } else {
        const subject = getSubjectById(context.subjectId);
        const topic = subject ? getTopicById(subject, context.topicId) : undefined;
        const autoTitle =
          topic?.name ?? (trimmed.length > 42 ? `${trimmed.slice(0, 42)}…` : trimmed);

        const newConv: TutorConversation = {
          id: createSpaceId('conv'),
          title: autoTitle,
          mode: selectedMode,
          context,
          messages: [message],
          createdAt: now,
          updatedAt: now,
        };
        targetConversationId = newConv.id;
        setConversations((prev) => {
          const next = [newConv, ...prev];
          saveTutorConversations(next);
          return next;
        });
        setActiveConversationId(newConv.id);
      }

      setDraft('');
      return { ok: true, message, conversationId: targetConversationId, history };
    },
    [activeConversationId, context, conversations, selectedMode, setDraft],
  );

  const appendAssistantMessage = useCallback(
    (conversationId: string, content: string, mode: TeachingModeId): TutorMessage => {
      const now = new Date().toISOString();
      const assistantMessage: TutorMessage = {
        id: createSpaceId('msg'),
        role: 'assistant',
        content,
        mode,
        timestamp: now,
      };

      setConversations((prev) => {
        const next = prev.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                messages: [...conv.messages, assistantMessage],
                updatedAt: now,
              }
            : conv,
        );
        saveTutorConversations(next);
        return next;
      });

      return assistantMessage;
    },
    [],
  );

  return {
    conversations,
    activeConversation,
    activeConversationId,
    selectedMode,
    setSelectedMode,
    context,
    updateContext,
    clearContext,
    setLearningLevel,
    draft,
    setDraft,
    selectConversation,
    createConversation,
    renameConversation,
    deleteConversation,
    sendMessage,
    appendAssistantMessage,
    startNewThread: () => setActiveConversationId(null),
  };
}
