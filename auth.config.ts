import Google from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { CredentialsSignin, type NextAuthConfig } from "next-auth";

// Kode ini diteruskan ke halaman login (res.code) agar pesan "akun diblokir" bisa ditampilkan.
class AccountBlockedError extends CredentialsSignin {
  code = "account_blocked";
}

export const authConfig = {
  theme: {
    logo: "/elavor.png",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const baseUrl =
            process.env.NEXTAUTH_URL ||
            process.env.AUTH_URL ||
            "http://localhost:3000";

          const result = await fetch(`${baseUrl}/api/user/verify`, {
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          if (result.status === 403) throw new AccountBlockedError();
          if (!result.ok) return null;
          return await result.json();
        } catch (error) {
          if (error instanceof AccountBlockedError) throw error;
          console.error("Authorize error:", error);
          return null;
        }
      },
    }),
    Google,
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = (user as IUserSession).role || "klien";
        token.id = (user as IUserSession)._id || user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session?.user) {
        (session.user as IUserSession).role = token.role as string;
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
