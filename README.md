<<<<<<< HEAD
# Banana Math Challenge 
=======
# Banana Math Challenge

This is my project for CIS046-3 Software For Enterprise (Assignment 1). It's a web game built around the Banana API from Marc Conrad's site. The API gives you a picture of an equation with one digit missing, and you have to work out which digit (0-9) it is. I used plain JavaScript for the front end, Node.js with Express for the server, and MySQL for the database.

You need to log in to play. Your scores go on a leaderboard, and you can see your own stats and badges on a profile page.

## What the game does

There are three ways to play:

- **Classic**: you get 3 lives and a timer on every puzzle. A wrong answer or running out of time costs a life. The game ends at zero lives.
- **Time Attack**: you get 60 seconds for the whole game, not per puzzle. A wrong answer takes 5 seconds off the clock.
- **Practice**: no timer and no lives. These games don't count on the leaderboard and don't give badges, so it's just for getting used to it.

There are also three difficulty levels. Easy gives 30 seconds per puzzle in Classic mode, medium gives 20 and hard gives 10. The harder levels multiply your points by 1, 2 and 3.

**Scoring:** each correct answer is worth 100 points plus a time bonus of up to 50 (the faster you answer, the bigger the bonus). That total is multiplied by the difficulty and then by a streak bonus, which adds 10% for every answer in a row, up to 5 in a row. So the most you get from the streak is +50%.

**Hints:** you can use up to 3 hints per game. A hint hides some of the digits and leaves 5 options (the right one plus 4 wrong ones). The catch is that a puzzle answered after a hint is worth half the points.

**Achievements:** there are 7 badges. They're First Peel (finish a game), On a Roll (5 correct in a row), Unstoppable (10 in a row), Speed Demon (a correct answer in under 2 seconds), Big Bunch (1000+ points in one game), Hard Hero (5 in a row on hard) and Beat the Clock (800+ in Time Attack).

**Other pages:** the leaderboard can be filtered by mode, difficulty and "this week" or "all time", and it updates live when someone else finishes a game. The profile page shows games played, best score, best streak, accuracy, average answer time, a small chart of recent scores, your badges, and a form to change your password. There's a dark mode and a sound on/off button in the top bar.

## How it works

The browser never talks to the Banana API directly. My server asks the Banana API for a puzzle, saves the right answer in the database, and only sends the picture to the browser. When you answer, the browser sends your guess and the server checks it. The server also does the timing itself, using its own clock. I did it this way because otherwise someone could open the developer tools, read the answer from the page, or change the timer. (There's a 1.5 second allowance for network delay.)

Because of this, the code is split into layers:

- `routes` decide which URL goes where
- `controllers` check the request and send the response
- `services` hold the game rules (scoring, lives, hints, timing)
- `repositories` are the only files that contain SQL

The bits of logic that don't need a database (`scoring.js`, `achievements.js`, `validators.js`) are in their own files so I could test them easily.

## The four themes

### Version control
I used Git for the whole project. `.gitignore` keeps `.env` (which has my passwords) and `node_modules` out of the repository.

> **TO FILL IN (use your real history):** which branches you made, how you wrote commit messages, which tags you used, and one example of a commit where you fixed something. Run `git log --oneline` to remind yourself.

The layered folder structure also helps here, because each file does one job, so changes to one thing rarely touch the others.

### Event-driven programming
There are events in both the browser and the server.

In the browser (`public/js/game.js`), I react to clicks on the number keys, keyboard presses (0-9 for answers, H for a hint), the form submit buttons, and the timer ticking. I also wrote a small event bus (`eventBus.js`) so different parts of the page can talk without calling each other directly. Events on it include `timer:tick`, `timer:expired`, `answer:submitted`, `hint:used`, `achievement:unlocked` and `game:over`. The keypad uses one click listener on the whole container instead of ten separate ones.

On the server (`src/events/`) I used Node's `EventEmitter`. The game service announces `game:started`, `answer:submitted` and `game:over`, and separate listeners handle the logging and the live feed. That way the game rules don't need to know anything about logging or the leaderboard.

For live updates I used Server-Sent Events. When a game finishes, the server pushes a message to every open browser, so the leaderboard and the home page "live feed" change without refreshing. I picked this over WebSockets because the updates only go one way, from server to browser.

### Interoperability
My code works with three other systems:

1. **The Banana API** (REST, JSON over HTTPS). Everything that talks to it is in `src/services/banana.service.js`. It has a 5 second timeout, retries once if a request fails, checks that the response looks right before using it, and keeps 3 puzzles ready in advance so the player isn't waiting between rounds.
2. **My own REST API**, between the browser and the server. All requests go through one function in `public/js/api.js`, and the data is JSON.
3. **MySQL**, using the `mysql2` library with a connection pool. All queries use `?` placeholders instead of putting values into the SQL text, which stops SQL injection.

### Virtual identity
- Passwords are hashed with bcrypt before saving, so the real password is never stored.
- After login the server gives the browser a JWT (valid for 2 hours) in a cookie. The cookie is `httpOnly` (JavaScript on the page can't read it) and `SameSite=strict` (it isn't sent from other websites).
- Every game route checks the cookie first (`src/middleware/requireAuth.js`), and the server checks that a game belongs to the logged-in user.
- After 5 wrong passwords in a row the account is locked for 10 minutes. The error message for a wrong username and a wrong password is the same, so nobody can use it to find out which usernames exist.
- Every POST request must include a custom header (`X-Requested-With`). Another website can't add that to a request, so it protects against CSRF attacks.
- There are rate limits on login, registration and the game routes, and I use the `helmet` library for security headers.
- Usernames are shown on the page with `textContent` instead of `innerHTML`, so a username can't inject a script.

## Database

There are four tables:

- `users`: username, email, password hash, and the lockout fields
- `games`: one row per game (mode, difficulty, score, lives, streak, best streak, hints used, and the Time Attack end time)
- `rounds`: one row per puzzle (the image, the secret solution, the guess, whether it was right, the time taken, and whether a hint was used)
- `user_achievements`: which badges each player has

## Project structure

```
banana-math-challenge/
├── database/        schema.sql (local) and schema_cloud.sql (for a hosted database)
├── src/
│   ├── server.js, app.js
│   ├── config/      database connection
│   ├── routes/      auth, game, leaderboard
│   ├── controllers/
│   ├── services/    game, auth, banana, achievements, scoring, validators
│   ├── repositories/  all the SQL
│   ├── middleware/  requireAuth, csrfGuard, rateLimit, errorHandler
│   └── events/      EventEmitter + live updates
├── public/          the website (HTML, CSS, JS)
├── tests/           Jest tests
└── docs/            testing evidence and Week 8 evidence
```

## API endpoints

| Method | URL | Needs login | What it does |
|---|---|---|---|
| POST | `/api/auth/register` | no | create an account |
| POST | `/api/auth/login` | no | log in and set the cookie |
| POST | `/api/auth/logout` | yes | log out |
| GET | `/api/auth/me` | yes | who am I |
| POST | `/api/auth/password` | yes | change password |
| POST | `/api/games` | yes | start a game (mode + difficulty) |
| POST | `/api/games/:id/answer` | yes | send a guess |
| POST | `/api/games/:id/timeout` | yes | a Classic puzzle timed out |
| POST | `/api/games/:id/hint` | yes | ask for a hint |
| POST | `/api/games/:id/finish` | yes | end the game |
| GET | `/api/leaderboard` | no | top 20 (with filters) |
| GET | `/api/users/me/stats` | yes | my stats and badges |
| GET | `/api/live` | no | live event stream |

## How to run it

You need Node.js, MySQL and Git installed.

1. Run `npm install`.
2. Copy `.env.example` to a new file called `.env` and fill it in: your MySQL password, the database name, and a long random `JWT_SECRET` (at least 16 characters).
3. Log in to MySQL with `mysql -u root -p`, then run `source database/schema.sql`. **This deletes any old database with the same name**, so don't run it if you have data you want to keep.
4. Run `npm start`.
5. Open http://localhost:3000 in a browser. If port 3000 is busy, change `PORT` in `.env` and use that number instead.

To run the tests, use `npm test`. They cover the scoring rules, the achievements and the input validation.

## Using other people's code and AI

I used an AI assistant (Claude, by Anthropic) to help generate the first version of the code. I then ran it, read through it, and changed parts of it. Every code file has a comment at the top saying it was AI-assisted.

> **TO FILL IN (be honest and specific):** list what you wrote or changed yourself (for example: the database name, UI changes, bugs you fixed, anything you rewrote) and what stayed as generated. Also say that you did not use AI for the video.

Other things I used:

- The Banana API by Marc Conrad: https://marcconrad.com/uob/banana/doc.php
- Libraries: express, mysql2, bcryptjs, jsonwebtoken, cookie-parser, helmet, express-rate-limit, dotenv, jest and nodemon.



# Banana Math Challenge
>>>>>>> 90e337d (Update README.md)

CIS046-3 Software For Enterprise, Assignment 1.
Stack: vanilla JavaScript frontend, Node.js + Express backend, MySQL, external Banana API.

## Run locally
1. Install Node.js (LTS), MySQL and Git.
2. `npm install`
3. Copy `.env.example` to `.env`, fill in `DB_PASS` and a long random `JWT_SECRET`.
4. In MySQL: `source database/schema.sql` 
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
