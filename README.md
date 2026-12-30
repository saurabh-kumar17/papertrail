# PaperTrail

A small app for tracking document orders (police certificates, apostilles and fingerprints): where each order is, when it is due, and which ones to work on first.

Built with Next.js, TypeScript, Prisma, SQLite and Vitest.

## Setup

You need Node.js 22.12 or later (22 or 24 recommended). No `.env` file is needed.

```
npm install
npm test
npm run dev
```

Then open http://localhost:3000.

- `npm run dev` creates or updates the database (`dev.db`) and adds the sample orders from `data/orders.json`. Orders that already exist are left alone, so restarting never undoes changes or history.
- `npm test` uses temporary databases and never touches `dev.db`.

## Pages

| Page | What it does |
|---|---|
| `/ops` | All orders, with labels, filters, and move, hold and unhold buttons. `/` redirects here. |
| `/ops/today` | The 10 orders to work on first, with a reason for each. On-hold orders are listed separately. |
| `/ops/<reference>` | One order with its full history, in Indian time. |
| `/status` | For customers: enter a reference and email to see the service, a plain-language status and the date it last changed. |

## Rules

The rules are pure functions in `lib/`. The API routes enforce them on the server.

- **Today** is fixed at 2027-01-11 in `lib/today.ts`. Only history uses the real clock.
- **Due date:** police certificate 10, apostille 7, fingerprint 3 working days. Working days are Monday to Friday, holidays are ignored, and day 1 is the first working day after the order was received.
- **Stages:** RECEIVED > DOCS_CHECKED > SUBMITTED > ISSUED > DELIVERED, one step forward at a time.
- **Hold:** allowed from any stage except DELIVERED, with a reason. Unhold returns to the earlier stage. A hold does not change the due date.
- **Late:** the due date has passed. **At risk:** due today or in the next 2 working days. Delivered orders are neither.
- **History:** each change and its history row (what, when, who) are saved in one transaction.
- **Top 10:** open orders that are not on hold, using the earlier of the due date and the needed-by date as the deadline:
  1. Deadline is today or in the next 2 working days.
  2. Deadline has passed.
  3. Everything else.

  Each group is sorted by earliest deadline, then needed-by date, received date and reference.

## Choices for unclear data

- **Hold with no reason (PT-1009):** imported as it is and shown as "Not recorded". New holds must have a reason.
- **Possible duplicates (PT-1007 and PT-1008):** both are kept and labelled. Orders match if they have the same email, service and received date.
- **Untidy emails (PT-1003):** trimmed and lowercased on import.
- **Needed-by date earlier than the due date (such as PT-1011):** shown as a separate "Will miss needed-by" label. It does not make an order late or at risk, but it does count in the top 10.

## API routes

All routes are `POST` and take JSON.

| Route | Required fields |
|---|---|
| `/api/orders/<reference>/advance` | `staffName`, `expectedStage` |
| `/api/orders/<reference>/hold` | `staffName`, `reason` |
| `/api/orders/<reference>/unhold` | `staffName` |
| `/api/status` | `reference`, `email` |

Responses: `200` success, `400` missing field, `404` not found, `409` refused by a rule.

- `expectedStage` is the stage the sender last saw. If the order has already moved, the request is refused, so a double click cannot skip a stage.
- `/api/status` returns only the three fields shown on the page, and gives the same error for a wrong reference and a wrong email.

Example of a refused move, in Windows cmd (PT-1005 is already delivered):

```bat
curl -i -X POST http://localhost:3000/api/orders/PT-1005/hold -H "Content-Type: application/json" -d "{\"staffName\":\"Test\",\"reason\":\"Test hold\"}"
```

## Known gaps

- **No login.** Anyone who can reach the app can open `/ops` and change orders. The staff name is typed in and not checked.
- **No limit on status guesses.** References are easy to guess, so someone who knows a customer's email could keep trying numbers on `/status`.
- **`npm audit` reports 4 high-severity warnings.** They come from packages used by Prisma 7's command-line tool. The suggested `npm audit fix --force` would install Prisma 8, a breaking change, so it has not been applied.

## Part 2 explanation
The page suggests up to 10 open orders, leaving out delivered and on-hold ones (held orders are listed separately). An order's deadline is the earlier of its due date and the customer's needed-by date. Orders are ranked in three groups:

1. Deadline today or within 2 working days, because they can still be saved.
2. Deadline already passed, oldest first.
3. Everything else, earliest deadline first.

Each pick shows a reason, so the operations lead can disagree with it.

**Where it picks badly:** a submitted order may only be waiting on an outside authority. It can take one of the 10 places although the team can do nothing, while an order they could move is left out.

**What I would ask first:** Which stages can your team actually speed up? Is missing a customer's needed-by date worse than missing our target? Do all orders take the same effort?

## New tool
I used Prisma for the first time, with SQLite. One thing that confused me was that Prisma Studio rejected my database address, `file:./dev.db`, although the app was set up to use it. I checked the data with a read-only query instead.
I built my understanding of the schema and implementation by going through the generated code, understanding how different parts worked, and using Claude to clarify concepts whenever needed. I also reviewed the logic, tested the functionality, and made changes where I found issues or felt the implementation could be improved.

## How I used AI

I used Claude as a supporting tool throughout the development process. It helped me brainstorm the implementation approach, think through edge cases, and refine parts of the README. Claude Code also assisted with writing and testing some of the code.

However, I was involved in the development process by defining the requirements, reviewing the suggested implementations, making decisions about the application logic (such as using API routes and retaining potentially duplicate orders), and testing the behaviour of the application.

I also made changes based on my own review. For example, I noticed that the initial version used a fixed date for recording history, which caused every change to display 11 January 2027. I corrected this so that the application now records the actual date and time of each change.

## Time spent and next steps
I spent about 6 hours. The app has no login, so anyone who knows the address can open `/ops`. The status page does not limit repeated guesses, public holidays are ignored, and `npm audit` reports 4 high-severity warnings.

Next, I would add staff login, limit status page attempts, and let the top 10 skip orders that are waiting on someone else.
