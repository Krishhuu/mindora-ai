export interface StudyNote {
  id: string;
  title: string;
  content: string;
  subject: string;
  collectionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SavedExplanation {
  id: string;
  title: string;
  content: string;
  subject: string;
  topic: string;
  sourceType: 'manual' | 'tutor';
  savedAt: string;
}

export type CollectionItemType = 'note' | 'explanation' | 'resource';

export interface CollectionItemRef {
  type: CollectionItemType;
  itemId: string;
}

export interface StudyCollection {
  id: string;
  name: string;
  description: string;
  items: readonly CollectionItemRef[];
  createdAt: string;
  updatedAt: string;
}

export type RevisionItemStatus = 'pending' | 'reviewed';

export interface RevisionItem {
  id: string;
  itemType: 'note' | 'explanation';
  itemId: string;
  status: RevisionItemStatus;
  addedAt: string;
  reviewedAt?: string;
}

export interface RevisionList {
  id: string;
  name: string;
  items: readonly RevisionItem[];
  createdAt: string;
  updatedAt: string;
}

export type LearningActivityType =
  | 'note_created'
  | 'note_updated'
  | 'note_deleted'
  | 'explanation_saved'
  | 'explanation_removed'
  | 'collection_created'
  | 'collection_updated'
  | 'collection_deleted'
  | 'revision_list_created'
  | 'revision_item_reviewed';

export interface LearningActivity {
  id: string;
  type: LearningActivityType;
  title: string;
  timestamp: string;
}
