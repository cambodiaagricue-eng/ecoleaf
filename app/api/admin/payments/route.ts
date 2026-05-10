import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongoose";
import { InvestorPayment } from "@/models/InvestorPayment";

export async function GET(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page     = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const pageSize = 10;
  const status   = searchParams.get("status") ?? "";

  await connectToDatabase();

  const filter = status ? { status } : {};
  const [total, payments] = await Promise.all([
    InvestorPayment.countDocuments(filter),
    InvestorPayment.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
  ]);

  // Aggregate totals per status
  const statusTotals = await InvestorPayment.aggregate<{ _id: string; count: number; total: number }>([
    { $group: { _id: "$status", count: { $sum: 1 }, total: { $sum: "$amount" } } },
  ]);

  return NextResponse.json({
    payments: payments.map((p) => ({
      id: (p._id as { toString(): string }).toString(),
      billNumber: p.billNumber,
      amount: p.amount,
      currencyCode: p.currencyCode,
      status: p.status,
      investorName: p.investorName,
      investorEmail: p.investorEmail,
      telegramNumber: p.telegramNumber,
      paymentUrl: p.paymentUrl,
      referenceNo: p.referenceNo,
      createdAt: p.createdAt,
      paidAt: p.paidAt,
      cancelledAt: p.cancelledAt,
      failedAt: p.failedAt,
      failureReason: p.failureReason,
    })),
    total,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    statusTotals,
  });
}
