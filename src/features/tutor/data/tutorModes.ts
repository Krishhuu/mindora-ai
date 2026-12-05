import type { LearningLevel, StarterPrompt, TeachingMode } from '@/features/tutor/types/tutor';

export const LEARNING_LEVELS: readonly LearningLevel[] = [
  'School',
  'College & University',
  'Independent',
];

export const TEACHING_MODES: readonly TeachingMode[] = [
  {
    id: 'explain',
    label: 'Explain a concept',
    description: 'Clear explanation tailored to your level with concrete examples.',
  },
  {
    id: 'solve',
    label: 'Solve a problem',
    description: 'Work through a problem together while checking your reasoning.',
  },
  {
    id: 'step-by-step',
    label: 'Step-by-step guidance',
    description: 'Break a topic into smaller, manageable steps.',
  },
  {
    id: 'quiz',
    label: 'Quiz me',
    description: 'Check your understanding with targeted questions and hints.',
  },
  {
    id: 'summarise',
    label: 'Summarise a topic',
    description: 'Distil key ideas, formulas, and takeaways.',
  },
];

export const STARTER_PROMPTS: readonly StarterPrompt[] = [
  {
    id: 'starter-explain',
    label: 'Explain a difficult concept',
    mode: 'explain',
    prompt: 'Can you explain this concept in plain language with a simple example?',
  },
  {
    id: 'starter-problem',
    label: 'Help me understand a problem',
    mode: 'solve',
    prompt: 'I am stuck on this problem—can we walk through the reasoning step by step?',
  },
  {
    id: 'starter-steps',
    label: 'Teach me a topic step by step',
    mode: 'step-by-step',
    prompt: 'Please teach me this topic from the basics, one step at a time.',
  },
  {
    id: 'starter-quiz',
    label: 'Test my understanding',
    mode: 'quiz',
    prompt: 'Ask me a few questions to check whether I truly understand this topic.',
  },
];
