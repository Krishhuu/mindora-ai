export type TeachingModeId = 'explain' | 'solve' | 'step-by-step' | 'quiz' | 'summarise';

export interface TeachingMode {
  id: TeachingModeId;
  label: string;
  description: string;
}

export type LearningLevel = 'School' | 'College & University' | 'Independent';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface AttachmentMetadata {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  kind: 'image';
}

export interface TutorContext {
  subjectId?: string;
  topicId?: string;
  learningLevel: LearningLevel;
}

export interface TutorMessage {
  id: string;
  role: MessageRole;
  content: string;
  mode: TeachingModeId;
  timestamp: string;
  attachments?: readonly AttachmentMetadata[];
}

export interface TutorConversation {
  id: string;
  title: string;
  mode: TeachingModeId;
  context: TutorContext;
  messages: readonly TutorMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface StarterPrompt {
  id: string;
  label: string;
  mode: TeachingModeId;
  prompt: string;
}
