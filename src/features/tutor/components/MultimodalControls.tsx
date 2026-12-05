import { ImagePlus, Mic, Volume2 } from 'lucide-react';

export function MultimodalControls() {
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Planned multimodal controls">
      <button
        type="button"
        disabled
        title="Image question attachment will be enabled in Phase 5."
        className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-text-muted opacity-70"
      >
        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Image (Coming soon)</span>
      </button>

      <button
        type="button"
        disabled
        title="Voice input and transcription will be enabled in Phase 5."
        className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-text-muted opacity-70"
      >
        <Mic className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Voice (Coming soon)</span>
      </button>

      <button
        type="button"
        disabled
        title="Spoken tutor responses will be enabled in Phase 5."
        className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-text-muted opacity-70"
      >
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Audio (Coming soon)</span>
      </button>
    </div>
  );
}
