import { randomUUID } from "node:crypto";
import {
  analyzeRequestWithGemini,
  isQuoteInSource,
  verifyQuotesAgainstSource,
} from "@briefready/ai-engine";
import { withTransaction, query } from "../config/database";
import { env } from "../config/environment";
import { storageService } from "./storage.service";
import { AppError } from "../utils/app-error";
import { assertGeminiApiKey, geminiProviderError } from "../utils/gemini-error";

export const ANALYSIS_COST = 10;

export interface BriefRequirement {
  id: string;
  area: string;
  status: "confirmed" | "unclear" | "missing";
  question: string;
  answer: string;
  quote?: string;
}

export interface BriefRecord {
  id: string;
  requestId: string;
  projectId: string;
  title: string;
  request: string;
  summary: string;
  deliverables: string[];
  requirements: BriefRequirement[];
  completion?: BriefCompletion;
  createdAt: string;
}

export interface BriefCompletion {
  draft: string;
  suggestions: Array<{
    area: string;
    suggestion: string;
    reason: string;
  }>;
}

interface BriefRow {
  id: string;
  request_id: string;
  project_id: string;
  title: string;
  request: string;
  summary: string;
  deliverables: string[];
  requirements: BriefRequirement[];
  completion: BriefCompletion | null;
  created_at: Date;
}

async function analyzeSource(sourceText: string) {
  const apiKey = env.GEMINI_API_KEY;
  assertGeminiApiKey(apiKey, "analysis");
  try {
    const result = await analyzeRequestWithGemini({
      sourceText,
      retrievedPassages: [sourceText],
    });
    return {
      ...result,
      requirements: verifyQuotesAgainstSource(sourceText, result.requirements),
      mode: "gemini" as const,
    };
  } catch (error) {
    throw geminiProviderError(error, "analysis");
  }
}

function mapBrief(row: BriefRow): BriefRecord {
  return {
    id: row.id,
    requestId: row.request_id,
    projectId: row.project_id,
    title: row.title,
    request: row.request,
    summary: row.summary,
    deliverables: row.deliverables,
    requirements: row.requirements,
    ...(row.completion ? { completion: row.completion } : {}),
    createdAt: row.created_at.toISOString(),
  };
}

export async function listBriefs(userId: string): Promise<BriefRecord[]> {
  const result = await query<BriefRow>(
    `SELECT id, request_id, project_id, title, request, summary, deliverables, requirements, completion, created_at
     FROM briefs WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows.map(mapBrief);
}

export async function getBrief(userId: string, briefId: string): Promise<BriefRecord> {
  const result = await query<BriefRow>(
    `SELECT id, request_id, project_id, title, request, summary, deliverables, requirements, completion, created_at
     FROM briefs WHERE id = $1 AND user_id = $2`,
    [briefId, userId]
  );
  if (!result.rows[0]) throw AppError.notFound("Brief not found.");
  return mapBrief(result.rows[0]);
}

export async function getAnalysis(userId: string, requestId: string): Promise<BriefRecord> {
  const result = await query<BriefRow>(
    `SELECT id, request_id, project_id, title, request, summary, deliverables, requirements, completion, created_at
     FROM briefs WHERE request_id = $1 AND user_id = $2`,
    [requestId, userId]
  );
  if (!result.rows[0]) throw AppError.notFound("Analysis not found.");
  return mapBrief(result.rows[0]);
}

export async function updateBriefRequirements(
  userId: string,
  briefId: string,
  requirements: BriefRequirement[]
): Promise<BriefRecord> {
  const existing = await query<{ request: string }>(
    "SELECT request FROM briefs WHERE id = $1 AND user_id = $2",
    [briefId, userId]
  );
  if (!existing.rows[0]) throw AppError.notFound("Brief not found.");

  const verifiedRequirements = requirements.map(requirement => {
    if (requirement.status !== "confirmed") return requirement;
    return isQuoteInSource(existing.rows[0].request, requirement.quote)
      ? requirement
      : { ...requirement, status: "unclear" as const };
  });
  const result = await query<BriefRow>(
    `UPDATE briefs SET requirements = $3::jsonb, completion = NULL, updated_at = now()
     WHERE id = $1 AND user_id = $2
     RETURNING id, request_id, project_id, title, request, summary, deliverables, requirements, completion, created_at`,
    [briefId, userId, JSON.stringify(verifiedRequirements)]
  );
  if (!result.rows[0]) throw AppError.notFound("Brief not found.");
  const brief = mapBrief(result.rows[0]);
  await storageService.saveGeneratedFile(userId, briefId, Buffer.from(JSON.stringify(brief, null, 2)));
  return brief;
}

export async function deleteBrief(userId: string, briefId: string): Promise<void> {
  const result = await query("DELETE FROM briefs WHERE id = $1 AND user_id = $2", [briefId, userId]);
  if (result.rowCount === 0) throw AppError.notFound("Brief not found.");
  await storageService.deleteGeneratedFile(userId, briefId);
}

export async function getWalletBalance(userId: string): Promise<number> {
  const result = await query<{ balance: number }>("SELECT balance FROM wallets WHERE user_id = $1", [userId]);
  if (!result.rows[0]) throw AppError.notFound("Wallet not found.");
  return result.rows[0].balance;
}

export async function analyzeProjectRequest(userId: string, projectId: string, sourceText: string) {
  const project = await query<{ id: string }>(
    "SELECT id FROM projects WHERE id = $1 AND user_id = $2",
    [projectId, userId]
  );
  if (!project.rows[0]) throw AppError.notFound("Project not found.");

  const balance = await getWalletBalance(userId);
  if (balance < ANALYSIS_COST) throw new AppError("Not enough tokens to analyze this request.", 402, "NO_TOKENS");

  const analysis = await analyzeSource(sourceText);
  const requestId = randomUUID();
  const briefId = randomUUID();
  const createdAt = new Date();
  const requirements: BriefRequirement[] = analysis.requirements.map(item => ({
    id: randomUUID(),
    area: item.title,
    status: item.group,
    question: item.detail,
    answer: item.group === "confirmed" ? item.sourceQuote ?? "" : "",
    ...(item.sourceQuote ? { quote: item.sourceQuote } : {}),
  }));
  const title = sourceText.trim().slice(0, 60) || "Untitled request";
  const deliverables = analysis.deliverables;
  const brief: BriefRecord = {
    id: briefId,
    requestId,
    projectId,
    title,
    request: sourceText,
    summary: analysis.summary,
    deliverables,
    requirements,
    createdAt: createdAt.toISOString(),
  };

  await storageService.saveGeneratedFile(userId, briefId, Buffer.from(JSON.stringify(brief, null, 2)));
  let nextBalance: number;
  try {
    nextBalance = await withTransaction(async client => {
      const wallet = await client.query<{ balance: number }>(
        "SELECT balance FROM wallets WHERE user_id = $1 FOR UPDATE",
        [userId]
      );
      if (!wallet.rows[0] || wallet.rows[0].balance < ANALYSIS_COST) {
        throw new AppError("Not enough tokens to analyze this request.", 402, "NO_TOKENS");
      }
      const updatedBalance = wallet.rows[0].balance - ANALYSIS_COST;
      await client.query(
        "INSERT INTO requests (id, user_id, project_id, text, status) VALUES ($1, $2, $3, $4, 'analysed')",
        [requestId, userId, projectId, sourceText]
      );
      await client.query(
        `INSERT INTO briefs (id, user_id, project_id, request_id, title, request, summary, deliverables, requirements)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb)`,
        [briefId, userId, projectId, requestId, title, sourceText, analysis.summary, JSON.stringify(deliverables), JSON.stringify(requirements)]
      );
      await client.query(
        "UPDATE wallets SET balance = $2, updated_at = now() WHERE user_id = $1",
        [userId, updatedBalance]
      );
      await client.query(
        "INSERT INTO token_ledger (id, user_id, request_id, amount, state) VALUES ($1, $2, $3, $4, 'charged')",
        [randomUUID(), userId, requestId, -ANALYSIS_COST]
      );
      return updatedBalance;
    });
  } catch (error) {
    try {
      await storageService.deleteGeneratedFile(userId, briefId);
    } catch (cleanupError) {
      console.error("Could not remove generated brief after failed analysis transaction:", cleanupError);
    }
    throw error;
  }

  return {
    brief,
    user: { id: userId, tokens: nextBalance },
    analysisMode: analysis.mode,
  };
}
