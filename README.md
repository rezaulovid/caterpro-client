# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
# caterpro-client

## Authentication configuration

Better Auth and the Google OAuth callback are hosted by this Next.js app. Set
these variables in the Next.js server environment (local `.env`, deployment
secrets, or equivalent):

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_URL` | Public origin of this app, such as `http://localhost:3000`; use the production HTTPS origin when deployed. |
| `BETTER_AUTH_SECRET` | Private Better Auth signing secret. |
| `MONGODB_URI` | Private MongoDB connection string. |
| `MONGODB_DB` | Database used by Better Auth; defaults to `caterpro` and must match the Express server's `MONGODB_DB`. |
| `GOOGLE_CLIENT_ID` | Google OAuth web client ID. |
| `GOOGLE_CLIENT_SECRET` | Private Google OAuth client secret. |

Do not use a `NEXT_PUBLIC_` prefix for the Google client secret or Better Auth
secret. Google credentials are only read by the server-side Better Auth
configuration. If either Google credential is missing, Google sign-in is
disabled while email/password authentication remains available.

In Google Cloud Console, create an OAuth client ID for a **Web application**.
Add the app origin under **Authorized JavaScript origins** and the callback
under **Authorized redirect URIs**:

| Environment | Authorized JavaScript origin | Authorized redirect URI |
| --- | --- | --- |
| Local | `http://localhost:3000` | `http://localhost:3000/api/auth/callback/google` |
| Production | Exact public origin configured as `BETTER_AUTH_URL` | `${BETTER_AUTH_URL}/api/auth/callback/google` |

The production origin and `BETTER_AUTH_URL` must match the deployed public
origin. The Google OAuth consent configuration should allow the `openid`,
`email`, and `profile` scopes requested by Better Auth.

Account linking keeps Better Auth's verified-email protections enabled:
Google must report a verified email, the email must match, and an existing
local account must already have a verified email before implicit linking.
Existing password users can continue to sign in with email and password.
