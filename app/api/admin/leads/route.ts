import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongoose";
import { Enquiry } from "@/models/Enquiry";
import { InvestorLead } from "@/models/InvestorLead";

type LeadType = "enquiry" | "investor";
type LeadAction = "reviewed" | "contacted";

function getModel(leadType: LeadType) {
  return leadType === "enquiry" ? Enquiry : InvestorLead;
}

export async function PATCH(request: Request) {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      leadType?: LeadType;
      ids?: string[];
      action?: LeadAction;
    };

    if (
      !body.leadType ||
      !body.ids?.length ||
      !body.action ||
      !["reviewed", "contacted"].includes(body.action)
    ) {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    await connectToDatabase();

    const Model = getModel(body.leadType);
    await Model.updateMany(
      { _id: { $in: body.ids } },
      { $set: { status: body.action } },
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to update leads", error);
    return NextResponse.json(
      { error: "Unable to update leads." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      leadType?: LeadType;
      ids?: string[];
    };

    if (!body.leadType || !body.ids?.length) {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    await connectToDatabase();

    const Model = getModel(body.leadType);
    await Model.deleteMany({ _id: { $in: body.ids } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete leads", error);
    return NextResponse.json(
      { error: "Unable to delete leads." },
      { status: 500 },
    );
  }
}
