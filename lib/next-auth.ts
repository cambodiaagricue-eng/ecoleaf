import bcrypt from "bcryptjs";
import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectToDatabase } from "@/lib/mongoose";
import { normalizeTelegramNumber } from "@/lib/investor-auth";
import { InvestorUser } from "@/models/InvestorUser";

export const authOptions: AuthOptions = {
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET || process.env.ADMIN_SESSION_SECRET,
  pages: {
    signIn: "/investor-login",
  },
  providers: [
    CredentialsProvider({
      name: "Investor Login",
      credentials: {
        telegramNumber: { label: "Telegram phone number", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const telegramNumber = normalizeTelegramNumber(
          credentials?.telegramNumber ?? "",
        );
        const password = credentials?.password ?? "";

        if (!telegramNumber || !password) {
          return null;
        }

        await connectToDatabase();

        const user = await InvestorUser.findOne({ telegramNumber });

        // Account must exist and be fully registered
        if (!user || !user.registrationComplete || !user.isPhoneVerified) {
          return null;
        }

        // passwordHash must be a non-empty bcrypt hash (starts with "$2")
        // An empty string "" or any non-bcrypt value means the hash was never
        // properly written — reject immediately so the error is explicit.
        if (
          !user.passwordHash ||
          typeof user.passwordHash !== "string" ||
          !user.passwordHash.startsWith("$2")
        ) {
          console.error(
            `[auth] User ${telegramNumber} has no valid passwordHash — registration may be incomplete`,
          );
          return null;
        }

        const passwordMatches = await bcrypt.compare(password, user.passwordHash);

        if (!passwordMatches) {
          return null;
        }

        // Update lastLoginAt without awaiting to keep login fast
        InvestorUser.findByIdAndUpdate(user._id, {
          $set: { lastLoginAt: new Date() },
        })
          .exec()
          .catch((err: unknown) => console.error("[auth] lastLoginAt update failed", err));

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          telegramNumber: user.telegramNumber,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.telegramNumber = (
          user as { telegramNumber?: string }
        ).telegramNumber;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.telegramNumber = token.telegramNumber as string;
      }
      return session;
    },
  },
};
