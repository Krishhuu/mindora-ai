import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckSquare,
  Compass,
  Layers,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { RevealOnScroll, TiltCard } from '@/features/landing/components/MotionPrimitives';

const ECOSYSTEM_STAGES = [
  {
    stage: 'DISCOVER',
    title: 'Curated Resources',
    description: 'Explore free creator playlists and official textbooks without noise.',
    status: 'Live',
    icon: Compass,
  },
  {
    stage: 'UNDERSTAND',
    title: 'Socratic AI Tutor',
    description: 'Reason through concepts step by step with Gemini-guided hints.',
    status: 'Live',
    icon: Brain,
  },
  {
    stage: 'PREPARE',
    title: 'Readiness Pathways',
    description: 'Follow structured milestones tailored to school and college goals.',
    status: 'Live',
    icon: Layers,
  },
  {
    stage: 'LEARN',
    title: 'Interactive Study',
    description: 'Visualise algorithms and inspect custom cases interactively.',
    status: 'Live',
    icon: BookOpen,
  },
  {
    stage: 'APPLY',
    title: 'Practice Sessions',
    description: 'Test recall with focused questions and mistake review.',
    status: 'Live',
    icon: CheckSquare,
  },
  {
    stage: 'TRACK',
    title: 'Local Progress',
    description: 'Review saved resources, session history, and milestone status.',
    status: 'Live',
    icon: TrendingUp,
  },
  {
    stage: 'GROW',
    title: 'Cloud Sync & Mastery',
    description: 'Persistent cross-device learner profiles and adaptive analytics.',
    status: 'Vision',
    icon: Sprout,
  },
] as const;

export function EcosystemSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="ecosystem-heading"
      className="mx-auto max-w-7xl px-6 py-16 lg:py-24"
    >
      <div className="space-y-4 text-center">
        <RevealOnScroll>
          <div className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            The Mindora Ecosystem
          </div>
        </RevealOnScroll>
        <RevealOnScroll delayMs={80}>
          <h2
            id="ecosystem-heading"
            className="mx-auto max-w-3xl text-3xl font-semibold tracking-tight text-text sm:text-5xl"
          >
            From first spark to lasting mastery.
          </h2>
        </RevealOnScroll>
        <RevealOnScroll delayMs={140}>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
            Seven connected stages designed around how real understanding happens. Stages marked{' '}
            <span className="font-medium text-text">Live</span> are available in Mindora today;{' '}
            <span className="font-medium text-text">Vision</span> marks upcoming cloud expansion.
          </p>
        </RevealOnScroll>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-7">
        {ECOSYSTEM_STAGES.map((item, idx) => {
          const Icon = item.icon;
          const isVision = item.status === 'Vision';
          return (
            <RevealOnScroll key={item.stage} delayMs={idx * 55}>
              <TiltCard className="group relative flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent/50 hover:bg-surface-elevated">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
                        isVision
                          ? 'border border-border text-text-muted'
                          : 'bg-accent-soft text-accent'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
                      {item.stage}
                    </div>
                    <h3 className="mt-0.5 text-sm font-semibold text-text">{item.title}</h3>
                  </div>

                  <p className="text-xs leading-relaxed text-text-muted">{item.description}</p>
                </div>

                {idx < ECOSYSTEM_STAGES.length - 1 ? (
                  <ArrowRight
                    className="mt-3 hidden h-3.5 w-3.5 text-text-muted/60 transition-transform group-hover:translate-x-0.5 lg:block"
                    aria-hidden="true"
                  />
                ) : null}
              </TiltCard>
            </RevealOnScroll>
          );
        })}
      </div>
    </section>
  );
}
