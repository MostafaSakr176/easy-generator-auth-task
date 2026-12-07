# User authentication

Notes App is a small application with a sign-up form, a sign-in form, and a protected welcome page. The client is React and TypeScript. The API is NestJS with MongoDB, hashed passwords, and short-lived JSON Web Tokens.

## Requirements map

| Requirement | Where it lives |
| --- | --- |
| Email format | `frontend/src/auth/validation.ts`, `SignUpDto` / `SignInDto` |
| Name of at least 3 characters | same validation module and `SignUpDto` |
| Password: 8+ characters, a letter, a number, a special character | `passwordChecks` on the client, `getPasswordErrors` on the API |
| Sign-in with email and password | `POST /api/auth/signin` and `/signin` |
| "Welcome to the application." | `HomePage` |
| Log out | session button on the welcome page |
| Protected endpoint | `GET /api/auth/me` |
| MongoDB | Mongoose `users` collection |

## Stack

- Frontend: React 19, TypeScript, Vite, React Router
- Backend: NestJS 11, MongoDB, Mongoose, Passport JWT, bcrypt
- Docs: OpenAPI at `/api/docs`
- Tests: Jest, Supertest, Vitest
- CI: GitHub Actions

## Prerequisites

- Node.js 20 or newer (22 used in CI)
- npm 10 or newer
- MongoDB 7, either locally or through Docker

## Run it locally

### 1. Start MongoDB

With Docker:

```bash
docker compose up -d mongo
```

Without Docker, from `backend` after installing dependencies:

```bash
npm run db:memory
```

Copy the printed `MONGODB_URI` into `backend/.env`. That database disappears when you stop the command.

### 2. Configure and start the API

```bash
cd backend
copy .env.example .env
```

On macOS or Linux, use `cp .env.example .env`. Replace `JWT_SECRET` with a random string of at least 32 characters:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

```bash
npm install
npm run start:dev
```

- API: http://localhost:3000/api
- OpenAPI: http://localhost:3000/api/docs

### 3. Start the client

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to the API, so the browser talks to one origin.

From the repository root, after both packages are installed and `backend/.env` exists, `npm install` then `npm run dev` starts the API and the client together. MongoDB still has to be running.

## Environment

| Variable | Purpose |
| --- | --- |
| `PORT` | API port. Default `3000`. |
| `MONGODB_URI` | MongoDB connection string. Required. |
| `JWT_SECRET` | HMAC secret. Required, at least 32 characters. |
| `JWT_EXPIRES_IN` | Token lifetime, such as `15m` or `1h`. Default `1h`. |
| `CORS_ORIGIN` | Comma-separated origins. Default `http://localhost:5173`. |
| `BCRYPT_ROUNDS` | Hash cost. Default `12`. Values under 12 are rejected outside tests. |
| `VITE_API_URL` | Client API base. Default `/api`. |

`backend/.env.example` and `docker-compose.yml` contain placeholders only. Put the real MongoDB URL and JWT secret in `backend/.env`. That file is gitignored.

## API

`POST /api/auth/signup`

```json
{ "email": "ada@example.com", "name": "Ada Lovelace", "password": "Password1!" }
```

`201` returns `{ "accessToken", "user": { "id", "email", "name" } }`.

`POST /api/auth/signin`

```json
{ "email": "ada@example.com", "password": "Password1!" }
```

`200` returns the same shape. Unknown emails and wrong passwords both respond with `401` and `Invalid email or password`.

`GET /api/auth/me`

Requires `Authorization: Bearer <accessToken>`. Returns the profile from the database.

`GET /api/health`

Public liveness probe: `{ "status": "ok" }`.

Notes belong to the signed-in user and require the same bearer token. A note is `{ "title", "body" }`.

| Method | Path | Action |
| --- | --- | --- |
| `POST` | `/api/notes` | Create a note |
| `GET` | `/api/notes` | List your notes, newest first |
| `GET` | `/api/notes/:id` | Read one of your notes |
| `PATCH` | `/api/notes/:id` | Update the title, the body, or both |
| `DELETE` | `/api/notes/:id` | Delete one of your notes |

Someone else's note responds with `404`. If `MONGODB_URI` has no database name, the API uses a database named `notes_app`.

Validation errors use `400` with `message` as a string or a list of strings. Duplicate emails use `409`. The password hash is never selected by default and is not part of any response.

Password rules on sign-up:

- at least 8 characters
- at least one ASCII letter
- at least one digit
- at least one character that is not a letter or digit
- at most 72 bytes, because bcrypt would otherwise silently ignore the rest

Sign-in does not re-check complexity, so a later policy change would not lock out existing accounts. It still rejects empty and over-long passwords.

Names are trimmed and must be 3 to 80 characters. Emails are trimmed, stored in lowercase, and must be a valid address of at most 254 characters. Unknown JSON fields are rejected.

## Scripts

| Command | Where | What it does |
| --- | --- | --- |
| `npm run dev` | root | API watch mode and Vite together |
| `npm test` | root | API unit tests, API end-to-end tests, client tests |
| `npm run build` | root | Production builds of both apps |
| `npm run start:dev` | backend | API with reload |
| `npm run test:e2e` | backend | HTTP tests against an in-memory MongoDB |
| `npm run db:memory` | backend | Temporary MongoDB when Docker is not available |
| `npm run dev` | frontend | Client dev server |
| `npm test` | frontend | Validation tests |

## Tests and CI

Backend unit tests cover configuration, the password policy, DTO validation, and the auth service (including the identical error for a missing account and a wrong password). End-to-end tests boot the real Nest application against `mongodb-memory-server` and exercise sign-up, sign-in, and `GET /api/auth/me`.

GitHub Actions runs typecheck, tests, and production builds for both packages on Node.js 22.

## Docker

Create `backend/.env` first (the API container reads `JWT_SECRET` from it), then:

```bash
docker compose up --build
```

- Client: http://localhost:8080
- API and docs through that same origin: http://localhost:8080/api/docs
- Direct API: http://localhost:3000/api

The browser calls `/api` on the web container. Nginx forwards those requests to the API, so the client does not depend on cross-origin calls in this setup.

## Security notes

- Passwords are hashed with bcrypt. The dummy comparison for unknown emails keeps sign-in timing from advertising which addresses exist.
- Tokens are HS256, pinned to issuer `atlas`, and expire. The profile endpoint loads the user from MongoDB, so a deleted account cannot keep using an old token.
- The browser keeps the access token in `sessionStorage` and sends it as a bearer token. Closing the tab ends that copy of the session. Log out removes it. When the token expires, the client shows a notice and returns to sign-in. A further hardening step is to move the token into an HttpOnly cookie and add CSRF protection.
- Credentials are not committed. `backend/.env` is gitignored. The example env file uses a local MongoDB URL and a placeholder secret.
- Helmet, a 16kb JSON body limit, and rate limits are enabled. Auth routes are tighter than the global limit: 5 sign-ups and 10 sign-ins per minute per IP. The in-memory limiter is per process; more than one API instance needs a shared store such as Redis.
- Request logs include the method, path, status, and duration. They do not include the body, so passwords are not written to the log. Server errors return `Internal server error` and keep the stack trace in the server log.
- Startup fails when `JWT_SECRET` is missing or shorter than 32 characters.

## Layout

```
backend/src
  auth/        sign-up, sign-in, JWT strategy, password policy
  users/       Mongoose user model
  health/      liveness probe
  config/      environment checks
  common/      exception filter and request logging
frontend/src
  pages/       sign-up, sign-in, welcome
  auth/        session state and field validation
  api/         fetch client
```
