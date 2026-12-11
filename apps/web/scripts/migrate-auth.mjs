// Creates the better-auth tables (user, session, account, verification) on a
// fresh database. Run once after loading docs/schema.sql. Needs DATABASE_URL.
import pg from 'pg';
import { getMigrations } from 'better-auth/db/migration';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const { runMigrations } = await getMigrations({ database: pool, emailAndPassword: { enabled: true } });
await runMigrations();
await pool.end();
console.log('better-auth tables ready');
