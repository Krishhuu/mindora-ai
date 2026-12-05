-- 0005_rls_isolation_policies.sql
-- Standard PostgreSQL Row Level Security (RLS) policies for account and profile isolation.
-- Uses session setting app.current_user_id (portable across any PostgreSQL host;
-- compatible with Supabase auth.uid() if adapted for Supabase hosting).

ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pathway_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE pathway_topic_readiness ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE submitted_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE answer_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE applied_pathway_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE tutor_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tutor_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_explanations ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE revision_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE revision_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS student_profiles_owner_isolation ON student_profiles;
CREATE POLICY student_profiles_owner_isolation ON student_profiles
  USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'pathway_enrollments',
      'pathway_topic_readiness',
      'practice_sessions',
      'assessment_attempts',
      'submitted_answers',
      'answer_evidence',
      'applied_pathway_evidence',
      'tutor_conversations',
      'tutor_messages',
      'study_collections',
      'study_notes',
      'saved_explanations',
      'collection_items',
      'revision_lists',
      'revision_items',
      'learning_activities',
      'saved_resources',
      'materials'
    ])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I_profile_isolation ON %I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY %I_profile_isolation ON %I
       USING (profile_id IN (
         SELECT id FROM student_profiles
         WHERE user_id = NULLIF(current_setting(''app.current_user_id'', true), '''')::uuid
       ))
       WITH CHECK (profile_id IN (
         SELECT id FROM student_profiles
         WHERE user_id = NULLIF(current_setting(''app.current_user_id'', true), '''')::uuid
       ))',
      tbl,
      tbl
    );
  END LOOP;
END $$;
