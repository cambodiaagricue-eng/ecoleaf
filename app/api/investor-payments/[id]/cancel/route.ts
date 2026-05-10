import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { authOptions } from "@/lib/next-auth";
import { InvestorPayment } from "@/models/InvestorPayment";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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
      status: { $in: ["creating", "pending"] },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "Only active payments can be cancelled." },
        { status: 404 },
      );
    }

    payment.status = "cancelled";
    payment.activeLock = undefined;
    payment.cancelledAt = new Date();
    await payment.save();

    return NextResponse.json({
      payment: {
        id: payment._id.toString(),
        billNumber: payment.billNumber,
        amount: payment.amount,
        currencyCode: payment.currencyCode,
        status: payment.status,
        paymentUrl: payment.paymentUrl,
      },
    });
  } catch (error) {
    console.error("Failed to cancel investor payment", error);
    return NextResponse.json(
      { error: "Unable to cancel payment right now." },
      { status: 500 },
    );
  }
}
