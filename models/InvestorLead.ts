import { model, models, Schema, type InferSchemaType } from "mongoose";

const investorLeadSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    interest: {
      type: String,
      required: true,
      trim: true,
    },
    budget: {
      type: String,
      default: "",
      trim: true,
    },
    message: {
      type: String,
      default: "",
      trim: true,
    },
    source: {
      type: String,
      default: "website-investor",
      trim: true,
    },
    status: {
      type: String,
      enum: ["new", "reviewed", "contacted"],
      default: "new",
    },
    ipAddress: {
      type: String,
      default: "",
    },
    userAgent: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

export type InvestorLeadDocument = InferSchemaType<typeof investorLeadSchema>;

export const InvestorLead =
  models.InvestorLead || model("InvestorLead", investorLeadSchema);
