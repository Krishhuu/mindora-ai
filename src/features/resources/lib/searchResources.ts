import { RESOURCE_CATALOGUE } from '@/features/resources/data/resources';
import type {
  LearningResource,
  ResourceEducationLevel,
  ResourceProviderGroup,
  ResourceType,
  VideoCourseCategory,
} from '@/features/resources/types/resource';

export interface ResourceFilterOptions {
  query?: string;
  educationLevel?: ResourceEducationLevel | 'All';
  subject?: string;
  resourceType?: ResourceType | 'All';
  providerGroup?: ResourceProviderGroup | 'All';
}

export function getAvailableResourceSubjects(resources: readonly LearningResource[]): string[] {
  const set = new Set<string>();
  for (const resource of resources) {
    for (const subject of resource.subjects) {
      set.add(subject);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function filterResources(
  resources: readonly LearningResource[],
  {
    query = '',
    educationLevel = 'All',
    subject = 'All',
    resourceType = 'All',
    providerGroup = 'All',
  }: ResourceFilterOptions = {},
): LearningResource[] {
  const normalizedQuery = query.trim().toLowerCase();

  return resources.filter((resource) => {
    if (educationLevel !== 'All' && !resource.educationLevels.includes(educationLevel)) {
      return false;
    }

    if (subject !== 'All' && !resource.subjects.includes(subject)) {
      return false;
    }

    if (resourceType !== 'All' && resource.resourceType !== resourceType) {
      return false;
    }

    if (providerGroup !== 'All' && resource.providerGroup !== providerGroup) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const matchesTitle = resource.title.toLowerCase().includes(normalizedQuery);
    const matchesProvider = resource.provider.toLowerCase().includes(normalizedQuery);
    const matchesDescription = resource.description.toLowerCase().includes(normalizedQuery);
    const matchesSubject = resource.subjects.some((item) =>
      item.toLowerCase().includes(normalizedQuery),
    );

    return matchesTitle || matchesProvider || matchesDescription || matchesSubject;
  });
}

export function getVideoResourcesByCategory(
  category: VideoCourseCategory,
  resources: readonly LearningResource[] = RESOURCE_CATALOGUE,
): LearningResource[] {
  return resources.filter((resource) => resource.videoCategories?.includes(category));
}

export function getExternalHostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
