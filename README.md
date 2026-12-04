# Banana Math Challenge v2 (Advanced)

CIS046-3 Software For Enterprise, Assignment 1.
Stack: vanilla JavaScript frontend, Node.js + Express backend, MySQL, external Banana API.

## Run locally
1. Install Node.js (LTS), MySQL and Git.
2. `npm install`
3. Copy `.env.example` to `.env`, fill in `DB_PASS` and a long random `JWT_SECRET`.
4. In MySQL: `source database/schema.sql` (WARNING: deletes any old `banana_math` database).
5. `npm start`, then open http://localhost:3000
6. Tests: `npm test`

## Features
- 3 modes: Classic (3 lives), Time Attack (60s total, wrong = -5s), Practice (unranked)
- 3 difficulties, streak multiplier, time bonus, hints (5 options, half points)
- 7 achievements, live leaderboard with filters, profile page with stats chart
- Dark/light theme, sound effects, responsive UI

## Four themes: where to find them
- **Version control**: Git history, branches and tags. Layers: routes -> controllers -> services -> repositories; pure logic split out (`scoring.js`, `achievements.js`, `validators.js`) so it is unit tested.
- **Event-driven**: browser DOM events + custom event bus (`public/js/game.js`, `eventBus.js`); server `EventEmitter` (`src/events/`); Server-Sent Events live feed (`src/events/live.js`).
- **Interoperability**: Banana REST API with retry + pre-fetch buffer (`src/services/banana.service.js`); own REST/JSON API (`public/js/api.js`); MySQL via mysql2 (`src/config/db.js`).
- **Virtual identity**: bcrypt hashing, JWT in httpOnly SameSite cookie, account lockout after 5 failed logins, CSRF header guard, rate limiting, change-password (`src/services/auth.service.js`, `src/middleware/`).

## Deploying online (optional)
See the guide given with this project: push to GitHub, create a cloud MySQL, run `database/schema_cloud.sql`
on it, create a Node web service (start command `npm start`) and set the environment variables
from `.env.example` (use `NODE_ENV=production`, and `DB_SSL=true` if your provider needs it).

## References and acknowledgements (REQUIRED by the brief)
- Banana API by Marc Conrad: https://marcconrad.com/uob/banana/doc.php
- The code scaffold was generated with an AI assistant (Claude, Anthropic), then reviewed, run and
  adapted by me. Every code file has a comment saying so.
  EDIT THIS SECTION to state honestly which parts YOU wrote or changed.
- Libraries: express, mysql2, bcryptjs, jsonwebtoken, cookie-parser, helmet, express-rate-limit, dotenv, jest, nodemon.
