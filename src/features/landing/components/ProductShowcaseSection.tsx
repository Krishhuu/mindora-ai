import { ArrowRight, Binary, LayoutDashboard, PlaySquare, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RevealOnScroll, TiltCard } from '@/features/landing/components/MotionPrimitives';

const PRODUCT_SURFACES = [
  {
    title: 'Binary Search AI Tutor',
    route: '/workspace/binary-search',
    tag: 'Live Gemini AI · Teach, Don’t Tell',
    description:
      'Step through [3, 8, 12, 17, 23, 31, 38, 42, 56] with synchronised low, mid, and high pointers, Demo Mode, or Live Gemini AI assessment.',
    icon: Binary,
  },
  {
    title: 'Custom Binary Search Playground',
    route: '/workspace/binary-search/playground',
    tag: 'Interactive Visualiser',
    description:
      'Test your own ascending integer arrays—including negatives and duplicates—with step-by-step trace logs and O(log n) / O(1) complexity.',
    icon: SlidersHorizontal,
  },
  {
    title: 'Creator Learning Hub',
    route: '/workspace/video-courses',
    tag: '17 Curated YouTube Playlists',
    description:
      'Browse free playlists from Apna College, CodeWithHarry, Magnet Brains, and Mohit Tyagi / Competishun with subject and level filters.',
    icon: PlaySquare,
  },
  {
    title: 'Student Workspace',
    route: '/workspace',
    tag: 'Pathways · Practice · Space',
    description:
      'Access readiness pathways, active practice sessions, saved resources, and local study notes from one distraction-free workspace.',
    icon: LayoutDashboard,
  },
] as const;

export function ProductShowcaseSection() {
  return (
    <section
      id="features"
      aria-labelledby="product-showcase-heading"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16"
    >
      <div className="rounded-[2rem] border border-border bg-surface px-6 py-16 sm:px-12 lg:px-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <RevealOnScroll>
              <div className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                Implemented Workspace
              </div>
            </RevealOnScroll>
            <RevealOnScroll delayMs={80}>
              <h2
                id="product-showcase-heading"
                className="text-3xl font-semibold tracking-tight text-text sm:text-5xl"
              >
                Built to explore today.
              </h2>
            </RevealOnScroll>
          </div>
          <RevealOnScroll delayMs={140}>
            <p className="max-w-md text-sm leading-relaxed text-text-muted">
              Every card below opens a live, working surface inside Mindora AI—no mockups or
              simulated dashboards.
            </p>
          </RevealOnScroll>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {PRODUCT_SURFACES.map((surface, idx) => {
            const Icon = surface.icon;
            return (
              <RevealOnScroll key={surface.route} delayMs={idx * 75}>
                <TiltCard className="h-full">
                  <Link
                    to={surface.route}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-surface-elevated p-6 transition-colors hover:border-accent/50"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-medium text-text-muted">
                          {surface.tag}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold tracking-tight text-text">
                          {surface.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-text-muted">
                          {surface.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                      <span>Open in Mindora</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </TiltCard>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
