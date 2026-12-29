import { defineConfig } from "vitest/config";

export default defineConfig({
  // Lets tests understand "@/..." imports.
  resolve: { tsconfigPaths: true },
  test: {
    env: {
      // Safety net: this path does not exist, so a test that forgets to create
      // its own database fails instead of touching the real dev.db.
      PAPERTRAIL_DATABASE_URL: "file:./no-such-folder/test.db",
    },
  },
});
