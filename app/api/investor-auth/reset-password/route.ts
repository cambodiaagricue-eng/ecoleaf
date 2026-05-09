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

    if (!isValidTelegramNumber(telegramNumber)) {
      return NextResponse.json(
        { error: "Enter the phone number in international format, e.g. +85512345678." },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    // Fetch the user and verify the reset window is open
    const user = await InvestorUser.findOne({ telegramNumber });

    if (!user) {
      return NextResponse.json(
        { error: "No investor account found for this phone number." },
        { status: 404 },
      );
    }

    if (!user.registrationComplete) {
      return NextResponse.json(
        { error: "This account has not completed registration." },
        { status: 403 },
      );
    }

    // resetPasswordAllowedUntil must be a future date (set by verify-otp)
    const allowedUntil = user.resetPasswordAllowedUntil
      ? new Date(user.resetPasswordAllowedUntil)
      : null;

    if (!allowedUntil || allowedUntil.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Your reset window has expired. Please verify your Telegram number again." },
        { status: 403 },
      );
    }

    // Hash the new password
    const passwordHash = await bcrypt.hash(password, 12);

    // Use findOneAndUpdate with $set to guarantee the write — avoids Mongoose
    // dirty-tracking issues when assigning directly to a fetched document.
    const updated = await InvestorUser.findOneAndUpdate(
      { telegramNumber },
      {
        $set: { passwordHash },
        $unset: { resetPasswordAllowedUntil: "" },
      },
      { new: true },
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Unable to update password. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to reset investor password", error);
    return NextResponse.json(
      { error: "Unable to reset password right now. Please try again." },
      { status: 500 },
    );
  }
}
