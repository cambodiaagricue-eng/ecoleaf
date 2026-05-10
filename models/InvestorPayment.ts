import { model, models, Schema, type InferSchemaType } from "mongoose";

const investorPaymentSchema = new Schema(
  {
    investorUserId: {
      type: Schema.Types.ObjectId,
      ref: "InvestorUser",
      required: true,
      index: true,
    },
    investorName: {
      type: String,
      default: "",
      trim: true,
    },
    investorEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    telegramNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    billNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    currencyCode: {
      type: String,
      default: "USD",
      trim: true,
    },
    status: {
      type: String,
      enum: ["creating", "pending", "paid", "cancelled", "failed"],
      default: "creating",
      index: true,
    },
    activeLock: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    paymentUrl: {
      type: String,
      default: "",
      trim: true,
    },
    referenceNo: {
      type: String,
      default: "",
      trim: true,
    },
    providerStatusCode: {
      type: String,
      default: "",
      trim: true,
    },
    providerResult: {
      type: Schema.Types.Mixed,
      default: null,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    failedAt: {
      type: Date,
      default: null,
    },
    failureReason: {
      type: String,
      default: "",
      trim: true,
    },
    // Investment preference fields — captured from the 2-step payment form
    propertyType: {
      type: String,
      default: "",
      trim: true,
    },
    unit: {
      type: String,
      default: "",
      trim: true,
    },
    investmentGoal: {
      type: String,
      default: "",
      trim: true,
    },
    investmentTimeline: {
      type: String,
      default: "",
      trim: true,
    },
    investmentNotes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

export type InvestorPaymentDocument = InferSchemaType<typeof investorPaymentSchema>;

export const InvestorPayment =
  models.InvestorPayment || model("InvestorPayment", investorPaymentSchema);
