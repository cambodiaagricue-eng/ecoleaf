import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongoose";
import { authOptions } from "@/lib/next-auth";
import { InvestorPayment } from "@/models/InvestorPayment";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type PaymentRecord = {
  _id: { toString(): string };
  billNumber: string;
  amount: number;
  currencyCode: string;
  status: string;
  paymentUrl?: string;
  referenceNo?: string;
  providerStatusCode?: string;
  investorName?: string;
  investorEmail?: string;
  telegramNumber?: string;
  createdAt?: Date;
  paidAt?: Date | null;
  cancelledAt?: Date | null;
  failedAt?: Date | null;
  failureReason?: string;
  propertyType?: string;
  unit?: string;
  investmentGoal?: string;
  investmentTimeline?: string;
  investmentNotes?: string;
};

function paymentDto(payment: PaymentRecord) {
  return {
    id: payment._id.toString(),
    billNumber: payment.billNumber,
    amount: payment.amount,
    currencyCode: payment.currencyCode,
    status: payment.status,
    paymentUrl: payment.paymentUrl,
    referenceNo: payment.referenceNo,
    providerStatusCode: payment.providerStatusCode,
    investorName: payment.investorName,
    investorEmail: payment.investorEmail,
    telegramNumber: payment.telegramNumber,
    createdAt: payment.createdAt,
    paidAt: payment.paidAt,
    cancelledAt: payment.cancelledAt,
    failedAt: payment.failedAt,
    failureReason: payment.failureReason,
    propertyType: payment.propertyType,
    unit: payment.unit,
    investmentGoal: payment.investmentGoal,
    investmentTimeline: payment.investmentTimeline,
    investmentNotes: payment.investmentNotes,
  };
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;

  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Payment not found." }, { status: 404 });
  }

  try {
    await connectToDatabase();

    const payment = await InvestorPayment.findOne({
      _id: id,
      investorUserId: session.user.id,
    }).lean<PaymentRecord>();

    if (!payment) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    return NextResponse.json({ payment: paymentDto(payment) });
  } catch (error) {
    console.error("Failed to load investor payment detail", error);
    return NextResponse.json(
      { error: "Unable to load payment detail right now." },
      { status: 500 },
    );
  }
}
