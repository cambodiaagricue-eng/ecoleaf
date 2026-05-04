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
      name?: string;
      email?: string;
      dob?: string;
      password?: string;
    };

    const telegramNumber = normalizeTelegramNumber(body.telegramNumber || "");
    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const dob = body.dob ? new Date(body.dob) : null;
    const password = body.password || "";

    if (!isValidTelegramNumber(telegramNumber)) {
      return NextResponse.json(
        { error: "Verify your Telegram phone number first." },
        { status: 400 },
      );
    }

    if (!name || !email || !dob || Number.isNaN(dob.getTime())) {
      return NextResponse.json(
        { error: "Please enter your name, email, and date of birth." },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const user = await InvestorUser.findOne({ telegramNumber });

    if (!user?.isPhoneVerified) {
      return NextResponse.json(
        { error: "Please verify your Telegram phone number before registering." },
        { status: 403 },
      );
    }

    user.name = name;
    user.email = email;
    user.dob = dob;
    user.passwordHash = await bcrypt.hash(password, 12);
    user.registrationComplete = true;
    await user.save();

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to complete investor registration", error);
    return NextResponse.json(
      { error: "Unable to complete registration right now." },
      { status: 500 },
    );
  }
}
