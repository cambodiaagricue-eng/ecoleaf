import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { authOptions } from "@/lib/next-auth";
import { assertPpcBankConfigured, createPpcBankClient } from "@/lib/ppc-bank";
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
  paidAt?: Date | null;
  cancelledAt?: Date | null;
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
    paidAt: payment.paidAt,
    cancelledAt: payment.cancelledAt,
  };
}

export async function POST(_request: Request, context: RouteContext) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    await connectToDatabase();

    const payment = await InvestorPayment.findOne({
      _id: id,
      investorUserId: session.user.id,
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    if (payment.status !== "pending") {
      return NextResponse.json({ payment: paymentDto(payment) });
    }

    assertPpcBankConfigured();

    const ppcBank = createPpcBankClient();
    const response = await ppcBank.checkKhqrPaymentStatus({
      body: {
        billNumber: payment.billNumber,
      },
    });
    const status = response.data.body;

    payment.providerResult = response.data;
    payment.providerStatusCode = status.billStatusCode || "";

    if (status.resultYN === "Y" || status.billStatusCode === "01") {
      payment.status = "paid";
      payment.activeLock = undefined;
      payment.referenceNo = status.referenceNo || "";
      payment.paidAt = new Date();
    } else if (status.billStatusCode === "04") {
      payment.status = "cancelled";
      payment.activeLock = undefined;
      payment.cancelledAt = new Date();
    }

    await payment.save();

    return NextResponse.json({ payment: paymentDto(payment) });
  } catch (error) {
    console.error("Failed to refresh investor payment status", error);
    return NextResponse.json(
      { error: "Unable to refresh payment status right now." },
      { status: 502 },
    );
  }
}
