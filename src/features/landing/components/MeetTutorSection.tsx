import { ArrowRight, Award, Lightbulb, MessageSquare, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { RevealOnScroll, TiltCard } from '@/features/landing/components/MotionPrimitives';

const SAMPLE_CELLS = [3, 8, 12, 17, 23, 31, 38, 42, 56] as const;

const TUTOR_PRINCIPLES = [
  'Learners attempt problems themselves before seeing the answer.',
  'AI provides progressive hints (up to 2 hints across a 3-turn run).',
  'AI evaluates reasoning against exact algorithmic concepts.',
  'Learners receive evidence-based feedback and one targeted next step.',
] as const;

export function MeetTutorSection() {
  return (
    <section
      id="product"
      aria-labelledby="meet-tutor-heading"
      className="mx-auto max-w-7xl px-6 py-16 lg:py-24"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left: Teach, Don't Tell Philosophy */}
        <div className="space-y-6 lg:col-span-5">
          <RevealOnScroll>
            <Badge tone="accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Teach, Don’t Tell</span>
            </Badge>
          </RevealOnScroll>

          <RevealOnScroll delayMs={90}>
            <h2
              id="meet-tutor-heading"
              className="text-3xl leading-[1.1] font-semibold tracking-tight text-text sm:text-5xl"
            >
              Meet Your Binary Search AI Tutor.
            </h2>
          </RevealOnScroll>

          <RevealOnScroll delayMs={160}>
            <p className="text-base leading-relaxed text-text-muted">
              Powered by Google Gemini on Mindora’s backend, the live Binary Search Tutor pairs an
              interactive zero-based array visualiser with an application-enforced Socratic
              assessment flow.
            </p>
          </RevealOnScroll>

          <RevealOnScroll delayMs={220}>
            <ul className="space-y-3 text-sm text-text-muted">
              {TUTOR_PRINCIPLES.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </RevealOnScroll>

          <RevealOnScroll delayMs={280}>
            <div className="pt-2">
              <Link
                to="/workspace/binary-search"
                className="inline-flex items-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90"
              >
                <span>Try the Live Binary Search Tutor</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </RevealOnScroll>
        </div>

        {/* Right: Layered Product Showcase */}
        <div className="relative lg:col-span-7">
          <RevealOnScroll delayMs={140}>
            <div className="rounded-[2rem] border border-border bg-surface p-6 text-text shadow-xl sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <div className="text-xs font-semibold tracking-wider text-accent uppercase">
                    Live Binary Search Visualiser
                  </div>
                  <div className="text-sm font-medium text-text">
                    Find target <span className="font-mono text-accent">31</span> · Step 1 of 3
                  </div>
                </div>
                <span className="rounded-full border border-accent/35 bg-accent-soft px-3 py-1 font-mono text-[11px] text-accent">
                  low=0 · mid=4 · high=8
                </span>
              </div>

              {/* Actual array cells */}
              <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-9">
                {SAMPLE_CELLS.map((val, idx) => {
                  const isMid = idx === 4;
                  const isLow = idx === 0;
                  const isHigh = idx === 8;
                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border p-2.5 text-center font-mono ${
                        isMid
                          ? 'border-accent bg-accent-soft text-text'
                          : 'border-border bg-surface-elevated text-text-muted'
                      }`}
                    >
                      <div className="text-[10px] opacity-75">[{idx}]</div>
                      <div className="text-sm font-semibold text-text">{val}</div>
                      <div className="mt-1 text-[10px] text-accent">
                        {isMid ? 'M' : isLow ? 'L' : isHigh ? 'H' : '·'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Layered floating conversation sequence */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <TiltCard className="rounded-2xl border border-border bg-surface-elevated p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-text-muted">
                    <MessageSquare className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Learner Turn 1</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-text">
                    “low=0, high=8, mid=4 (23). Not sure which side comes next.”
                  </p>
                </TiltCard>

                <TiltCard className="rounded-2xl border border-accent/40 bg-accent-soft/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent">
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hint 1 (Progressive)</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-text">
                    “Since 23 &lt; 31, everything at or left of index 4 is too small. Update low =
                    mid + 1.”
                  </p>
                </TiltCard>

                <TiltCard className="rounded-2xl border border-border bg-surface-elevated p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-sage)]">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Developing</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
                    Evidence-based summary + next step: trace a search where the target is absent.
                  </p>
                </TiltCard>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
