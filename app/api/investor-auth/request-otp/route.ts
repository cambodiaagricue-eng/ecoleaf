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
    const purpose = body.purpose === "reset" ? "reset" : "register";

    if (!isValidTelegramNumber(telegramNumber)) {
      return NextResponse.json(
        { error: "Enter the phone number in international format, for example +85512345678." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const existingUser = await InvestorUser.findOne({ telegramNumber });

    if (purpose === "reset" && !existingUser?.registrationComplete) {
      return NextResponse.json(
        { error: "No completed investor account was found for this phone number." },
        { status: 404 },
      );
    }

    if (purpose === "register" && !existingUser) {
      await InvestorUser.create({ telegramNumber });
    }

    const requestId = await sendTelegramGatewayVerification(telegramNumber);

    await InvestorGatewayVerification.create({
      telegramNumber,
      requestId,
      purpose,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to request investor Gateway verification", error);
    return NextResponse.json(
      { error: "Unable to send the Telegram verification code right now." },
      { status: 500 },
    );
  }
}
