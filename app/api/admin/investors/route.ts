import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongoose";
import { InvestorUser } from "@/models/InvestorUser";
import { InvestorPayment } from "@/models/InvestorPayment";

export async function GET(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page     = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const pageSize = 10;

  await connectToDatabase();

  const [total, users] = await Promise.all([
    InvestorUser.countDocuments({ registrationComplete: true }),
    InvestorUser.find({ registrationComplete: true })
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
  ]);

  // For each user, pull their payment summary
  const userIds = users.map((u) => (u._id as { toString(): string }).toString());

  const paymentSummaries = await InvestorPayment.aggregate<{
    _id: string;
    paidTotal: number;
    pendingTotal: number;
    paymentCount: number;
  }>([
    { $match: { investorUserId: { $in: users.map((u) => u._id) } } },
    {
      $group: {
        _id: { $toString: "$investorUserId" },
        paidTotal:    { $sum: { $cond: [{ $eq: ["$status", "paid"] },    "$amount", 0] } },
        pendingTotal: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0] } },
        paymentCount: { $sum: 1 },
      },
    },
  ]);

  const summaryMap = Object.fromEntries(paymentSummaries.map((s) => [s._id, s]));

  return NextResponse.json({
    total,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    investors: users.map((u) => {
      const id  = (u._id as { toString(): string }).toString();
      const sum = summaryMap[id];
      return {
        id,
        name:                 u.name,
        email:                u.email,
        telegramNumber:       u.telegramNumber,
        isPhoneVerified:      u.isPhoneVerified,
        registrationComplete: u.registrationComplete,
        lastLoginAt:          u.lastLoginAt,
        createdAt:            u.createdAt,
        paidTotal:            sum?.paidTotal    ?? 0,
        pendingTotal:         sum?.pendingTotal ?? 0,
        paymentCount:         sum?.paymentCount ?? 0,
      };
    }),
    // also expose IDs for caller convenience
    userIds,
  });
}
