@AGENTS.md

# PaperTrail
I am a beginner. Explain simply, make small changes, and ask before adding libraries.
Stack: Next.js, TypeScript, Prisma, SQLite, Vitest. Check current docs for setup, do not rely on memory.

## Rules
- Today is 2027-01-11, defined in ONE file only. Use it for business rules and stageSince. Never use the system date for those.
- History is the one exception: changedAt stores the real date and time (UTC) of each change.
- Dates are YYYY-MM-DD strings; do date maths in UTC (I am in IST, avoid timezone shifts).
- Working days are Monday to Friday. Ignore holidays. Day 1 is the first working day after receivedOn.
- Targets: POLICE_CERT 10, APOSTILLE 7, FINGERPRINT 3.
- Stages: RECEIVED > DOCS_CHECKED > SUBMITTED > ISSUED > DELIVERED, one step forward at a time.
- Hold allowed from any stage except DELIVERED, reason required. Unhold returns to heldFrom.
- LATE: due date before today and not delivered. AT_RISK: due today or in the next 2 working days, not delivered.
- Hold does not change the due date.
- All rules live in pure functions in lib/ and are enforced on the server.
- Every change writes a history row (what, when, who) in the same transaction.
