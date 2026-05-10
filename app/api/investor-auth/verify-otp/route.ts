import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import {
  checkTelegramGatewayVerification,
  isValidTelegramNumber,
  normalizeTelegramNumber,
  type OtpPurpose,
} from "@/lib/investor-auth";
import { InvestorGatewayVerification } from "@/models/InvestorGatewayVerification";
import { InvestorUser } from "@/models/InvestorUser";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      telegramNumber?: string;
      otp?: string;
      purpose?: OtpPurpose;
    };

    const telegramNumber = normalizeTelegramNumber(body.telegramNumber || "");
    const otp = body.otp?.trim() || "";
    const purpose: OtpPurpose = body.purpose === "reset" ? "reset" : "register";

    if (!isValidTelegramNumber(telegramNumber)) {
      return NextResponse.json(
        { error: "Enter the phone number in international format, e.g. +85512345678." },
        { status: 400 },
      );
    }

    if (!/^\d{4,8}$/.test(otp)) {
      return NextResponse.json(
        { error: "Enter the verification code sent to your Telegram." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    // Find the most recent unexpired, unverified record for this number + purpose
    const verification = await InvestorGatewayVerification.findOne({
      telegramNumber,
      purpose,
      verifiedAt: null,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!verification) {
      return NextResponse.json(
        { error: "Verification code has expired or was not found. Please request a new code." },
        { status: 400 },
      );
    }

    // Check the code with Telegram Gateway
    const result = await checkTelegramGatewayVerification(
      verification.requestId,
      otp,
    );

    // Always persist the raw status so we can debug failed attempts
    verification.rawStatus = result.rawStatus;

    if (!result.ok) {
      await verification.save();
      return NextResponse.json(
        { error: "That code is incorrect. Please check your Telegram and try again." },
        { status: 400 },
      );
    }

    // Mark verified
    verification.verifiedAt = new Date();
    await verification.save();

    if (purpose === "register") {
      // For registration: mark phone as verified. Use findOneAndUpdate with
      // upsert=true so a doc is created if somehow missing (edge case).
      const user = await InvestorUser.findOneAndUpdate(
        { telegramNumber },
        { $set: { isPhoneVerified: true } },
        { new: true, upsert: true },
      );

      return NextResponse.json({
        ok: true,
        registrationComplete: Boolean(user?.registrationComplete),
        phoneVerified: true,
      });
    }

    // For password reset: the user MUST already exist and be complete.
    // Open a 15-minute reset window by setting resetPasswordAllowedUntil.
    // Use $set explicitly so Mongoose tracks the change even if the field
    // previously held a stale/null value.
    const resetWindowMs = 15 * 60 * 1000; // 15 minutes
    const resetWindowExpiry = new Date(Date.now() + resetWindowMs);

    const user = await InvestorUser.findOneAndUpdate(
      { telegramNumber, registrationComplete: true },
      {
        $set: {
          isPhoneVerified: true,
          resetPasswordAllowedUntil: resetWindowExpiry,
        },
      },
      { new: true },
    );

    if (!user) {
      return NextResponse.json(
        { error: "No completed investor account found for this phone number." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ok: true,
      registrationComplete: true,
      phoneVerified: true,
    });
  } catch (error) {
    console.error("Failed to verify investor Gateway OTP", error);
    return NextResponse.json(
      { error: "Unable to verify this code right now. Please try again." },
      { status: 500 },
    );
  }
}
