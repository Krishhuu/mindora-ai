-- 0002_academic_catalogue_and_pathways.sql
-- Academic catalogue references and Readiness Pathways persistence.

CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_topics_subject_id
  ON topics (subject_id);

CREATE TABLE IF NOT EXISTS curriculum_references (
  id UUID PRIMARY KEY,
  education_level TEXT NOT NULL CHECK (
    education_level IN ('School', 'College & University', 'Independent')
  ),
  curriculum_name TEXT NOT NULL,
  course_name TEXT NOT NULL,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS readiness_pathways (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Foundational', 'Intermediate', 'Advanced')),
  estimated_duration TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pathway_milestones (
  id TEXT PRIMARY KEY,
  pathway_id TEXT NOT NULL REFERENCES readiness_pathways(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL CHECK (sort_order > 0),
  title TEXT NOT NULL,
  UNIQUE (pathway_id, sort_order)
);

CREATE TABLE IF NOT EXISTS pathway_topics (
  id TEXT PRIMARY KEY,
  milestone_id TEXT NOT NULL REFERENCES pathway_milestones(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_pathway_topics_subject_topic
  ON pathway_topics (subject_id, topic_id);

CREATE TABLE IF NOT EXISTS pathway_enrollments (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  pathway_id TEXT NOT NULL REFERENCES readiness_pathways(id) ON DELETE RESTRICT,
  enrolled BOOLEAN NOT NULL DEFAULT true,
  started_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profile_id, pathway_id)
);

CREATE INDEX IF NOT EXISTS idx_pathway_enrollments_profile_id
  ON pathway_enrollments (profile_id);

CREATE TABLE IF NOT EXISTS pathway_topic_readiness (
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  pathway_id TEXT NOT NULL REFERENCES readiness_pathways(id) ON DELETE CASCADE,
  pathway_topic_id TEXT NOT NULL REFERENCES pathway_topics(id) ON DELETE CASCADE,
  state TEXT NOT NULL CHECK (
    state IN ('Not started', 'In progress', 'Demonstrated', 'Needs revision')
  ),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, pathway_id, pathway_topic_id)
);
