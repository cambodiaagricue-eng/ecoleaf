import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { Enquiry } from "@/models/Enquiry";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      message?: string;
      source?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const message = body.message?.trim() ?? "";

    if (!name || !email || !phone || !message) {
      return NextResponse.json(
        { error: "Please complete all enquiry fields." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const requestHeaders = await headers();

    await Enquiry.create({
      name,
      email,
      phone,
      message,
      source: body.source?.trim() || "website-contact",
      ipAddress:
        requestHeaders.get("x-forwarded-for") ||
        requestHeaders.get("x-real-ip") ||
        "",
      userAgent: requestHeaders.get("user-agent") || "",
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to create enquiry", error);
    return NextResponse.json(
      { error: "Unable to save enquiry right now." },
      { status: 500 },
    );
  }
}
