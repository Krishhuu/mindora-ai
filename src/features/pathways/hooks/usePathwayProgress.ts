import { useCallback, useState } from 'react';
import { loadPathwayProgress, savePathwayProgress } from '@/features/pathways/lib/pathwayStorage';
import type { PathwayProgressMap, PathwayProgressRecord } from '@/features/pathways/types/pathway';

export function usePathwayProgress() {
  const [progressMap, setProgressMap] = useState<PathwayProgressMap>(() => loadPathwayProgress());

  const getRecord = useCallback(
    (pathwayId: string): PathwayProgressRecord | undefined => progressMap[pathwayId],
    [progressMap],
  );

  const startPathway = useCallback((pathwayId: string) => {
    setProgressMap((prev) => {
      const existing = prev[pathwayId];
      const nextRecord: PathwayProgressRecord = {
        pathwayId,
        enrolled: true,
        startedAt: existing?.startedAt ?? new Date().toISOString(),
        topicStates: existing?.topicStates ?? {},
        evidenceCount: existing?.evidenceCount ?? 0,
      };
      const next = { ...prev, [pathwayId]: nextRecord };
      savePathwayProgress(next);
      return next;
    });
  }, []);

  const leavePathway = useCallback((pathwayId: string) => {
    setProgressMap((prev) => {
      const existing = prev[pathwayId];
      if (!existing) {
        return prev;
      }
      const nextRecord: PathwayProgressRecord = {
        ...existing,
        enrolled: false,
      };
      const next = { ...prev, [pathwayId]: nextRecord };
      savePathwayProgress(next);
      return next;
    });
  }, []);

  return { progressMap, getRecord, startPathway, leavePathway };
}
