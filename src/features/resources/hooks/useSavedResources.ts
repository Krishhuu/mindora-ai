import { useCallback, useState } from 'react';
import {
  getSavedResourceIds,
  saveResourceIds,
  toggleSavedResourceId,
} from '@/features/resources/lib/savedResources';

export function useSavedResources() {
  const [savedIds, setSavedIds] = useState<string[]>(() => getSavedResourceIds());

  const toggleSave = useCallback((resourceId: string) => {
    setSavedIds((prev) => {
      const next = toggleSavedResourceId(prev, resourceId);
      saveResourceIds(next);
      return next;
    });
  }, []);

  const isSaved = useCallback((resourceId: string) => savedIds.includes(resourceId), [savedIds]);

  return { savedIds, isSaved, toggleSave };
}
