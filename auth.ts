import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import connectMongoDB from "@/lib/mongodb";
import User from "@/models/user";
import { findBlacklisted } from "@/lib/blacklist";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        try {
          await connectMongoDB();
          let existingUser = await User.findOne({ email: user.email });

          // Akun diblokir atau email masuk blacklist: tolak login Google
          if (
            existingUser?.status === "blocked" ||
            (await findBlacklisted({ email: user.email }))
          ) {
            return "/login?error=account_blocked";
          }

          if (!existingUser) {
            existingUser = await User.create({
              name: user.name || "Google User",
              email: user.email,
              password: `google-oauth-${crypto.randomUUID()}`,
              image: user.image || "",
              role: "klien",
            });
          }

          (user as IUserSession)._id = existingUser._id.toString();
          (user as IUserSession).role = existingUser.role;
        } catch (error) {
          console.error("Google signIn DB error:", error);
          return false;
        }
      }
      return true;
    },
  },
});
