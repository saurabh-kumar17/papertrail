import type { PrismaClient } from "../generated/prisma/client";
import { createDb } from "./client";
import { DATABASE_URL } from "./url";

// "npm run dev" reloads files when you save. Keeping the connection on
// globalThis stops each reload from opening another one.
const store = globalThis as typeof globalThis & { db?: PrismaClient };

export const db = store.db ?? createDb(DATABASE_URL);

if (process.env.NODE_ENV !== "production") store.db = db;
