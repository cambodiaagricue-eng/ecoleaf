import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { InvestorLead } from "@/models/InvestorLead";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      interest?: string;
      budget?: string;
      message?: string;
      source?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const interest = body.interest?.trim() ?? "";

    if (!name || !email || !phone || !interest) {
      return NextResponse.json(
        { error: "Please complete all investor fields." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const requestHeaders = await headers();

    await InvestorLead.create({
      name,
      email,
      phone,
      interest,
      budget: body.budget?.trim() || "",
      message: body.message?.trim() || "",
      source: body.source?.trim() || "website-investor",
      ipAddress:
        requestHeaders.get("x-forwarded-for") ||
        requestHeaders.get("x-real-ip") ||
        "",
      userAgent: requestHeaders.get("user-agent") || "",
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to create investor lead", error);
    return NextResponse.json(
      { error: "Unable to save investor lead right now." },
      { status: 500 },
    );
  }
}
