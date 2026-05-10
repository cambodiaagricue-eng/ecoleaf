import { model, models, Schema, type InferSchemaType } from "mongoose";

const investorGatewayVerificationSchema = new Schema(
  {
    telegramNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    requestId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: ["register", "reset"],
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    rawStatus: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export type InvestorGatewayVerificationDocument = InferSchemaType<
  typeof investorGatewayVerificationSchema
>;

export const InvestorGatewayVerification =
  models.InvestorGatewayVerification ||
  model("InvestorGatewayVerification", investorGatewayVerificationSchema);
