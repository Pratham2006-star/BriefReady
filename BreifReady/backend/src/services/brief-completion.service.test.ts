import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../utils/app-error";
import { parseCompletionResponse } from "./brief-completion.service";

describe("parseCompletionResponse", () => {
  it("accepts a draft with explicitly labeled suggestions", () => {
    const completion = parseCompletionResponse(JSON.stringify({
      draft: "Build a game in 25 days. Suggested (unconfirmed): use a browser-based 2D format.",
      suggestions: [{
        area: "Platform",
        suggestion: "Consider a browser-based 2D game.",
        reason: "The client did not specify a platform.",
      }],
    }));

    assert.equal(completion.suggestions[0].area, "Platform");
  });

  it("rejects malformed or incomplete model output", () => {
    assert.throws(
      () => parseCompletionResponse("{not-json"),
      (error: unknown) => error instanceof AppError && error.code === "INVALID_AI_RESPONSE"
    );
    assert.throws(
      () => parseCompletionResponse(JSON.stringify({ draft: "Draft only", suggestions: [{ area: "Budget" }] })),
      (error: unknown) => error instanceof AppError && error.code === "INVALID_AI_RESPONSE"
    );
  });
});
