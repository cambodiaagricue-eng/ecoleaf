import { PpcBankPaymentGatewaySdk } from "@ecoleafcom/ppc-bank-sdk";

// Hard timeout for every PPCBank network call (ms).
// Keeps the route well within Next.js's 30s serverless limit.
export const PPCBANK_TIMEOUT_MS = 15_000;

export function createPpcBankClient() {
  return new PpcBankPaymentGatewaySdk({
    baseUrl: process.env.PPCBANK_BASE_URL,
    developerBaseUrl: process.env.PPCBANK_DEVELOPER_BASE_URL || undefined,
    environment: process.env.NODE_ENV,
    authPath: process.env.PPCBANK_AUTH_PATH,
    timeoutMs: PPCBANK_TIMEOUT_MS,
    credentials: {
      merchantCode: process.env.PPCBANK_MERCHANT_CODE || "",
      password: process.env.PPCBANK_PASSWORD || "",
    },
    endpoints: {
      generateKhqrPaymentUrl:
        process.env.PPCBANK_GENERATE_KHQR_PAYMENT_URL_PATH ||
        process.env.PPCBANK_CREATE_KHQR_PAYMENT_PATH,
      generateKhqrQrString: process.env.PPCBANK_GENERATE_KHQR_QR_STRING_PATH,
      checkKhqrPaymentStatus:
        process.env.PPCBANK_CHECK_KHQR_PAYMENT_STATUS_PATH ||
        process.env.PPCBANK_CHECK_TRANSACTION_PATH,
    },
  });
}

export function assertPpcBankConfigured() {
  if (
    !process.env.PPCBANK_BASE_URL ||
    !process.env.PPCBANK_MERCHANT_CODE ||
    !process.env.PPCBANK_PASSWORD ||
    process.env.PPCBANK_MERCHANT_CODE === "YOUR_MERCHANT_CODE" ||
    process.env.PPCBANK_PASSWORD === "YOUR_PASSWORD"
  ) {
    throw new Error("PPCBank payment gateway credentials are not configured.");
  }
}
