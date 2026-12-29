import { execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Builds an empty database in a temporary folder, using the real migrations. */
export function createTestDatabase() {
  const folder = mkdtempSync(join(tmpdir(), "papertrail-"));
  const url = `file:${join(folder, "test.db")}`;
  execSync("npx --no-install prisma migrate deploy", {
    env: { ...process.env, PAPERTRAIL_DATABASE_URL: url },
    stdio: "pipe",
  });
  return {
    url,
    remove: () => rmSync(folder, { recursive: true, force: true }),
  };
}
