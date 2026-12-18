import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { getGoogleProviderConfig } from "@/lib/auth-providers";

const client = new MongoClient(
  process.env.MONGODB_URI ?? "mongodb://localhost:27017/database"
);
const db = client.db(process.env.MONGODB_DB ?? "caterpro");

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

// Google is registered only when both OAuth credentials exist; otherwise the
// provider is left out entirely and the login page disables its button.
const googleProvider = getGoogleProviderConfig();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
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
  ],
});
