-- Replace the changedOn date with changedAt, a real date and time.
-- SQLite cannot change a column's type, so we build a new table, copy every
-- row across, and then swap the tables.
-- Old rows only recorded a date, so they become midnight UTC on that date.
CREATE TABLE "new_HistoryEntry" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "orderId" INTEGER NOT NULL,
    "what" TEXT NOT NULL,
    "changedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changedBy" TEXT NOT NULL,
    CONSTRAINT "HistoryEntry_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

INSERT INTO "new_HistoryEntry" ("id", "orderId", "what", "changedAt", "changedBy")
SELECT "id", "orderId", "what", "changedOn" || 'T00:00:00.000+00:00', "changedBy"
FROM "HistoryEntry";

DROP TABLE "HistoryEntry";
ALTER TABLE "new_HistoryEntry" RENAME TO "HistoryEntry";

CREATE INDEX "HistoryEntry_orderId_idx" ON "HistoryEntry"("orderId");
