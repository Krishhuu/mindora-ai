import { ArrowRight, BarChart3, BrainCircuit, CheckCircle2, Compass, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TiltCard, WordReveal } from '@/features/landing/components/MotionPrimitives';
import { NeuralBrain3D } from '@/features/landing/components/NeuralBrain3D';

const FLOATING_CARDS = [
  {
    icon: BrainCircuit,
    title: 'AI Tutor',
    subtitle: 'Teach, Don’t Tell · Live Gemini',
    position: 'lg:top-6 lg:-left-6',
  },
  {
    icon: BarChart3,
    title: 'Learning Progress',
    subtitle: 'Track mastery & readiness',
    position: 'lg:top-10 lg:-right-4',
  },
  {
    icon: CheckCircle2,
    title: 'Practice Session',
    subtitle: 'Active recall & step checks',
    position: 'lg:bottom-12 lg:-left-4',
  },
  {
    icon: Compass,
    title: 'Personalized Learning',
    subtitle: 'Adaptive hints & next steps',
    position: 'lg:bottom-8 lg:-right-6',
  },
] as const;

export function HeroSection() {
  return (
    <section aria-label="Mindora AI Hero" className="relative overflow-hidden bg-bg text-text">
      {/* Restrained neutral atmospheric lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_38%,rgba(214,161,93,0.08)_0%,rgba(158,173,159,0.03)_40%,transparent_66%)]"
      />

      <div className="relative mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-7xl grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:gap-8 lg:py-20">
        {/* Left column: Editorial Typography & CTAs */}
        <div className="z-10 space-y-7 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent-soft px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-accent uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>YOUR PERSONAL AI LEARNING COMPANION</span>
          </div>

          <h1
            aria-label="Think Deeper. Learn Smarter."
            className="text-4xl leading-[1.03] font-semibold tracking-tight text-text sm:text-6xl lg:text-7xl"
          >
            <span aria-hidden="true">
              <WordReveal text={'Think Deeper.\nLearn Smarter.'} />
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-text-muted sm:text-lg">
            An intelligent learning companion that helps you understand concepts, build skills and
            turn curiosity into progress.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 rounded-2xl bg-accent px-6 py-3.5 text-sm font-semibold text-accent-ink shadow-md transition-all hover:-translate-y-0.5 hover:opacity-95"
            >
              <span>Explore Mindora</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/workspace/binary-search"
              className="inline-flex items-center gap-2 rounded-2xl border border-border bg-surface-elevated/90 px-6 py-3.5 text-sm font-medium text-text backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:bg-surface"
            >
              <span>Meet Your AI Tutor</span>
            </Link>
          </div>
        </div>

        {/* Right column: 3D Anatomical Neural Brain + Floating Product Cards */}
        <div className="relative flex flex-col items-center justify-center lg:col-span-6">
          <div className="relative w-full max-w-[500px]">
            <NeuralBrain3D variant="hero" />

            {/* Floating glassmorphic capability cards */}
            <div className="mt-4 grid grid-cols-2 gap-3 lg:mt-0">
              {FLOATING_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <TiltCard
                    key={card.title}
                    className={`lg:absolute ${card.position} z-20 rounded-2xl border border-border bg-surface-elevated/90 p-3.5 shadow-lg backdrop-blur-md`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-text">{card.title}</div>
                        <div className="text-[11px] leading-snug text-text-muted">
                          {card.subtitle}
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
