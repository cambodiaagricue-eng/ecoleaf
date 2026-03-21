import { model, models, Schema, type InferSchemaType } from "mongoose";

const enquirySchema = new Schema(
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
    message: {
      type: String,
      required: true,
      trim: true,
    },
    source: {
      type: String,
      default: "website-contact",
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

export type EnquiryDocument = InferSchemaType<typeof enquirySchema>;

export const Enquiry = models.Enquiry || model("Enquiry", enquirySchema);
