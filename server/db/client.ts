import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';
import type { ServerEnv } from '../config/env.ts';
import { DatabaseError, NotImplementedError } from '../lib/errors.ts';

export type DatabaseStatus = 'not_configured' | 'configured_unconnected' | 'ready';

export interface QueryExecutor {
  query: <T extends QueryResultRow = QueryResultRow>(
    sql: string,
    params?: readonly unknown[],
  ) => Promise<QueryResult<T>>;
}

export interface DatabaseBoundary extends QueryExecutor {
  readonly status: DatabaseStatus;
  readonly provider: 'postgresql';
  withTransaction: <T>(fn: (tx: QueryExecutor) => Promise<T>) => Promise<T>;
  withUserScope: <T>(userId: string, fn: (tx: QueryExecutor) => Promise<T>) => Promise<T>;
  close: () => Promise<void>;
  getSafeInfo: () => { provider: 'postgresql'; status: DatabaseStatus };
}

/**
 * Provider-independent PostgreSQL access layer using `pg` connection pooling.
 * Works with any standard PostgreSQL instance (local, Docker, or managed).
 */
export function createDatabaseBoundary(env: ServerEnv, injectedPool?: Pool): DatabaseBoundary {
  if (!env.databaseUrl && !injectedPool) {
    const unconfiguredError = () =>
      new NotImplementedError('Database is not configured (DATABASE_URL is not set).');

    return {
      status: 'not_configured',
      provider: 'postgresql',
      query: async () => {
        throw unconfiguredError();
      },
      withTransaction: async () => {
        throw unconfiguredError();
      },
      withUserScope: async () => {
        throw unconfiguredError();
      },
      close: async () => undefined,
      getSafeInfo: () => ({
        provider: 'postgresql',
        status: 'not_configured',
      }),
    };
  }

  const pool =
    injectedPool ??
    new Pool({
      connectionString: env.databaseUrl,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });

  const query = async <T extends QueryResultRow = QueryResultRow>(
    sql: string,
    params: readonly unknown[] = [],
  ): Promise<QueryResult<T>> => {
    try {
      return await pool.query<T>(sql, [...params]);
    } catch {
      throw new DatabaseError('Database query failed.');
    }
  };

  const withTransaction = async <T>(fn: (tx: QueryExecutor) => Promise<T>): Promise<T> => {
    let client: PoolClient;
    try {
      client = await pool.connect();
    } catch {
      throw new DatabaseError('Failed to acquire database connection.');
    }

    const txExecutor: QueryExecutor = {
      query: async <R extends QueryResultRow = QueryResultRow>(
        sql: string,
        params: readonly unknown[] = [],
      ) => client.query<R>(sql, [...params]),
    };

    try {
      await client.query('BEGIN');
      const result = await fn(txExecutor);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // Ignore rollback failure if connection already closed
      }
      if (error instanceof DatabaseError) {
        throw error;
      }
      throw new DatabaseError('Database transaction failed and was rolled back.');
    } finally {
      client.release();
    }
  };

  const withUserScope = async <T>(
    userId: string,
    fn: (tx: QueryExecutor) => Promise<T>,
  ): Promise<T> => {
    if (!userId.trim()) {
      throw new DatabaseError('Authenticated userId is required for scoped queries.', 400);
    }
    return withTransaction(async (tx) => {
      await tx.query(`SELECT set_config('app.current_user_id', $1, true)`, [userId]);
      return fn(tx);
    });
  };

  return {
    status: injectedPool ? 'ready' : 'configured_unconnected',
    provider: 'postgresql',
    query,
    withTransaction,
    withUserScope,
    close: async () => {
      await pool.end();
    },
    getSafeInfo: () => ({
      provider: 'postgresql',
      status: injectedPool ? 'ready' : 'configured_unconnected',
    }),
  };
}
