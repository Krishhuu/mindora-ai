import { Binary } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { ArrayVisualiser } from '@/features/binary-search/components/ArrayVisualiser';
import { BinarySearchModeTabs } from '@/features/binary-search/components/BinarySearchModeTabs';
import { GuidedDemoTutor } from '@/features/binary-search/components/GuidedDemoTutor';
import { LiveGeminiTutor } from '@/features/binary-search/components/LiveGeminiTutor';
import {
  DEFAULT_BINARY_SEARCH_ARRAY,
  DEFAULT_BINARY_SEARCH_TARGET,
  computeBinarySearchTrace,
} from '@/features/binary-search/lib/binarySearch';
import {
  DECISION_LABELS,
  DEMO_TUTOR_LIMITS,
  formatWorkedSolution,
  getMistakeGuidance,
  getStepClarification,
  getStepHint,
  getStepPrompt,
} from '@/features/binary-search/lib/demoTutor';
import {
  LIVE_TUTOR_LIMITS,
  applyAssessmentToRun,
  applyEmptySubmissionToRun,
  applyShowSolutionToRun,
  createInitialLiveRunState,
  type LiveTutorRunState,
} from '@/features/binary-search/lib/liveTutorState';
import { requestBinarySearchTutorReply } from '@/features/binary-search/lib/tutorApi';
import type { DemoTutorMessage, SearchDecision } from '@/features/binary-search/types/binarySearch';

export function BinarySearchTutorPage() {
  const trace = useMemo(
    () => computeBinarySearchTrace(DEFAULT_BINARY_SEARCH_ARRAY, DEFAULT_BINARY_SEARCH_TARGET),
    [],
  );

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [solvedStepIndices, setSolvedStepIndices] = useState<number[]>([]);
  const [turnsUsed, setTurnsUsed] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [clarificationsUsed, setClarificationsUsed] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [tutorMode, setTutorMode] = useState<'demo' | 'live-ai'>('demo');
  const [liveRun, setLiveRun] = useState<LiveTutorRunState>(() => createInitialLiveRunState());
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const liveInFlightRef = useRef(false);

  const [messages, setMessages] = useState<DemoTutorMessage[]>(() => {
    const firstStep = trace.steps[0];
    return firstStep
      ? [
          {
            id: 'init-prompt',
            sender: 'demo-tutor',
            kind: 'prompt',
            content: getStepPrompt(firstStep, trace.target),
          },
        ]
      : [];
  });

  const navigateToStep = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(trace.steps.length - 1, nextIndex));
      if (clamped === currentStepIndex) return;

      const targetStep = trace.steps[clamped];
      setCurrentStepIndex(clamped);

      if (!targetStep) return;

      if (targetStep.decision === 'found') {
        setIsComplete(true);
        setMessages((prev) => [
          ...prev,
          {
            id: `nav-found-${Date.now()}`,
            sender: 'demo-tutor',
            kind: 'solution',
            content: `${getStepPrompt(targetStep, trace.target)}\n\n${formatWorkedSolution(trace)}`,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `nav-step-${Date.now()}`,
            sender: 'demo-tutor',
            kind: 'prompt',
            content: getStepPrompt(targetStep, trace.target),
          },
        ]);
      }
    },
    [currentStepIndex, trace],
  );

  const handleReset = useCallback(() => {
    const firstStep = trace.steps[0];
    setCurrentStepIndex(0);
    setSolvedStepIndices([]);
    setTurnsUsed(0);
    setHintsUsed(0);
    setClarificationsUsed(0);
    setIsComplete(false);
    setMessages(
      firstStep
        ? [
            {
              id: `reset-${Date.now()}`,
              sender: 'demo-tutor',
              kind: 'prompt',
              content: getStepPrompt(firstStep, trace.target),
            },
          ]
        : [],
    );
  }, [trace]);

  const handleSelectDecision = useCallback(
    (decision: SearchDecision) => {
      const step = trace.steps[currentStepIndex];
      if (
        !step ||
        isComplete ||
        step.decision === 'found' ||
        solvedStepIndices.includes(currentStepIndex) ||
        turnsUsed >= DEMO_TUTOR_LIMITS.maxTurns
      ) {
        return;
      }

      const nextTurnsUsed = turnsUsed + 1;
      setTurnsUsed(nextTurnsUsed);

      const studentMsg: DemoTutorMessage = {
        id: `stu-${Date.now()}-${nextTurnsUsed}`,
        sender: 'student',
        kind: 'answer',
        content: DECISION_LABELS[decision],
      };

      if (decision === step.decision) {
        setSolvedStepIndices((prev) =>
          prev.includes(currentStepIndex) ? prev : [...prev, currentStepIndex],
        );

        const nextIndex = Math.min(trace.steps.length - 1, currentStepIndex + 1);
        const nextStep = trace.steps[nextIndex]!;
        setCurrentStepIndex(nextIndex);

        if (nextStep.decision === 'found') {
          setIsComplete(true);
          setMessages((prev) => [
            ...prev,
            studentMsg,
            {
              id: `fb-${Date.now()}`,
              sender: 'demo-tutor',
              kind: 'feedback',
              content: `Correct! ${step.explanation}`,
            },
            {
              id: `sol-${Date.now() + 1}`,
              sender: 'demo-tutor',
              kind: 'solution',
              content: `${getStepPrompt(nextStep, trace.target)}\n\n${formatWorkedSolution(trace)}`,
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            studentMsg,
            {
              id: `fb-${Date.now()}`,
              sender: 'demo-tutor',
              kind: 'feedback',
              content: `Correct! ${step.explanation}`,
            },
            {
              id: `prompt-${Date.now() + 1}`,
              sender: 'demo-tutor',
              kind: 'prompt',
              content: getStepPrompt(nextStep, trace.target),
            },
          ]);
        }
        return;
      }

      const mistakeMsg: DemoTutorMessage = {
        id: `err-${Date.now()}`,
        sender: 'demo-tutor',
        kind: 'feedback',
        content: getMistakeGuidance(step, trace.target),
      };

      if (nextTurnsUsed >= DEMO_TUTOR_LIMITS.maxTurns) {
        setIsComplete(true);
        setMessages((prev) => [
          ...prev,
          studentMsg,
          mistakeMsg,
          {
            id: `sol-${Date.now() + 1}`,
            sender: 'demo-tutor',
            kind: 'solution',
            content: `You have reached the 3-turn demo limit. Here is the complete worked solution:\n${formatWorkedSolution(trace)}`,
          },
        ]);
      } else {
        setMessages((prev) => [...prev, studentMsg, mistakeMsg]);
      }
    },
    [currentStepIndex, isComplete, solvedStepIndices, trace, turnsUsed],
  );

  const handleRequestHint = useCallback(() => {
    const step = trace.steps[currentStepIndex];
    if (!step || isComplete || hintsUsed >= DEMO_TUTOR_LIMITS.maxHints) {
      return;
    }
    setHintsUsed((prev) => prev + 1);
    setMessages((prev) => [
      ...prev,
      {
        id: `hint-${Date.now()}`,
        sender: 'demo-tutor',
        kind: 'hint',
        content: getStepHint(step, trace.target),
      },
    ]);
  }, [currentStepIndex, hintsUsed, isComplete, trace]);

  const handleRequestClarification = useCallback(() => {
    const step = trace.steps[currentStepIndex];
    if (!step || isComplete || clarificationsUsed >= DEMO_TUTOR_LIMITS.maxClarifications) {
      return;
    }
    setClarificationsUsed((prev) => prev + 1);
    setMessages((prev) => [
      ...prev,
      {
        id: `clar-${Date.now()}`,
        sender: 'demo-tutor',
        kind: 'clarification',
        content: getStepClarification(step, trace.target),
      },
    ]);
  }, [clarificationsUsed, currentStepIndex, isComplete, trace]);

  const handleSendLiveMessage = useCallback(
    async (rawMessage: string) => {
      const step = trace.steps[currentStepIndex];
      if (
        !step ||
        liveRun.isComplete ||
        liveRun.turnsUsed >= LIVE_TUTOR_LIMITS.maxTurns ||
        liveInFlightRef.current
      ) {
        return;
      }

      const trimmed = rawMessage.trim();
      if (!trimmed) {
        setLiveError(null);
        setLiveRun((prev) => applyEmptySubmissionToRun(prev, trace));
        return;
      }

      liveInFlightRef.current = true;
      setLiveLoading(true);
      setLiveError(null);

      const priorHistory = liveRun.messages.map(({ role, content }) => ({ role, content }));

      try {
        const result = await requestBinarySearchTutorReply({
          message: trimmed,
          history: priorHistory,
          context: {
            array: trace.array,
            target: trace.target,
            stepNumber: step.stepNumber,
            low: step.low,
            high: step.high,
            mid: step.mid,
            midValue: step.midValue,
            isComplete: step.decision === 'found',
            turnNumber: liveRun.turnsUsed + 1,
            hintsUsed: liveRun.hintsUsed,
            clarificationsUsed: liveRun.clarificationsUsed,
          },
        });

        setLiveRun((prev) => {
          const withStudent: LiveTutorRunState = {
            ...prev,
            messages: [
              ...prev.messages,
              {
                id: `live-student-${Date.now()}-${prev.turnsUsed + 1}`,
                role: 'student',
                content: trimmed,
              },
            ],
          };
          return applyAssessmentToRun(withStudent, result.assessment, result.model, trace);
        });
      } catch (err) {
        setLiveError(
          err instanceof Error ? err.message : 'Unable to reach the Gemini AI tutor right now.',
        );
      } finally {
        liveInFlightRef.current = false;
        setLiveLoading(false);
      }
    },
    [currentStepIndex, liveRun, trace],
  );

  const handleShowLiveSolution = useCallback(() => {
    setLiveError(null);
    setLiveRun((prev) => applyShowSolutionToRun(prev, trace));
  }, [trace]);

  const handleStartNewLiveRun = useCallback(() => {
    setLiveRun(createInitialLiveRunState());
    setLiveError(null);
  }, []);

  const currentStep = trace.steps[currentStepIndex]!;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">
            <Binary className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Demo · Sample Data</span>
          </Badge>
          <Badge tone="neutral">Isolated from guest storage</Badge>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          Binary Search Interactive Tutor
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          Find <strong className="text-text">{trace.target}</strong> in the sorted array{' '}
          <code className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-xs text-text">
            [{trace.array.join(', ')}]
          </code>{' '}
          using zero-based indexing. Step through the search range or test your reasoning with the
          guided demo tutor.
        </p>
        <BinarySearchModeTabs />
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ArrayVisualiser
            array={trace.array}
            target={trace.target}
            steps={trace.steps}
            currentStepIndex={currentStepIndex}
            onPreviousStep={() => navigateToStep(currentStepIndex - 1)}
            onNextStep={() => navigateToStep(currentStepIndex + 1)}
            onReset={handleReset}
          />
        </div>

        <div className="lg:col-span-5">
          {tutorMode === 'live-ai' ? (
            <LiveGeminiTutor
              currentStep={currentStep}
              totalSteps={trace.steps.length}
              target={trace.target}
              runState={liveRun}
              isLoading={liveLoading}
              error={liveError}
              onSendMessage={(msg) => void handleSendLiveMessage(msg)}
              onShowSolution={handleShowLiveSolution}
              onStartNewRun={handleStartNewLiveRun}
              onSwitchToDemo={() => setTutorMode('demo')}
            />
          ) : (
            <GuidedDemoTutor
              currentStep={currentStep}
              totalSteps={trace.steps.length}
              target={trace.target}
              isCurrentStepSolved={solvedStepIndices.includes(currentStepIndex)}
              messages={messages}
              turnsUsed={turnsUsed}
              hintsUsed={hintsUsed}
              clarificationsUsed={clarificationsUsed}
              isComplete={isComplete}
              onSelectDecision={handleSelectDecision}
              onRequestHint={handleRequestHint}
              onRequestClarification={handleRequestClarification}
              onReset={handleReset}
              onSwitchToLiveAi={() => setTutorMode('live-ai')}
            />
          )}
        </div>
      </div>
    </div>
  );
}
