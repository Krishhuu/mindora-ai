import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export interface MigrationFile {
  version: string;
  filename: string;
  sql: string;
}

const MIGRATION_FILENAME_PATTERN = /^\d{4}_[a-z0-9_]+\.sql$/;

export async function loadOrderedMigrations(migrationsDir: string): Promise<MigrationFile[]> {
  const entries = await readdir(migrationsDir);
  const sqlFiles = entries
    .filter((name) => MIGRATION_FILENAME_PATTERN.test(name))
    .sort((a, b) => a.localeCompare(b));

  const migrations: MigrationFile[] = [];
  for (const filename of sqlFiles) {
    const sql = await readFile(join(migrationsDir, filename), 'utf8');
    const version = filename.replace(/\.sql$/, '');
    migrations.push({ version, filename, sql });
  }

  return migrations;
}
