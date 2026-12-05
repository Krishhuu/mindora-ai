import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function WelcomeSection() {
  return (
    <section aria-labelledby="workspace-welcome-heading" className="space-y-4">
      <div className="space-y-2">
        <h1
          id="workspace-welcome-heading"
          className="text-2xl font-semibold tracking-tight text-text sm:text-3xl"
        >
          Welcome to your study space
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          A calm place to understand concepts deeply, practise at your own pace, and build lasting
          mastery through guided conversation and structured study.
        </p>
      </div>

      <div>
        <Link
          to="/workspace/tutor"
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
        >
          <span>Start learning with AI Tutor</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
