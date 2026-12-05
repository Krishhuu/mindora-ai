# Mindora AI — PostgreSQL Migrations

Migrations in this directory are ordered, version-controlled, and written in standard PostgreSQL SQL without Supabase-specific client dependencies.

## Migration Order

1. `0001_accounts_and_profiles.sql` — `schema_migrations`, `users`, `student_profiles` (`UNIQUE (user_id)` enforcing one student profile per account)
2. `0002_academic_catalogue_and_pathways.sql` — `subjects`, `topics`, `curriculum_references`, `readiness_pathways`, `pathway_milestones`, `pathway_topics`, `pathway_enrollments`, `pathway_topic_readiness`
3. `0003_practice_assessments_and_evidence.sql` — `practice_questions`, `practice_question_options`, `practice_sessions`, `assessment_attempts`, `submitted_answers`, `answer_evidence`, `applied_pathway_evidence`
4. `0004_tutor_learning_space_materials_resources.sql` — `tutor_conversations`, `tutor_messages`, `study_collections`, `study_notes`, `saved_explanations`, `collection_items`, `revision_lists`, `revision_items`, `learning_activities`, `saved_resources`, `materials`
5. `0005_rls_isolation_policies.sql` — Row Level Security (`ENABLE ROW LEVEL SECURITY`) policies scoped to `app.current_user_id`

## Rollback Guidance

- Roll back in reverse order (`0005` → `0001`) inside a transaction on staging/local databases.
- Never drop `answer_evidence` or `users` in production without an approved backup and retention export.
- For `0005`, disable RLS (`ALTER TABLE ... DISABLE ROW LEVEL SECURITY`) and drop policies before dropping tables in `0004`–`0001`.

## Migration Review Checklist

- [ ] Does every private table have `profile_id` or `user_id` foreign key ownership?
- [ ] Are foreign key `ON DELETE` rules explicit (`CASCADE` for user-owned artefacts, `RESTRICT` for historical `answer_evidence`)?
- [ ] Are all user-supplied IDs and lengths constrained with `CHECK` / `NOT NULL`?
- [ ] Are indexes added for high-frequency `profile_id` and `(subject_id, topic_id)` lookups?
- [ ] Are raw uploaded file bytes excluded from relational tables?
- [ ] Have migrations been tested on a clean local PostgreSQL instance before production?
