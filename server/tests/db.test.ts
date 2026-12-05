// @vitest-environment node
import { join } from 'node:path';
import type { Pool, PoolClient } from 'pg';
import { describe, expect, it, vi } from 'vitest';
import { loadServerEnv } from '../config/env.ts';
import { createDatabaseBoundary } from '../db/client.ts';
import { loadOrderedMigrations } from '../db/migrations.ts';
import { DatabaseError, NotImplementedError } from '../lib/errors.ts';

describe('database access layer', () => {
  it('behaves gracefully and honestly when DATABASE_URL is not configured', async () => {
    const db = createDatabaseBoundary(loadServerEnv({}));

    expect(db.status).toBe('not_configured');
    expect(db.provider).toBe('postgresql');
    expect(db.getSafeInfo()).toEqual({ provider: 'postgresql', status: 'not_configured' });

    await expect(db.query('SELECT 1')).rejects.toBeInstanceOf(NotImplementedError);
    await expect(db.withTransaction(async () => 'ok')).rejects.toBeInstanceOf(NotImplementedError);
    await expect(db.withUserScope('user-1', async () => 'ok')).rejects.toBeInstanceOf(
      NotImplementedError,
    );
  });

  it('executes parameterised queries through the injected Pool', async () => {
    const mockQuery = vi.fn().mockResolvedValue({ rows: [{ id: '1' }], rowCount: 1 });
    const mockPool = { query: mockQuery, end: vi.fn() } as unknown as Pool;

    const db = createDatabaseBoundary(loadServerEnv({}), mockPool);
    expect(db.status).toBe('ready');

    const res = await db.query('SELECT id FROM users WHERE email = $1', ['student@example.com']);
    expect(res.rows).toEqual([{ id: '1' }]);
    expect(mockQuery).toHaveBeenCalledWith('SELECT id FROM users WHERE email = $1', [
      'student@example.com',
    ]);
  });

  it('commits transactions on success and rolls back on error', async () => {
    const clientQuery = vi.fn().mockResolvedValue({ rows: [], rowCount: 0 });
    const release = vi.fn();
    const mockClient = { query: clientQuery, release } as unknown as PoolClient;
    const mockPool = {
      connect: vi.fn().mockResolvedValue(mockClient),
      end: vi.fn(),
    } as unknown as Pool;

    const db = createDatabaseBoundary(loadServerEnv({}), mockPool);

    const value = await db.withTransaction(async (tx) => {
      await tx.query('INSERT INTO users (id, email) VALUES ($1, $2)', ['u1', 'a@b.com']);
      return 'committed';
    });

    expect(value).toBe('committed');
    expect(clientQuery).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(clientQuery).toHaveBeenNthCalledWith(
      2,
      'INSERT INTO users (id, email) VALUES ($1, $2)',
      ['u1', 'a@b.com'],
    );
    expect(clientQuery).toHaveBeenNthCalledWith(3, 'COMMIT');
    expect(release).toHaveBeenCalledTimes(1);

    clientQuery.mockClear();
    release.mockClear();

    await expect(
      db.withTransaction(async () => {
        throw new Error('boom');
      }),
    ).rejects.toBeInstanceOf(DatabaseError);

    expect(clientQuery).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(clientQuery).toHaveBeenNthCalledWith(2, 'ROLLBACK');
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('sets app.current_user_id inside withUserScope and rejects empty userId', async () => {
    const clientQuery = vi.fn().mockResolvedValue({ rows: [], rowCount: 0 });
    const release = vi.fn();
    const mockPool = {
      connect: vi.fn().mockResolvedValue({ query: clientQuery, release }),
    } as unknown as Pool;

    const db = createDatabaseBoundary(loadServerEnv({}), mockPool);

    await expect(db.withUserScope('   ', async () => 'nope')).rejects.toBeInstanceOf(DatabaseError);

    await db.withUserScope('user-uuid-123', async (tx) => {
      await tx.query('SELECT * FROM study_notes');
    });

    expect(clientQuery).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(clientQuery).toHaveBeenNthCalledWith(
      2,
      `SELECT set_config('app.current_user_id', $1, true)`,
      ['user-uuid-123'],
    );
    expect(clientQuery).toHaveBeenNthCalledWith(3, 'SELECT * FROM study_notes', []);
    expect(clientQuery).toHaveBeenNthCalledWith(4, 'COMMIT');
  });
});

describe('PostgreSQL migration files', () => {
  it('loads ordered migrations 0001 through 0005 without Supabase dependencies', async () => {
    const migrationsDir = join(process.cwd(), 'server', 'db', 'migrations');
    const migrations = await loadOrderedMigrations(migrationsDir);

    expect(migrations.map((m) => m.filename)).toEqual([
      '0001_accounts_and_profiles.sql',
      '0002_academic_catalogue_and_pathways.sql',
      '0003_practice_assessments_and_evidence.sql',
      '0004_tutor_learning_space_materials_resources.sql',
      '0005_rls_isolation_policies.sql',
    ]);

    const combinedSql = migrations.map((m) => m.sql).join('\n');
    expect(combinedSql).toContain('user_id UUID NOT NULL UNIQUE REFERENCES users(id)');
    expect(combinedSql).not.toContain('enforce_max_profiles_per_user');
    expect(combinedSql).not.toContain('profile_preferences');
    expect(combinedSql).toContain('answer_evidence');
    expect(combinedSql).toContain('applied_pathway_evidence');
    expect(combinedSql).toContain('ENABLE ROW LEVEL SECURITY');
    expect(combinedSql).not.toContain('auth.users');
  });
});
