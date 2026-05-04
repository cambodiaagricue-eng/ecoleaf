import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import {
  isValidTelegramNumber,
  normalizeTelegramNumber,
} from "@/lib/investor-auth";
import { InvestorUser } from "@/models/InvestorUser";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      telegramNumber?: string;
      password?: string;
    };
    const telegramNumber = normalizeTelegramNumber(body.telegramNumber || "");
    const password = body.password || "";

    if (!isValidTelegramNumber(telegramNumber) || password.length < 8) {
      return NextResponse.json(
        { error: "Verify Telegram and enter a password of at least 8 characters." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const user = await InvestorUser.findOne({ telegramNumber });

    if (
      !user?.registrationComplete ||
      !user.resetPasswordAllowedUntil ||
      user.resetPasswordAllowedUntil < new Date()
    ) {
      return NextResponse.json(
        { error: "Please verify Telegram before creating a new password." },
        { status: 403 },
      );
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    user.resetPasswordAllowedUntil = null;
    await user.save();

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to reset investor password", error);
    return NextResponse.json(
      { error: "Unable to reset password right now." },
      { status: 500 },
    );
  }
}
