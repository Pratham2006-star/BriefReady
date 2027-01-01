import { AppError } from "./app-error";

export type GeminiOperation = "analysis" | "completion";

export function assertGeminiApiKey(apiKey: string | undefined, operation: GeminiOperation): asserts apiKey is string {
  const noCharge = operation === "completion" ? " No tokens were charged." : " No analysis tokens were charged.";
  if (!apiKey) {
    throw new AppError(
      `GEMINI_API_KEY is missing. Add a Google AI Studio key to backend/.env.${noCharge}`,
      503,
      "GEMINI_NOT_CONFIGURED"
    );
  }
  if (!/^AIza[0-9A-Za-z_-]{30,}$/.test(apiKey.trim())) {
    throw new AppError(
      `GEMINI_API_KEY does not look like a Google AI Studio API key. Replace it in backend/.env.${noCharge}`,
      503,
      "INVALID_GEMINI_API_KEY"
    );
  }
}

function getProviderStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("status" in error)) return undefined;
  return typeof error.status === "number" ? error.status : undefined;
}

export function geminiProviderError(error: unknown, operation: GeminiOperation): AppError {
  const status = getProviderStatus(error);
  const name = error instanceof Error ? error.name : "Unknown provider error";
  console.error("Gemini provider request failed.", { operation, status, name });

  let explanation: string;
  if (status === 400) {
    explanation = "Gemini rejected the request. Check GEMINI_MODEL and the model's structured-output support.";
  } else if (status === 401 || status === 403) {
    explanation = "Google rejected the API key or API access. Check GEMINI_API_KEY and enable the Gemini API.";
  } else if (status === 404) {
    explanation = "The configured GEMINI_MODEL was not found. Choose a model available to your API key.";
  } else if (status === 429) {
    explanation = "The Gemini quota or rate limit was reached. Check your Google AI Studio quota.";
  } else if (status !== undefined && status >= 500) {
    explanation = "The Gemini service is temporarily unavailable.";
  } else {
    explanation = "Check network access, GEMINI_API_KEY, and GEMINI_MODEL.";
  }

  const noCharge = operation === "completion" ? " No tokens were charged." : " No analysis tokens were charged.";
  const responseStatus = status === 429 ? 429 : status !== undefined && status >= 500 ? 503 : 502;
  return new AppError(`Gemini ${operation} failed: ${explanation}${noCharge}`, responseStatus, "GEMINI_PROVIDER_ERROR");
}
