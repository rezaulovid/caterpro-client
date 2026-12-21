# Google OAuth audit and repair

Audit date: 2026-12-21

## Outcome

The local login button now initiates Better Auth's Google authorization flow.
The browser reached Google's account-selection page, and the request used the
callback URL derived from the local Better Auth origin. The full sign-in and
callback exchange were not completed, so this report does not claim that a
Google user was authenticated or persisted.

## Root cause

Two independent local configuration issues prevented a working OAuth flow:

1. The Next.js `.env` contained `NEXT_PUBLIC_GOOGLE_CLIENT_ID` and
   `NEXT_PUBLIC_GOOGLE_CLIENT_SECRET`, but
   [`lib/auth-providers.ts`](../lib/auth-providers.ts) reads the private
   server-side names `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The helper
   therefore returned `null`; the login page disabled the button and showed
   the configuration notice. No OAuth request could start in that state.
2. The Next.js `BETTER_AUTH_URL` did not match the local app origin. Better
   Auth constructs its Google callback from `baseURL` and its default
   `/api/auth` base path, so this mismatch would also have generated a
   callback for the wrong origin after credentials were made available.

The ignored local client `.env` was repaired without displaying or committing
credential values: the two Google variable names were changed to their
server-only names, and `BETTER_AUTH_URL` was aligned with the existing local
app origin (`http://localhost:3000`). No credential values were invented.

The Express `.env` also contains `NEXT_PUBLIC_`-prefixed Google variable
names, but no Express source reads them. They do not configure Better Auth and
are not needed by the API; remove those unused entries from the Express
environment after confirming no external process depends on them.

## Existing authentication architecture

- The installed Better Auth version is **1.7.30**.
- [`lib/auth.ts`](../lib/auth.ts) owns the Better Auth instance, MongoDB
  adapter, email/password authentication, Google provider registration, role
  configuration, and JWT plugin.
- Google is added to `socialProviders` only when both private Google
  credentials are non-empty.
- [`app/api/auth/[...all]/route.ts`](../app/api/auth/%5B...all%5D/route.ts)
  serves Better Auth at `/api/auth`. Better Auth's default callback route is
  `/api/auth/callback/google`.
- [`lib/auth-client.ts`](../lib/auth-client.ts) uses the current application
  origin, and the login and registration forms use
  `authClient.signIn.social`. They provide callback, new-user, and error
  callback URLs, guard repeated clicks, and show a loading state.
- The login page loads provider availability on the server and redirects
  existing sessions using the account's role.
- MongoDB users are stored through the Better Auth MongoDB adapter. The
  client and Express API use `MONGODB_DB` (default `caterpro`).
- Express does **not** host a second Better Auth instance or a Google provider.
  It verifies Better Auth JWTs against
  `${BETTER_AUTH_URL}/api/auth/jwks`, reloads the user and role from MongoDB,
  and applies its existing authorization checks. CORS allows configured
  client origins with credentials.
- The Better Auth admin plugin sets new users' default role to `customer`.
  Manager and admin roles are not accepted from Google profile data; existing
  stored roles are retained.
- Account linking remains enabled with Better Auth's safe defaults: provider
  email must be verified, emails must match, and an existing local account
  must already have a verified email for implicit linking. No trusted-provider
  override was added.

## Files changed

- [`lib/auth-providers.ts`](../lib/auth-providers.ts): audited; already reads
  private Google variables and correctly omits the provider when either is
  missing. No source change was needed.
- [`constants/auth.ts`](../constants/auth.ts): the disabled-provider notice
  now identifies the two server-side variable names and instructs the operator
  to restart the app.
- [`.gitignore`](../.gitignore): allow the safe `.env.example` template to be
  tracked while keeping actual `.env` files ignored.
- [`.env.example`](../.env.example): added a client-side, placeholder-only
  Better Auth environment template. Google values are blank; no secrets are
  committed.
- [`README.md`](../README.md): documented auth variables and derived local
  and production callback configuration without inventing a production host.
- [`lib/auth.ts`](../lib/auth.ts): audited; already uses `MONGODB_DB` with the
  shared `caterpro` default and the MongoDB adapter. No source change was
  needed during this repair.
- Local ignored `client/.env`: renamed the two Google keys and corrected the
  local `BETTER_AUTH_URL`. It is not tracked or included in this report.

The Express auth integration was inspected in
[`src/config/env.ts`](../../caterpro-server/src/config/env.ts),
[`src/db/mongo.ts`](../../caterpro-server/src/db/mongo.ts),
[`src/lib/jwt.ts`](../../caterpro-server/src/lib/jwt.ts), and
[`src/middleware/auth.ts`](../../caterpro-server/src/middleware/auth.ts); no
backend source change was required.

## Environment configuration

### Next.js server environment

Configure these on the machine or hosting service that runs the Next.js app:

- `MONGODB_URI`
- `MONGODB_DB` (use the same database as Express; default `caterpro`)
- `BETTER_AUTH_URL` (the public origin of the Next.js app, with no `/api/auth`
  suffix)
- `BETTER_AUTH_SECRET`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

Do not use `NEXT_PUBLIC_` for the Google client secret or Better Auth secret.
The Google secret belongs only in the server-side Next.js environment.

### Express environment

Express needs `MONGODB_URI`, the same `MONGODB_DB`, and a `BETTER_AUTH_URL`
matching the Next.js auth origin. Its default JWKS URL is
`${BETTER_AUTH_URL}/api/auth/jwks`. Google credentials are not used by the
Express API.

The repository contains no Vercel, Render, Railway, Netlify, Fly.io, or other
deployment manifest, and production hosting settings were not accessible
during this audit. Configure the same private Google variables and production
`BETTER_AUTH_URL` in the actual Next.js hosting environment. Set the Express
`BETTER_AUTH_URL` to that same public Next.js origin.

## Google Cloud Console

Create or select an OAuth client ID of type **Web application**. Configure:

| Environment | Authorized JavaScript origin | Authorized redirect URI |
| --- | --- | --- |
| Local development | `http://localhost:3000` | `http://localhost:3000/api/auth/callback/google` |
| Production | The exact public origin of the deployed Next.js app | `<production BETTER_AUTH_URL>/api/auth/callback/google` |

The production row intentionally uses the actual deployed origin as its
source: no production hostname was present in the repository or deployment
configuration, so a concrete production URL cannot be derived here. The
origin must match `BETTER_AUTH_URL` exactly, use HTTPS, and have no path.
Google's consent configuration must allow the `openid`, `email`, and `profile`
scopes requested by Better Auth.

During the local authorization test, Google displayed the OAuth application
name **“Rental Pro.”** If that is not the intended public CaterPro branding,
update the app name and branding in the Google OAuth consent configuration.

## Tests performed

- Client `npm run typecheck`: passed.
- Client `npm run lint`: passed.
- Client `npm run build`: passed.
- Express `npm run typecheck`: passed.
- Express `npm test`: passed, 37 tests.
- `GET http://localhost:3000/api/auth/jwks`: HTTP 200; one public signing key
  was present. Key contents were not printed.
- Browser check of `/login`: Google button was enabled and the configuration
  warning was absent.
- Clicked **Continue with Google**: navigated to Google's sign-in page. The
  OAuth request used
  `http://localhost:3000/api/auth/callback/google` and requested
  `openid email profile`.
- Simulated the callback error route with `?error=access_denied`: the login
  page displayed the safe Google sign-in error message.
- `git diff --check`: passed.

## Not verified / remaining manual work

- No Google account credentials or consent were supplied, so the Google
  account selection, authorization-code exchange, user creation/linking,
  session persistence after refresh, role-based post-login redirect, logout,
  and an existing email/password account's Google-link behavior were not
  exercised end to end.
- Production OAuth cannot be tested until the production origin and hosting
  environment variables are configured. Add the exact production callback URI
  above to Google Cloud Console.
- The Google consent screen currently identifies the app as “Rental Pro”;
  confirm or change that branding if it is not intended.
