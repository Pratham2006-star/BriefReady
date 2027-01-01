import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "./app-error";
import { assertGeminiApiKey, geminiProviderError } from "./gemini-error";

describe("Gemini error handling", () => {
  it("rejects a missing or malformed API key with an actionable configuration error", () => {
    assert.throws(
      () => assertGeminiApiKey(undefined, "analysis"),
      (error: unknown) => error instanceof AppError && error.code === "GEMINI_NOT_CONFIGURED"
    );
    assert.throws(
      () => assertGeminiApiKey("not-a-google-api-key", "completion"),
      (error: unknown) => error instanceof AppError && error.code === "INVALID_GEMINI_API_KEY"
    );
  });

  it("maps provider access errors without exposing credentials and states no charge", () => {
    const apiKey = `AIza${"A".repeat(32)}`;
    const error = geminiProviderError(
      Object.assign(new Error(`Request failed with key ${apiKey}`), { status: 403 }),
      "analysis"
    );

    assert.equal(error.code, "GEMINI_PROVIDER_ERROR");
    assert.match(error.message, /Google rejected the API key or API access/);
    assert.match(error.message, /No analysis tokens were charged/);
    assert.equal(error.message.includes(apiKey), false);
  });
});
