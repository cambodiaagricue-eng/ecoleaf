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
    const purpose = body.purpose === "reset" ? "reset" : "register";

    if (!isValidTelegramNumber(telegramNumber) || !/^\d{4,8}$/.test(otp)) {
      return NextResponse.json(
        { error: "Enter a valid phone number and verification code." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const verification = await InvestorGatewayVerification.findOne({
      telegramNumber,
      purpose,
      verifiedAt: null,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!verification) {
      return NextResponse.json(
        { error: "The verification code has expired. Please request a new code." },
        { status: 400 },
      );
    }

    const result = await checkTelegramGatewayVerification(
      verification.requestId,
      otp,
    );

    verification.rawStatus = result.rawStatus;

    if (!result.ok) {
      await verification.save();
      return NextResponse.json(
        { error: "The verification code is not correct." },
        { status: 400 },
      );
    }

    verification.verifiedAt = new Date();
    await verification.save();

    const user = await InvestorUser.findOneAndUpdate(
      { telegramNumber },
      purpose === "reset"
        ? {
            isPhoneVerified: true,
            resetPasswordAllowedUntil: new Date(Date.now() + 10 * 60 * 1000),
          }
        : { isPhoneVerified: true },
      { new: true, upsert: purpose === "register" },
    );

    return NextResponse.json({
      ok: true,
      registrationComplete: Boolean(user?.registrationComplete),
      phoneVerified: Boolean(user?.isPhoneVerified),
    });
  } catch (error) {
    console.error("Failed to verify investor Gateway code", error);
    return NextResponse.json(
      { error: "Unable to verify this Telegram code right now." },
      { status: 500 },
    );
  }
}
