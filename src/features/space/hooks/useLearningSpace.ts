import { useCallback, useState } from 'react';
import {
  createSpaceId,
  loadLearningHistory,
  loadRevisionLists,
  loadSavedExplanations,
  loadStudyCollections,
  loadStudyNotes,
  saveLearningHistory,
  saveRevisionLists,
  saveSavedExplanations,
  saveStudyCollections,
  saveStudyNotes,
} from '@/features/space/lib/spaceStorage';
import type {
  CollectionItemType,
  LearningActivity,
  LearningActivityType,
  RevisionList,
  SavedExplanation,
  StudyCollection,
  StudyNote,
} from '@/features/space/types/space';

export interface NoteInput {
  title: string;
  content: string;
  subject: string;
  collectionId: string | null;
}

export interface ExplanationInput {
  title: string;
  content: string;
  subject: string;
  topic: string;
}

export interface CollectionInput {
  name: string;
  description: string;
}

function loadInitialSpaceState() {
  const notes = loadStudyNotes();
  const explanations = loadSavedExplanations();
  const validNoteIds = new Set(notes.map((n) => n.id));
  const validExplanationIds = new Set(explanations.map((e) => e.id));
  const collections = loadStudyCollections(validNoteIds, validExplanationIds);
  const revisionLists = loadRevisionLists(validNoteIds, validExplanationIds);
  const history = loadLearningHistory();
  return { notes, explanations, collections, revisionLists, history };
}

export function useLearningSpace() {
  const [initial] = useState(loadInitialSpaceState);
  const [notes, setNotes] = useState<StudyNote[]>(initial.notes);
  const [explanations, setExplanations] = useState<SavedExplanation[]>(initial.explanations);
  const [collections, setCollections] = useState<StudyCollection[]>(initial.collections);
  const [revisionLists, setRevisionLists] = useState<RevisionList[]>(initial.revisionLists);
  const [history, setHistory] = useState<LearningActivity[]>(initial.history);

  const recordActivity = useCallback((type: LearningActivityType, title: string) => {
    const entry: LearningActivity = {
      id: createSpaceId('act'),
      type,
      title,
      timestamp: new Date().toISOString(),
    };
    setHistory((prev) => {
      const next = [entry, ...prev];
      saveLearningHistory(next);
      return next;
    });
  }, []);

  const createNote = useCallback(
    (input: NoteInput): StudyNote => {
      const now = new Date().toISOString();
      const note: StudyNote = {
        id: createSpaceId('note'),
        title: input.title.trim(),
        content: input.content,
        subject: input.subject.trim(),
        collectionId: input.collectionId,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => {
        const next = [note, ...prev];
        saveStudyNotes(next);
        return next;
      });
      if (note.collectionId) {
        setCollections((prev) => {
          const next = prev.map((col) =>
            col.id === note.collectionId &&
            !col.items.some((item) => item.type === 'note' && item.itemId === note.id)
              ? {
                  ...col,
                  items: [...col.items, { type: 'note' as const, itemId: note.id }],
                  updatedAt: now,
                }
              : col,
          );
          saveStudyCollections(next);
          return next;
        });
      }
      recordActivity('note_created', note.title);
      return note;
    },
    [recordActivity],
  );

  const updateNote = useCallback(
    (noteId: string, input: NoteInput) => {
      const now = new Date().toISOString();
      setNotes((prev) => {
        const next = prev.map((note) =>
          note.id === noteId
            ? {
                ...note,
                title: input.title.trim(),
                content: input.content,
                subject: input.subject.trim(),
                collectionId: input.collectionId,
                updatedAt: now,
              }
            : note,
        );
        saveStudyNotes(next);
        return next;
      });
      recordActivity('note_updated', input.title.trim());
    },
    [recordActivity],
  );

  const deleteNote = useCallback(
    (noteId: string) => {
      let deletedTitle = 'Note';
      setNotes((prev) => {
        const target = prev.find((n) => n.id === noteId);
        if (target) {
          deletedTitle = target.title;
        }
        const next = prev.filter((n) => n.id !== noteId);
        saveStudyNotes(next);
        return next;
      });
      setCollections((prev) => {
        const next = prev.map((col) => ({
          ...col,
          items: col.items.filter((item) => !(item.type === 'note' && item.itemId === noteId)),
        }));
        saveStudyCollections(next);
        return next;
      });
      setRevisionLists((prev) => {
        const next = prev.map((list) => ({
          ...list,
          items: list.items.filter((item) => !(item.itemType === 'note' && item.itemId === noteId)),
        }));
        saveRevisionLists(next);
        return next;
      });
      recordActivity('note_deleted', deletedTitle);
    },
    [recordActivity],
  );

  const saveExplanation = useCallback(
    (input: ExplanationInput): SavedExplanation => {
      const now = new Date().toISOString();
      const explanation: SavedExplanation = {
        id: createSpaceId('exp'),
        title: input.title.trim(),
        content: input.content.trim(),
        subject: input.subject.trim(),
        topic: input.topic.trim(),
        sourceType: 'manual',
        savedAt: now,
      };
      setExplanations((prev) => {
        const next = [explanation, ...prev];
        saveSavedExplanations(next);
        return next;
      });
      recordActivity('explanation_saved', explanation.title);
      return explanation;
    },
    [recordActivity],
  );

  const removeExplanation = useCallback(
    (explanationId: string) => {
      let removedTitle = 'Explanation';
      setExplanations((prev) => {
        const target = prev.find((e) => e.id === explanationId);
        if (target) {
          removedTitle = target.title;
        }
        const next = prev.filter((e) => e.id !== explanationId);
        saveSavedExplanations(next);
        return next;
      });
      setCollections((prev) => {
        const next = prev.map((col) => ({
          ...col,
          items: col.items.filter(
            (item) => !(item.type === 'explanation' && item.itemId === explanationId),
          ),
        }));
        saveStudyCollections(next);
        return next;
      });
      setRevisionLists((prev) => {
        const next = prev.map((list) => ({
          ...list,
          items: list.items.filter(
            (item) => !(item.itemType === 'explanation' && item.itemId === explanationId),
          ),
        }));
        saveRevisionLists(next);
        return next;
      });
      recordActivity('explanation_removed', removedTitle);
    },
    [recordActivity],
  );

  const createCollection = useCallback(
    (input: CollectionInput): StudyCollection => {
      const now = new Date().toISOString();
      const collection: StudyCollection = {
        id: createSpaceId('col'),
        name: input.name.trim(),
        description: input.description.trim(),
        items: [],
        createdAt: now,
        updatedAt: now,
      };
      setCollections((prev) => {
        const next = [collection, ...prev];
        saveStudyCollections(next);
        return next;
      });
      recordActivity('collection_created', collection.name);
      return collection;
    },
    [recordActivity],
  );

  const updateCollection = useCallback(
    (collectionId: string, input: CollectionInput) => {
      const now = new Date().toISOString();
      setCollections((prev) => {
        const next = prev.map((col) =>
          col.id === collectionId
            ? {
                ...col,
                name: input.name.trim(),
                description: input.description.trim(),
                updatedAt: now,
              }
            : col,
        );
        saveStudyCollections(next);
        return next;
      });
      recordActivity('collection_updated', input.name.trim());
    },
    [recordActivity],
  );

  const deleteCollection = useCallback(
    (collectionId: string) => {
      let deletedName = 'Collection';
      setCollections((prev) => {
        const target = prev.find((c) => c.id === collectionId);
        if (target) {
          deletedName = target.name;
        }
        const next = prev.filter((c) => c.id !== collectionId);
        saveStudyCollections(next);
        return next;
      });
      setNotes((prev) => {
        const next = prev.map((note) =>
          note.collectionId === collectionId ? { ...note, collectionId: null } : note,
        );
        saveStudyNotes(next);
        return next;
      });
      recordActivity('collection_deleted', deletedName);
    },
    [recordActivity],
  );

  const addItemToCollection = useCallback(
    (collectionId: string, type: CollectionItemType, itemId: string) => {
      const now = new Date().toISOString();
      setCollections((prev) => {
        const next = prev.map((col) => {
          if (col.id !== collectionId) return col;
          if (col.items.some((item) => item.type === type && item.itemId === itemId)) return col;
          return {
            ...col,
            items: [...col.items, { type, itemId }],
            updatedAt: now,
          };
        });
        saveStudyCollections(next);
        return next;
      });
    },
    [],
  );

  const removeItemFromCollection = useCallback(
    (collectionId: string, type: CollectionItemType, itemId: string) => {
      const now = new Date().toISOString();
      setCollections((prev) => {
        const next = prev.map((col) =>
          col.id === collectionId
            ? {
                ...col,
                items: col.items.filter((item) => !(item.type === type && item.itemId === itemId)),
                updatedAt: now,
              }
            : col,
        );
        saveStudyCollections(next);
        return next;
      });
    },
    [],
  );

  const createRevisionList = useCallback(
    (name: string): RevisionList => {
      const now = new Date().toISOString();
      const list: RevisionList = {
        id: createSpaceId('revlist'),
        name: name.trim(),
        items: [],
        createdAt: now,
        updatedAt: now,
      };
      setRevisionLists((prev) => {
        const next = [list, ...prev];
        saveRevisionLists(next);
        return next;
      });
      recordActivity('revision_list_created', list.name);
      return list;
    },
    [recordActivity],
  );

  const addRevisionItem = useCallback(
    (listId: string, itemType: 'note' | 'explanation', itemId: string) => {
      const now = new Date().toISOString();
      setRevisionLists((prev) => {
        const next = prev.map((list) => {
          if (list.id !== listId) return list;
          if (list.items.some((i) => i.itemType === itemType && i.itemId === itemId)) return list;
          return {
            ...list,
            items: [
              ...list.items,
              {
                id: createSpaceId('rev'),
                itemType,
                itemId,
                status: 'pending' as const,
                addedAt: now,
              },
            ],
            updatedAt: now,
          };
        });
        saveRevisionLists(next);
        return next;
      });
    },
    [],
  );

  const removeRevisionItem = useCallback((listId: string, revisionItemId: string) => {
    const now = new Date().toISOString();
    setRevisionLists((prev) => {
      const next = prev.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: list.items.filter((item) => item.id !== revisionItemId),
              updatedAt: now,
            }
          : list,
      );
      saveRevisionLists(next);
      return next;
    });
  }, []);

  const markRevisionItemReviewed = useCallback(
    (listId: string, revisionItemId: string, itemTitle: string) => {
      const now = new Date().toISOString();
      setRevisionLists((prev) => {
        const next = prev.map((list) =>
          list.id === listId
            ? {
                ...list,
                items: list.items.map((item) =>
                  item.id === revisionItemId
                    ? { ...item, status: 'reviewed' as const, reviewedAt: now }
                    : item,
                ),
                updatedAt: now,
              }
            : list,
        );
        saveRevisionLists(next);
        return next;
      });
      recordActivity('revision_item_reviewed', itemTitle);
    },
    [recordActivity],
  );

  return {
    notes,
    explanations,
    collections,
    revisionLists,
    history,
    createNote,
    updateNote,
    deleteNote,
    saveExplanation,
    removeExplanation,
    createCollection,
    updateCollection,
    deleteCollection,
    addItemToCollection,
    removeItemFromCollection,
    createRevisionList,
    addRevisionItem,
    removeRevisionItem,
    markRevisionItemReviewed,
  };
}
