export type ResourceType =
  'Textbook' | 'PDF' | 'Online course' | 'Video course' | 'Lecture' | 'Study material';

export type AccessType = 'Free access' | 'Free audit' | 'Open access';

export type ResourceEducationLevel = 'School' | 'College & University' | 'Independent';

export type ResourceProviderGroup = 'School' | 'College & University' | 'Video Learning';

export type VideoCourseCategory =
  | 'School subjects'
  | 'Engineering and technology'
  | 'Programming and computer science'
  | 'Mathematics and science'
  | 'General learning';

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  providerGroup: ResourceProviderGroup;
  description: string;
  subjects: readonly string[];
  educationLevels: readonly ResourceEducationLevel[];
  resourceType: ResourceType;
  officialUrl: string;
  urlScope: 'Official provider homepage' | 'Official provider channel';
  accessType: AccessType;
  downloadAvailable: boolean;
  downloadNote: string;
  language: string;
  licenceInfo: string;
  verificationStatus: 'Verified provider link';
  lastChecked: string;
  featured?: boolean;
  videoCategories?: readonly VideoCourseCategory[];
}
