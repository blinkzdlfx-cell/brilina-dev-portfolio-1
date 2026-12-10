import { neon } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from '../../db/schema/index';
import type { WorkerEnv } from '../types';

export type PortfolioDatabase = NeonHttpDatabase<typeof schema>;

export function isDatabaseConfigured(env: WorkerEnv): boolean {
  return Boolean(env.DATABASE_URL && env.DATABASE_URL.trim().length > 0);
}

export function isNeonAuthConfigured(env: WorkerEnv): boolean {
  return Boolean(
    env.NEON_AUTH_BASE_URL?.trim() &&
    env.NEON_AUTH_JWKS_URL?.trim() &&
    env.ADMIN_EMAIL?.trim()
  );
}

export function getDb(env: WorkerEnv): PortfolioDatabase {
  if (!env.DATABASE_URL || !env.DATABASE_URL.trim()) {
    throw new Error('DATABASE_URL is not configured.');
  }
  const sql = neon(env.DATABASE_URL.trim());
  return drizzle(sql, { schema });
}
