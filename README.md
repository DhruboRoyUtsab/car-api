# car-api

A REST API for car valuation reports, built with [NestJS](https://docs.nestjs.com), TypeORM, and SQLite (via `better-sqlite3`).

Features:

- Email/password auth with salted `scrypt` hashing and cookie-based sessions (`cookie-session`)
- User CRUD (find, update, delete)
- Car reports with an admin approval flow
- Price estimation based on similar approved reports

## Requirements

- Node.js 20+ (ESM project)

## Setup

```bash
$ npm install
```

The app loads its environment from `.env.${NODE_ENV}` (see `src/app.module.ts`). Both files are gitignored, so create them locally:

`.env.development`

```
DB_NAME=db.sqlite
```

`.env.test`

```
DB_NAME=test.sqlite
```

SQLite databases are created automatically on first run (`synchronize: true`).

## Running

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# debug mode
$ npm run start:debug

# production (build first)
$ npm run build
$ npm run start:prod
```

The server listens on `http://localhost:3000`.

> For production, set `NODE_ENV` accordingly (e.g. `cross-env NODE_ENV=production npm run start:prod`) and provide a matching `.env.production` file — otherwise no env file is loaded.

## API

All requests/responses are JSON. Sessions use a signed cookie — send the `Set-Cookie` value from signup/signin back on subsequent requests. Responses are serialized through DTOs (e.g. users return only `id` and `email`; reports include `userId` instead of the full user).

### Auth — `/auth`

| Method | Path            | Auth required | Body / Query                        | Description                          |
| ------ | --------------- | ------------- | ----------------------------------- | ------------------------------------ |
| POST   | `/auth/signup`  | —             | `{ "email", "password" }`           | Create user and start a session      |
| POST   | `/auth/signin`  | —             | `{ "email", "password" }`           | Sign in and start a session          |
| POST   | `/auth/signout` | —             | —                                   | Clear the session                    |
| GET    | `/auth/whoami`  | Session       | —                                   | Currently signed-in user             |
| GET    | `/auth/:id`     | —             | —                                   | User by id                           |
| GET    | `/auth?email=`  | —             | `email`                             | All users with a given email         |
| PATCH  | `/auth/:id`     | —             | `{ "email"?, "password"? }`         | Update user                          |
| DELETE | `/auth/:id`     | —             | —                                   | Delete user                          |

### Reports — `/reports`

| Method | Path            | Auth required | Body / Query                                                                     | Description                          |
| ------ | --------------- | ------------- | -------------------------------------------------------------------------------- | ------------------------------------ |
| GET    | `/reports`      | —             | `make`, `model`, `lng`, `lat`, `year`, `mileage`                                  | Estimate price from approved reports |
| POST   | `/reports`      | Session       | `{ "make", "model", "year", "mileage", "lng", "lat", "price" }`                   | Create a report (unapproved)         |
| PATCH  | `/reports/:id`  | Admin         | `{ "approved": true \| false }`                                                   | Approve/reject a report              |

Validation (enforced by a global `ValidationPipe` with whitelisting):

- `year`: integer, 1930–2050 · `mileage` / `price`: 0–1,000,000
- Estimate query params are strings and are transformed to numbers automatically
- The estimate returns `{ "price": <average> }`, or `null` when no approved reports match

> Note: the `admin` column defaults to `true`, so new users can approve reports out of the box. Change the default in `src/users/user.entity.ts` if that's not what you want.

## Tests

Tests run with [Vitest](https://vitest.dev) (`NODE_ENV=test`).

```bash
# unit tests
$ npm run test

# e2e tests (boots the real app against test.sqlite; DB is reset between tests)
$ npm run test:e2e

# coverage
$ npm run test:cov

# lint (oxlint, type-aware)
$ npm run lint
```

## Manual requests

HTTP files for [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client)-style tools live at `src/users/requests.http` and `src/reports/requests.http`.

## Project structure

```
src/
├── main.ts                  # bootstrap (Express app, port 3000)
├── app.module.ts            # root module: TypeORM, config, session middleware, global pipe
├── users/                   # /auth routes, AuthService (hashing), UsersService, entities, DTOs
│   ├── middlewares/         # resolves the session user into req.currentUser
│   └── decorators/          # @CurrentUser() param decorator
├── reports/                 # /reports routes, estimate query, approval flow
├── guards/                  # AuthGuard (session), AdminGuard (admin flag)
└── interceptors/            # @Serialize() response DTO interceptor
```

## Notes

- Pure ESM (`"type": "module"`, `module`/`moduleResolution: nodenext`) — relative imports in TypeScript use `.js` extensions.
- Database access goes through TypeORM's `better-sqlite3` driver.
- Session cookie keys are hardcoded in `src/app.module.ts` — move them to env config before any real deployment.

## License

Private project — unlicensed.
