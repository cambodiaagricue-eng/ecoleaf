import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import {
  isValidTelegramNumber,
  normalizeTelegramNumber,
  sendTelegramGatewayVerification,
  type OtpPurpose,
} from "@/lib/investor-auth";
import { InvestorGatewayVerification } from "@/models/InvestorGatewayVerification";
import { InvestorUser } from "@/models/InvestorUser";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      telegramNumber?: string;
      purpose?: OtpPurpose;
    };

    const telegramNumber = normalizeTelegramNumber(body.telegramNumber || "");
    const purpose: OtpPurpose = body.purpose === "reset" ? "reset" : "register";

    if (!isValidTelegramNumber(telegramNumber)) {
      return NextResponse.json(
        { error: "Enter the phone number in international format, e.g. +85512345678." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const existingUser = await InvestorUser.findOne({ telegramNumber });

    if (purpose === "reset") {
      // Must have a fully registered account to reset password
      if (!existingUser || !existingUser.registrationComplete) {
        return NextResponse.json(
          { error: "No completed investor account found for this phone number. Please register first." },
          { status: 404 },
        );
      }
    } else {
      // Register: create a stub user document if none exists yet
      if (!existingUser) {
        await InvestorUser.create({ telegramNumber });
      }
      // If user already has a complete registration, the verify-otp step will
      // detect this and redirect them to login instead.
    }

    // Send OTP via Telegram Gateway
    const requestId = await sendTelegramGatewayVerification(telegramNumber);

    // Store the verification record (10-minute TTL)
    await InvestorGatewayVerification.create({
      telegramNumber,
      requestId,
      purpose,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to request investor Gateway OTP", error);
    return NextResponse.json(
      { error: "Unable to send the Telegram verification code right now. Please try again." },
      { status: 500 },
    );
  }
}
