-- 0003_practice_assessments_and_evidence.sql
-- Practice questions, sessions, assessment attempts, submitted answers, and answer evidence.

CREATE TABLE IF NOT EXISTS practice_questions (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  prompt TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Foundational', 'Intermediate', 'Advanced')),
  correct_option_id TEXT NOT NULL,
  explanation TEXT NOT NULL,
  hint TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_practice_questions_subject_topic
  ON practice_questions (subject_id, topic_id);

CREATE TABLE IF NOT EXISTS practice_question_options (
  question_id TEXT NOT NULL REFERENCES practice_questions(id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  option_text TEXT NOT NULL,
  PRIMARY KEY (question_id, id)
);

CREATE TABLE IF NOT EXISTS practice_sessions (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  question_ids TEXT[] NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_practice_sessions_profile_id
  ON practice_sessions (profile_id, started_at DESC);

CREATE TABLE IF NOT EXISTS assessment_attempts (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
  difficulty TEXT NOT NULL CHECK (
    difficulty IN ('All', 'Foundational', 'Intermediate', 'Advanced')
  ),
  question_ids TEXT[] NOT NULL,
  correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
  total_count INTEGER NOT NULL CHECK (total_count > 0),
  completed BOOLEAN NOT NULL DEFAULT false,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_assessment_attempts_profile_id
  ON assessment_attempts (profile_id, started_at DESC);

CREATE TABLE IF NOT EXISTS submitted_answers (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  attempt_id UUID NOT NULL,
  attempt_kind TEXT NOT NULL CHECK (attempt_kind IN ('practice', 'assessment')),
  question_id TEXT NOT NULL REFERENCES practice_questions(id) ON DELETE RESTRICT,
  selected_option_id TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS answer_evidence (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES practice_questions(id) ON DELETE RESTRICT,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE RESTRICT,
  selected_option_id TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  attempt_id UUID NOT NULL,
  attempt_kind TEXT NOT NULL CHECK (attempt_kind IN ('practice', 'assessment')),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_answer_evidence_profile_subject_topic
  ON answer_evidence (profile_id, subject_id, topic_id, recorded_at DESC);

CREATE TABLE IF NOT EXISTS applied_pathway_evidence (
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  pathway_id TEXT NOT NULL REFERENCES readiness_pathways(id) ON DELETE CASCADE,
  evidence_id UUID NOT NULL REFERENCES answer_evidence(id) ON DELETE RESTRICT,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, pathway_id, evidence_id)
);
