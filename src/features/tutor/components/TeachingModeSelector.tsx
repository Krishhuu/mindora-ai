import { TEACHING_MODES } from '@/features/tutor/data/tutorModes';
import type { TeachingModeId } from '@/features/tutor/types/tutor';

interface TeachingModeSelectorProps {
  selectedMode: TeachingModeId;
  onSelectMode: (mode: TeachingModeId) => void;
}

export function TeachingModeSelector({ selectedMode, onSelectMode }: TeachingModeSelectorProps) {
  const activeMode = TEACHING_MODES.find((m) => m.id === selectedMode) ?? TEACHING_MODES[0]!;

  return (
    <div className="space-y-2">
      <div role="group" aria-label="Teaching mode" className="flex flex-wrap gap-1.5">
        {TEACHING_MODES.map((mode) => {
          const isSelected = mode.id === selectedMode;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onSelectMode(mode.id)}
              aria-pressed={isSelected}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                isSelected
                  ? 'border-transparent bg-accent text-accent-ink'
                  : 'border-border bg-surface-elevated text-text-muted hover:bg-surface hover:text-text'
              }`}
            >
              {mode.label}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-text-muted">{activeMode.description}</p>
    </div>
  );
}
