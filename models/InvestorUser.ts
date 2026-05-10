import { model, models, Schema, type InferSchemaType } from "mongoose";

const investorUserSchema = new Schema(
  {
    telegramNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    dob: {
      type: Date,
      default: null,
    },
    passwordHash: {
      type: String,
      default: "",
    },
    isPhoneVerified: {
      type: Boolean,
      default: false,
    },
    registrationComplete: {
      type: Boolean,
      default: false,
    },
    resetPasswordAllowedUntil: {
      type: Date,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export type InvestorUserDocument = InferSchemaType<typeof investorUserSchema>;

export const InvestorUser =
  models.InvestorUser || model("InvestorUser", investorUserSchema);
