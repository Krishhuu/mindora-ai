-- 0004_tutor_learning_space_materials_resources.sql
-- AI Tutor conversations/messages, My Learning Space, saved resources, and material metadata.

CREATE TABLE IF NOT EXISTS tutor_conversations (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  mode TEXT NOT NULL CHECK (mode IN ('explain', 'solve', 'step-by-step', 'quiz', 'summarise')),
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
  learning_level TEXT NOT NULL CHECK (
    learning_level IN ('School', 'College & University', 'Independent')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tutor_conversations_profile_id
  ON tutor_conversations (profile_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS tutor_messages (
  id UUID PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES tutor_conversations(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('explain', 'solve', 'step-by-step', 'quiz', 'summarise')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tutor_messages_conversation_id
  ON tutor_messages (conversation_id, created_at ASC);

CREATE TABLE IF NOT EXISTS study_collections (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS study_notes (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  content TEXT NOT NULL DEFAULT '',
  subject_name TEXT NOT NULL DEFAULT '',
  collection_id UUID REFERENCES study_collections(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_study_notes_profile_updated
  ON study_notes (profile_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS saved_explanations (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  content TEXT NOT NULL,
  subject_name TEXT NOT NULL DEFAULT '',
  topic_name TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL CHECK (source_type IN ('manual', 'tutor')),
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS collection_items (
  collection_id UUID NOT NULL REFERENCES study_collections(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('note', 'explanation', 'resource')),
  item_id TEXT NOT NULL,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (collection_id, item_type, item_id)
);

CREATE TABLE IF NOT EXISTS revision_lists (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS revision_items (
  id UUID PRIMARY KEY,
  list_id UUID NOT NULL REFERENCES revision_lists(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('note', 'explanation')),
  item_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'reviewed')),
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS learning_activities (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  title TEXT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_learning_activities_profile_recorded
  ON learning_activities (profile_id, recorded_at DESC);

CREATE TABLE IF NOT EXISTS saved_resources (
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  resource_id TEXT NOT NULL,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, resource_id)
);

-- Uploaded material metadata only; raw file bytes live in private object storage.
CREATE TABLE IF NOT EXISTS materials (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL CHECK (size_bytes > 0),
  storage_key TEXT NOT NULL UNIQUE,
  processing_status TEXT NOT NULL CHECK (
    processing_status IN ('pending', 'processing', 'ready', 'failed')
  ),
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_materials_profile_id
  ON materials (profile_id, created_at DESC);
