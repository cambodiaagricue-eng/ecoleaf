import bcrypt from "bcryptjs";
import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectToDatabase } from "@/lib/mongoose";
import { InvestorUser } from "@/models/InvestorUser";

export const authOptions: AuthOptions = {
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET || process.env.ADMIN_SESSION_SECRET,
  pages: {
    signIn: "/investor-update",
  },
  providers: [
    CredentialsProvider({
      name: "Investor Login",
      credentials: {
        telegramNumber: { label: "Telegram phone number", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const telegramNumber = credentials?.telegramNumber?.trim() || "";
        const password = credentials?.password || "";

        if (!telegramNumber || !password) {
          return null;
        }

        await connectToDatabase();

        const user = await InvestorUser.findOne({ telegramNumber });

        if (
          !user ||
          !user.registrationComplete ||
          !user.isPhoneVerified ||
          !user.passwordHash
        ) {
          return null;
        }

        const passwordMatches = await bcrypt.compare(password, user.passwordHash);

        if (!passwordMatches) {
          return null;
        }

        user.lastLoginAt = new Date();
        await user.save();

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
        token.telegramNumber = (user as { telegramNumber?: string }).telegramNumber;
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
