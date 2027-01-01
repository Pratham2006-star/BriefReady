import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { query, closeDatabasePool } from "./config/database";

async function migrate() {
  const migrationPath = resolve(__dirname, "../../database/migrations/001_core.sql");
  const migration = await readFile(migrationPath, "utf8");
  await query(migration);
  console.log("Database schema is up to date.");
}

migrate()
  .catch((error: unknown) => {
    console.error("Database migration failed:", error);
    process.exitCode = 1;
  })
  .finally(closeDatabasePool);
