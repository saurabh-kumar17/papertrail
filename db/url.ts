// The default means no .env file is needed. Tests override it to use a
// temporary database, so they never touch your real one.
export const DATABASE_URL =
  process.env.PAPERTRAIL_DATABASE_URL ?? "file:./dev.db";
