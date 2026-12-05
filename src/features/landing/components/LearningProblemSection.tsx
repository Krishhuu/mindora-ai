import { RevealOnScroll, TiltCard } from '@/features/landing/components/MotionPrimitives';

export function LearningProblemSection() {
  return (
    <section
      id="about"
      aria-labelledby="learning-problem-heading"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16"
    >
      <div className="rounded-[2rem] border border-border bg-surface px-6 py-16 sm:px-12 lg:px-16 lg:py-24">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <RevealOnScroll>
              <div className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                The Learning Shift
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={100}>
              <h2
                id="learning-problem-heading"
                className="text-3xl leading-[1.08] font-semibold tracking-tight text-text sm:text-5xl lg:text-6xl"
              >
                Learning should be about understanding, not memorising.
              </h2>
            </RevealOnScroll>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <RevealOnScroll delayMs={180}>
              <p className="text-base leading-relaxed text-text-muted sm:text-lg">
                Most tools hand you the final answer before you ever test your own thinking. Mindora
                slows down just enough to ask the right question, reveal where your mental model
                breaks, and guide you to the insight yourself.
              </p>
            </RevealOnScroll>

            <RevealOnScroll delayMs={260}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TiltCard className="rounded-2xl border border-border bg-surface-elevated p-4">
                  <div className="text-xs font-semibold text-accent">Passive Reading</div>
                  <p className="mt-1 text-xs leading-relaxed text-text-muted">
                    Skimming solutions creates the illusion of mastery until exam day.
                  </p>
                </TiltCard>
                <TiltCard className="rounded-2xl border border-accent/40 bg-accent-soft/40 p-4">
                  <div className="text-xs font-semibold text-text">Active Reasoning</div>
                  <p className="mt-1 text-xs leading-relaxed text-text-muted">
                    Guided step traces and targeted hints turn confusion into lasting clarity.
                  </p>
                </TiltCard>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
