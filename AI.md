# How I used AI assistance

I used Cursor's coding agent as a drafting tool. I owned the requirements, the product decisions, the review, and what was allowed to stay in the repo. The agent turned those instructions into a first draft and applied the changes I sent back.

## What I did

I set the scope from the brief and kept the rules that a reviewer will check:

- React with TypeScript, not Vue.
- Sign-up checks for a valid email, a name of at least 3 characters, and a password of at least 8 characters with a letter, a number, and a special character. The same rules exist on the API.
- Sign-in with email and password.
- The welcome heading is exactly "Welcome to the application."
- NestJS, MongoDB, and at least one protected route. I later required notes CRUD on protected routes as well.
- A README, plus logging, error handling, tests, CI, and API docs.

I put the MongoDB connection in `backend/.env` and told the agent to store users and notes there. I named the product Notes App and limited that rename to the product. The database name and the JWT issuer stayed `atlas`.

I reviewed the result against the rubric and chose the order of rework:

1. Production-readiness first. Example env and Compose must not contain a live database URL or JWT secret. Unfinished session files that failed typecheck had to come out.
2. Code quality next. The notes screen had to be smaller modules, the routes had to stay protected, and the signed-in page had to look like a notebook.
3. The expiry message had to be an in-app dialog. I rejected `window.alert`.

I checked the running app at `http://localhost:5174`: sign-in, create, edit, delete, and the session dialog. I am leaving two limits in place on purpose. The access token is in `sessionStorage`, and logout does not revoke it on the server.

## Where the agent drafted code

I used the agent for the first draft of the implementation, under the constraints above.

| I asked for | The agent drafted |
| --- | --- |
| Auth that matches the brief | `backend/src/auth/`, `backend/src/users/`, sign-up and sign-in pages, `ProtectedRoute` |
| MongoDB notes for the signed-in user | `backend/src/notes/`, then `frontend/src/notes/` |
| Safer defaults | Helmet, rate limits, body size limit, global error filter, request log without the body, CORS including `PATCH` and `DELETE` |
| A maintainable client | Split of the notes screen into `NotesBoard`, `NoteComposer`, `NoteCard`, `types.ts`, and `message.ts`; `SessionExpiredDialog` |
| Evidence for the bonus items | Jest and Vitest tests, the auth end-to-end spec, Swagger, GitHub Actions, `README.md` |

I chose React, NestJS, and MongoDB in the prompt. The agent picked the current library versions and the first file layout. I kept that layout after the notes split.

## Prompts that worked

One full paste of the brief was enough. After that, short corrections worked better than repeating the spec.

- "I added the mongo url so i need to use mongo db to store data and make simple crud operations."
- "make it Notes App instead of Atlas."
- The `describe` error, with `backend/src/config/environment.spec.ts` attached, plus "Fix it, verify."
- The rubric, then "give me score." I used that review to pick the next edit. Those scores came from the same assistant, so they are a self-check, not an independent grade.
- "i need to improve Production-readiness."
- "i need to improve code quality and make simple crud operation with protected routes with Creative UI."
- "make session expired alert with custom UI not browser alert."

Asking for a browser check, not only a screenshot, is what confirmed create, edit, delete, and the dialog.

## What I sent back

**Sessions.** I asked for session authentication and an expiry alert. The draft added cookie-session files that did not compile (`SESSION_COOKIE` was missing) while the API was still issuing JWTs. I did not keep that draft. The production pass removed those files. The app uses the bearer token and shows "Your session has expired. Please log in again." in `SessionExpiredDialog`.

**Secrets.** The first draft put a live MongoDB URL and JWT secret in `backend/.env.example` and `docker-compose.yml`. I required placeholders. Real values stay in `backend/.env`. I still need to rotate the Atlas password before sharing the repo. The Jest sample URI is `mongodb+srv://user:secret@cluster.example.net/`, not my cluster. `backend/tsconfig.json` includes Jest types; the build config does not.

**Notes ownership.** A created note could not be updated. The query compared `ownerId` to a string while MongoDB had stored an ObjectId. I required a passing update. `NotesService` now queries `_id` and `ownerId` as ObjectIds, and a bad id returns "Note not found."

**Boot and local run.** Watch mode deleted `dist/main` when incremental compile was on, so `incremental` is false. Port 5173 was already in use on this machine, so I run this app on 5174. My Atlas URI has no database path; startup appends `/atlas` instead of rewriting `.env`.

## What I am not claiming

The agent drafted the modules listed above and applied the edits I sent back. I directed, rejected, and verified that work. I did not type those modules by hand.
