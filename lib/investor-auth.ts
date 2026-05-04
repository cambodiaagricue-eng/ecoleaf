export type OtpPurpose = "register" | "reset";

export function normalizeTelegramNumber(value: string) {
  return value.trim().replace(/[^\d+]/g, "");
}

export function isValidTelegramNumber(value: string) {
  return /^\+\d{8,18}$/.test(value);
}

type GatewayResponse = {
  ok?: boolean;
  result?: {
    request_id?: string;
    verification_status?: {
      status?: string;
      updated_at?: number;
      code_entered?: string;
    };
  };
  error?: string;
};

async function telegramGatewayRequest(endpoint: string, body: Record<string, unknown>) {
  const token = process.env.TELEGRAM_API_TOKEN;

  if (!token) {
    throw new Error("Missing TELEGRAM_API_TOKEN environment variable");
  }

  const response = await fetch(`https://gatewayapi.telegram.org/${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const result = (await response.json()) as GatewayResponse;

  if (!response.ok || !result.ok) {
    throw new Error(result.error || `Telegram Gateway ${endpoint} failed`);
  }

  return result.result || {};
}

export async function sendTelegramGatewayVerification(phoneNumber: string) {
  const result = await telegramGatewayRequest("sendVerificationMessage", {
    phone_number: phoneNumber,
    code_length: 6,
    ttl: 600,
  });

  if (!result.request_id) {
    throw new Error("Telegram Gateway did not return a request_id");
  }

  return result.request_id;
}

export async function checkTelegramGatewayVerification(
  requestId: string,
  code: string,
) {
  const result = await telegramGatewayRequest("checkVerificationStatus", {
    request_id: requestId,
    code,
  });
  const status = result.verification_status?.status;

  return {
    ok: status === "code_valid",
    status,
    rawStatus: result,
  };
}
