import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RevealOnScroll } from '@/features/landing/components/MotionPrimitives';
import { NeuralBrain3D } from '@/features/landing/components/NeuralBrain3D';

export function FinalCtaSection() {
  return (
    <section aria-labelledby="final-cta-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-surface px-6 py-16 text-text sm:px-12 lg:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_50%,rgba(214,161,93,0.09)_0%,transparent_58%)]"
        />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <RevealOnScroll>
              <h2
                id="final-cta-heading"
                className="text-3xl leading-[1.08] font-semibold tracking-tight text-text sm:text-5xl"
              >
                Your next breakthrough starts with understanding.
              </h2>
            </RevealOnScroll>

            <RevealOnScroll delayMs={100}>
              <p className="max-w-xl text-base leading-relaxed text-text-muted">
                Start learning with an AI companion that helps you think, explore and grow.
              </p>
            </RevealOnScroll>

            <RevealOnScroll delayMs={180}>
              <div className="pt-2">
                <Link
                  to="/workspace"
                  className="inline-flex items-center gap-2 rounded-2xl bg-accent px-7 py-3.5 text-sm font-semibold text-accent-ink transition-all hover:-translate-y-0.5 hover:opacity-95"
                >
                  <span>Start Learning</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </RevealOnScroll>
          </div>

          <div className="lg:col-span-5">
            <NeuralBrain3D variant="cta" />
          </div>
        </div>
      </div>
    </section>
  );
}
