export type ResourceType =
  | 'Textbook'
  | 'PDF'
  | 'Online course'
  | 'Video course'
  | 'Lecture'
  | 'Study material'
  | 'YouTube Playlist';

export type AccessType = 'Free access' | 'Free audit' | 'Open access';

export type ResourceEducationLevel = 'School' | 'College & University' | 'Independent';

export type ResourceProviderGroup = 'School' | 'College & University' | 'Video Learning';

export type VideoCourseCategory =
  | 'School subjects'
  | 'Engineering and technology'
  | 'Programming and computer science'
  | 'Mathematics and science'
  | 'General learning';

export type CreatorSectionCategory = 'Programming' | 'Mathematics' | 'Physics' | 'Chemistry';

export interface CreatorProfile {
  id: 'apna-college' | 'codewithharry' | 'magnet-brains' | 'mohit-tyagi';
  name: string;
  handle: string;
  focus: string;
  educationLevels: readonly ResourceEducationLevel[];
  channelUrl: string;
}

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
  urlScope:
    | 'Official provider homepage'
    | 'Official provider channel'
    | 'Official creator playlist'
    | 'Official creator playlists';
  accessType: AccessType;
  downloadAvailable: boolean;
  downloadNote: string;
  language: string;
  licenceInfo: string;
  verificationStatus: 'Verified provider link' | 'Pending verification';
  lastChecked: string;
  featured?: boolean;
  videoCategories?: readonly VideoCourseCategory[];
  creatorId?: CreatorProfile['id'];
  creatorSection?: CreatorSectionCategory;
}
