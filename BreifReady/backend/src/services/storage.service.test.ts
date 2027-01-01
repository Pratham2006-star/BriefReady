import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, it } from "node:test";
import { LocalStorageService, MAX_DOCUMENT_SIZE_BYTES } from "./storage.service";
import { AppError } from "../utils/app-error";

describe("LocalStorageService", () => {
  let rootDirectory: string;
  let storage: LocalStorageService;
  const userId = randomUUID();
  const pdf = Buffer.from("%PDF-1.7\nBriefReady test document\n%%EOF");

  beforeEach(async () => {
    rootDirectory = await mkdtemp(join(tmpdir(), "briefready-storage-"));
    storage = new LocalStorageService(rootDirectory);
  });

  afterEach(async () => {
    await rm(rootDirectory, { recursive: true, force: true });
  });

  it("saves, retrieves, and deletes validated documents in the user's document directory", async () => {
    const saved = await storage.saveDocument(userId, {
      originalName: "request.pdf",
      contentType: "application/pdf",
      contents: pdf,
    });

    assert.match(saved.filename, /^[0-9a-f-]{36}\.pdf$/i);
    assert.equal(saved.contents.toString(), pdf.toString());
    assert.equal(
      (await readFile(resolve(rootDirectory, "uploads", "documents", userId, saved.filename))).toString(),
      pdf.toString()
    );
    assert.equal((await storage.getDocument(userId, saved.id)).filename, saved.filename);
    await assert.rejects(storage.getDocument(randomUUID(), saved.id), AppError);

    await storage.deleteDocument(userId, saved.id);
    await assert.rejects(storage.getDocument(userId, saved.id), AppError);
  });

  it("rejects unsupported, malformed, and oversized documents", async () => {
    await assert.rejects(
      storage.saveDocument(userId, {
        originalName: "notes.txt",
        contentType: "text/plain",
        contents: Buffer.from("not a document"),
      }),
      (error: unknown) => error instanceof AppError && error.code === "INVALID_FILE_TYPE"
    );

    await assert.rejects(
      storage.saveDocument(userId, {
        originalName: "fake.pdf",
        contentType: "application/pdf",
        contents: Buffer.from("not a PDF"),
      }),
      (error: unknown) => error instanceof AppError && error.code === "INVALID_FILE_CONTENT"
    );

    await assert.rejects(
      storage.saveDocument(userId, {
        originalName: "large.pdf",
        contentType: "application/pdf",
        contents: Buffer.alloc(MAX_DOCUMENT_SIZE_BYTES + 1),
      }),
      (error: unknown) => error instanceof AppError && error.code === "INVALID_FILE_SIZE"
    );
  });

  it("stores and retrieves generated brief JSON under generated/", async () => {
    const briefId = randomUUID();
    const json = Buffer.from(JSON.stringify({ title: "Website refresh" }));
    const saved = await storage.saveGeneratedFile(userId, briefId, json);

    assert.equal(saved.filename, `${briefId}.json`);
    assert.equal(
      (await readFile(resolve(rootDirectory, "generated", userId, saved.filename))).toString(),
      json.toString()
    );
    assert.equal((await storage.getGeneratedFile(userId, briefId)).contents.toString(), json.toString());

    await storage.deleteGeneratedFile(userId, briefId);
    await assert.rejects(storage.getGeneratedFile(userId, briefId), AppError);
  });
});
