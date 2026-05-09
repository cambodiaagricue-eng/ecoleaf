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

    if (!name) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    if (!dob || Number.isNaN(dob.getTime())) {
      return NextResponse.json({ error: "Enter a valid date of birth." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const user = await InvestorUser.findOne({ telegramNumber });

    if (!user) {
      return NextResponse.json(
        { error: "No account found for this phone number. Please start registration again." },
        { status: 404 },
      );
    }

    if (!user.isPhoneVerified) {
      return NextResponse.json(
        { error: "Please verify your Telegram phone number before completing registration." },
        { status: 403 },
      );
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 12);

    // Use findOneAndUpdate with $set to guarantee every field is written atomically —
    // avoids Mongoose dirty-tracking issues on freshly-loaded documents.
    const updated = await InvestorUser.findOneAndUpdate(
      { telegramNumber },
      {
        $set: {
          name,
          email,
          dob,
          passwordHash,
          registrationComplete: true,
        },
      },
      { new: true },
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Unable to complete registration. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to complete investor registration", error);
    return NextResponse.json(
      { error: "Unable to complete registration right now." },
      { status: 500 },
    );
  }
}
