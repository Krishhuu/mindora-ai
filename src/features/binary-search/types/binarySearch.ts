export type SearchDecision = 'search-right' | 'search-left' | 'found';

export interface BinarySearchStep {
  stepNumber: number;
  low: number;
  high: number;
  mid: number;
  midValue: number;
  decision: SearchDecision;
  nextLow: number;
  nextHigh: number;
  explanation: string;
}

export interface BinarySearchTrace {
  array: readonly number[];
  target: number;
  steps: readonly BinarySearchStep[];
  found: boolean;
  foundIndex: number | null;
  inspectedCount: number;
}

export type TutorMessageSender = 'demo-tutor' | 'student';

export interface DemoTutorMessage {
  id: string;
  sender: TutorMessageSender;
  kind: 'prompt' | 'feedback' | 'hint' | 'clarification' | 'solution' | 'answer';
  content: string;
}

export interface DemoTutorLimits {
  maxTurns: number;
  maxHints: number;
  maxClarifications: number;
}
