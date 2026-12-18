# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Implement React route components that consume the shared API client, display loading and error states accessibly, and render empty or returned data consistently. Keep API transport and UI-specific state handling in the presentation tier.
- Logic tier decision: Implement Express routes and service functions that validate HTTP input, translate valid requests into Mongoose operations, and return documented JSON responses or deliberate 4xx errors.
- Data tier decision: Define required Mongoose schemas for users, teams, activities, and workouts, plus an idempotent seed that preserves unrelated records and links seeded users to the Octocats team.
- Activity tracking approach: Validate object IDs and existing references before creating an activity; calculate positive points from minutes, set the occurrence date, and expose list and create operations through `/api/activities`.
- Team management approach: Validate that a team has a name and mascot, default members to an empty array, and create or list teams with member IDs preserved.
- Leaderboard approach: Aggregate activity points by team, sort totals descending, assign a 1-based rank, and return `teamName`, `totalPoints`, and `rank` entries.
- Workout suggestions approach: Find the user by decoded email, match suggestions to the user's goal or recent activity type, include a clear reason, and return 404-style 4xx behavior when no user exists.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - A failure means a Mongoose schema, required field, relationship, seed fixture, or idempotency rule is incomplete.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - A failure means route behavior, service logic, validation, response shape, aggregation, or workout matching is incomplete.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - A failure means a component is not fetching through the shared client or is missing loading, data, empty, or accessible error behavior.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - A failure means TypeScript types or module compilation are invalid in the backend.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - A failure means TypeScript types, Vite configuration, or the frontend production bundle are invalid.
