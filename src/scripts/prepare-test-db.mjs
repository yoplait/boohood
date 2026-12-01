// Create the isolated test database (if missing) and apply migrations to it.
// Used locally and in CI before `npm test`.
import { execSync } from "node:child_process";
import pg from "pg";

const url = new URL(
  process.env.TEST_DATABASE_URL ??
    "postgresql://boohood:boohood_local_only@localhost:5432/boohood_test?schema=public",
);
const dbName = url.pathname.slice(1);
const admin = new URL(url);
admin.pathname = "/postgres";
admin.search = "";

const client = new pg.Client({ connectionString: admin.toString() });
await client.connect();
const { rowCount } = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName]);
if (!rowCount) await client.query(`CREATE DATABASE "${dbName.replace(/"/g, "")}"`);
await client.end();

execSync("npx prisma migrate deploy", {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: url.toString() },
});
console.log(`Test database ready: ${dbName}`);
