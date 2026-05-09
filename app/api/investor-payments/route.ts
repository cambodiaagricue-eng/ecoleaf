import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import { authOptions } from "@/lib/next-auth";
import { assertPpcBankConfigured, createPpcBankClient, PPCBANK_TIMEOUT_MS } from "@/lib/ppc-bank";
import { InvestorPayment } from "@/models/InvestorPayment";
import { InvestorUser } from "@/models/InvestorUser";

type PaymentRecord = {
  _id: { toString(): string };
  billNumber: string;
  amount: number;
  currencyCode: string;
  status: string;
  paymentUrl?: string;
  referenceNo?: string;
  providerStatusCode?: string;
  createdAt?: Date;
  paidAt?: Date | null;
  cancelledAt?: Date | null;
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
    createdAt: payment.createdAt,
    paidAt: payment.paidAt,
    cancelledAt: payment.cancelledAt,
    propertyType: payment.propertyType,
    unit: payment.unit,
    investmentGoal: payment.investmentGoal,
    investmentTimeline: payment.investmentTimeline,
    investmentNotes: payment.investmentNotes,
  };
}

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  await connectToDatabase();

  const payments = await InvestorPayment.find({
    investorUserId: session.user.id,
  })
    .sort({ createdAt: -1 })
    .limit(12);

  return NextResponse.json({ payments: payments.map(paymentDto) });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      amount?: number;
      propertyType?: string;
      unit?: string;
      goal?: string;
      timeline?: string;
      notes?: string;
    };
    const amount = Number(body.amount);

    if (!Number.isFinite(amount) || amount < 1000) {
      return NextResponse.json(
        { error: "Investment amount must be at least USD 1,000." },
        { status: 400 },
      );
    }

    // Sanitise preference strings — trim, cap length, fall back to empty
    const propertyType     = (body.propertyType   ?? "").trim().slice(0, 100);
    const unit             = (body.unit           ?? "").trim().slice(0, 100);
    const investmentGoal   = (body.goal           ?? "").trim().slice(0, 100);
    const investmentTimeline = (body.timeline     ?? "").trim().slice(0, 100);
    const investmentNotes  = (body.notes          ?? "").trim().slice(0, 1000);

    await connectToDatabase();

    const user = await InvestorUser.findById(session.user.id);

    if (!user) {
      return NextResponse.json({ error: "Investor account not found." }, { status: 404 });
    }

    const existingActive = await InvestorPayment.findOne({
      investorUserId: user._id,
      activeLock: user._id.toString(),
      status: { $in: ["creating", "pending"] },
    }).sort({ createdAt: -1 });

    if (existingActive) {
      return NextResponse.json({
        payment: paymentDto(existingActive),
        duplicate: true,
        message: "An active payment already exists. Continue it or cancel it before starting another.",
      });
    }

    const billNumber = `ECO-${Date.now()}-${user._id.toString().slice(-6)}`;

    let payment;

    try {
      payment = await InvestorPayment.create({
        investorUserId: user._id,
        investorName: user.name,
        investorEmail: user.email,
        telegramNumber: user.telegramNumber,
        billNumber,
        amount,
        currencyCode: "USD",
        activeLock: user._id.toString(),
        propertyType,
        unit,
        investmentGoal,
        investmentTimeline,
        investmentNotes,
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        const activePayment = await InvestorPayment.findOne({
          investorUserId: user._id,
          activeLock: user._id.toString(),
          status: { $in: ["creating", "pending"] },
        }).sort({ createdAt: -1 });

        if (activePayment) {
          return NextResponse.json({
            payment: paymentDto(activePayment),
            duplicate: true,
            message: "An active payment already exists. Continue it or cancel it before starting another.",
          });
        }
      }

      throw error;
    }

    try {
      assertPpcBankConfigured();

      const ppcBank = createPpcBankClient();

      // Hard deadline — slightly longer than the SDK's own timeoutMs so the SDK
      // error surfaces first, but this acts as a guaranteed backstop.
      const deadline = new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error("GATEWAY_TIMEOUT")),
          PPCBANK_TIMEOUT_MS + 3_000,
        ),
      );

      const response = await Promise.race([
        ppcBank.generateKhqrPaymentUrl({
          body: {
            billNumber,
            amount,
            currencyCode: "USD",
            terminalLabel: process.env.SAMPLE_TERMINAL_LABEL || "",
            mobileNumber: process.env.SAMPLE_MOBILE_NUMBER || "",
            storeLabel: process.env.SAMPLE_STORE_LABEL || "Eco Leaf",
          },
        }),
        deadline,
      ]);

      const paymentUrl = response.data.body.paymentURL;

      payment.status = "pending";
      payment.paymentUrl = paymentUrl;
      payment.providerResult = response.data;
      await payment.save();

      return NextResponse.json({ payment: paymentDto(payment) });
    } catch (error) {
      const isTimeout =
        (error instanceof Error &&
          (error.message === "GATEWAY_TIMEOUT" ||
            error.message.toLowerCase().includes("timeout") ||
            error.message.toLowerCase().includes("aborted") ||
            error.message.toLowerCase().includes("abort"))) ||
        (typeof error === "object" &&
          error !== null &&
          "code" in error &&
          (error as { code: unknown }).code === 20); // DOMException ABORT_ERR

      if (isTimeout) {
        // Leave the payment in "creating" status so the activeLock stays intact
        // and the user can retry without creating a duplicate.
        console.error(
          `[ppcbank] Gateway timeout for bill ${billNumber} after ${PPCBANK_TIMEOUT_MS}ms`,
        );
        return NextResponse.json(
          {
            error:
              "The payment gateway is taking too long to respond. Your payment record is saved — please try again in a moment or contact support if this persists.",
            timeout: true,
          },
          { status: 504 },
        );
      }

      // Non-timeout failure — mark payment as failed so the lock is released
      payment.status = "failed";
      payment.activeLock = undefined;
      payment.failedAt = new Date();
      payment.failureReason =
        error instanceof Error ? error.message : "Unable to create PPCBank payment.";
      await payment.save();

      console.error("Failed to create PPCBank investment payment", error);
      return NextResponse.json(
        { error: "Unable to create the payment link. Please try again or contact support." },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("Failed to create investor payment", error);
    return NextResponse.json(
      { error: "Unable to start investment payment." },
      { status: 500 },
    );
  }
}
