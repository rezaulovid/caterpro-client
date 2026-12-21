import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { admin, jwt } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { getGoogleProviderConfig } from "@/lib/auth-providers";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  TERMS_REQUIRED_MESSAGE,
  normalizePhoneNumber,
  validateFullName,
  validatePhoneNumber,
} from "@/lib/auth-validation";


const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Missing MONGODB_URI environment variable");
}

const databaseName = process.env.MONGODB_DB?.trim() || "caterpro";

const betterAuthUrl = process.env.BETTER_AUTH_URL?.trim();
if (!betterAuthUrl) {
  throw new Error("Missing BETTER_AUTH_URL environment variable");
}

const betterAuthSecret = process.env.BETTER_AUTH_SECRET?.trim();
if (!betterAuthSecret) {
  throw new Error("Missing BETTER_AUTH_SECRET environment variable");
}

const client = new MongoClient(uri, {
  maxPoolSize: 10,
});

const clientPromise = client.connect();

const db = (await clientPromise).db(databaseName);




/**
 * CaterPro access control, stored on the BetterAuth `user.role` field by the
 * admin plugin. New accounts always start as `customer`; `catering_manager`
 * and `admin` are assigned by an administrator — never self-assigned.
 */
const accessControl = createAccessControl(defaultStatements);

const roles = {
  admin: accessControl.newRole({
    user: [...defaultStatements.user],
    session: [...defaultStatements.session],
  }),
  catering_manager: accessControl.newRole({
    user: [],
    session: [],
  }),
  customer: accessControl.newRole({
    user: [],
    session: [],
  }),
};

/**
 * Wraps a validator as a Standard Schema so BetterAuth can validate custom
 * user fields on every endpoint that accepts them as input.
 */
function createFieldValidator(validate: (value: unknown) => string | undefined) {
  return {
    "~standard": {
      version: 1 as const,
      vendor: "caterpro",
      validate(value: unknown) {
        const message = validate(value);
        return message ? { issues: [{ message }] } : { value };
      },
    },
  };
}

/** BetterAuth endpoint path for public email/password self-registration. */
const SIGN_UP_EMAIL_PATH = "/sign-up/email";

// Google is registered only when both OAuth credentials exist; otherwise the
// provider is left out entirely and the login/registration pages disable it.
const googleProvider = getGoogleProviderConfig();

export const auth = betterAuth({
  baseURL: betterAuthUrl,
  secret: betterAuthSecret,
  database: mongodbAdapter(db, {
    client,
    // The project's default MongoDB connection is a standalone local server,
    // which does not support multi-document transactions. Disable them so
    // sign-up/sign-in work on both standalone and replica-set deployments.
    transaction: false,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    maxPasswordLength: PASSWORD_MAX_LENGTH,
  },
  account: {
    accountLinking: {
      enabled: true,
    },
  },
  user: {
    additionalFields: {
      // Mirrors the backend's optional `user.phone` field. Optional at the
      // schema level so Google sign-up keeps working; required (and validated)
      // for public email registration in the database hook below.
      phone: {
        type: "string",
        required: false,
        input: true,
        validator: {
          input: createFieldValidator((value) =>
            typeof value === "string"
              ? validatePhoneNumber(value)
              : "Please enter a valid phone number (7–15 digits)."
          ),
        },
      },
      // Record of Terms & Privacy acceptance at registration. Never returned
      // in session/user responses. Not marked required in the schema because
      // OAuth users do not submit this form; the registration hook enforces it.
      termsAccepted: {
        type: "boolean",
        required: false,
        input: true,
        returned: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        /**
         * Server-side validation for public self-registration plus
         * least-privilege role assignment. Runs for every user creation, so
         * only the email sign-up path is constrained here; Google and
         * admin-created accounts follow their own flows.
         */
        before: async (user, context) => {
          if (context?.path !== SIGN_UP_EMAIL_PATH) return;

          const name = typeof user.name === "string" ? user.name.trim() : "";
          const nameError = validateFullName(name);
          if (nameError) {
            throw new APIError("BAD_REQUEST", {
              message: nameError,
              code: "INVALID_NAME",
            });
          }

          const rawPhone = typeof user.phone === "string" ? user.phone : "";
          const phoneError = validatePhoneNumber(rawPhone);
          if (phoneError) {
            throw new APIError("BAD_REQUEST", {
              message: phoneError,
              code: "INVALID_PHONE",
            });
          }

          if (user.termsAccepted !== true) {
            throw new APIError("BAD_REQUEST", {
              message: TERMS_REQUIRED_MESSAGE,
              code: "TERMS_NOT_ACCEPTED",
            });
          }

          return {
            data: {
              ...user,
              name,
              phone: normalizePhoneNumber(rawPhone),
              termsAccepted: true,
              // Public registration can only ever create customers. Managers
              // and admins are promoted by an administrator via the admin plugin.
              role: "customer",
            },
          };
        },
      },
    },
  },
  ...(googleProvider
    ? {
        socialProviders: {
          google: googleProvider,
        },
      }
    : {}),
  plugins: [
    admin({
      defaultRole: "customer",
      adminRoles: ["admin"],
      roles,
    }),
    // Issues short-lived JWTs (and a JWKS endpoint at /api/auth/jwks) so the
    // Express API can verify requests. Tokens are minted server-side only.
    jwt(),
  ],
});
