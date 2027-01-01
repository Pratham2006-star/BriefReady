import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { AppError } from "../utils/app-error";

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;

const documentTypes = {
  ".pdf": {
    contentType: "application/pdf",
    signature: (contents: Buffer) =>
      contents.subarray(0, 5).toString("ascii") === "%PDF-" &&
      contents.subarray(-1024).includes(Buffer.from("%%EOF")),
  },
  ".docx": {
    contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    signature: (contents: Buffer) =>
      contents.length >= 4 &&
      contents[0] === 0x50 &&
      contents[1] === 0x4b &&
      contents[2] === 0x03 &&
      contents[3] === 0x04,
  },
} as const;

export interface UploadedDocument {
  originalName: string;
  contentType: string;
  contents: Buffer;
}

export interface StoredFile {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  contents: Buffer;
}

export interface StorageProvider {
  saveDocument(userId: string, file: UploadedDocument): Promise<StoredFile>;
  getDocument(userId: string, fileId: string): Promise<StoredFile>;
  deleteDocument(userId: string, fileId: string): Promise<void>;
  saveGeneratedFile(userId: string, fileId: string, contents: Buffer): Promise<StoredFile>;
  getGeneratedFile(userId: string, fileId: string): Promise<StoredFile>;
  deleteGeneratedFile(userId: string, fileId: string): Promise<void>;
}

export class LocalStorageService implements StorageProvider {
  constructor(private readonly rootDirectory = resolve(__dirname, "../../..")) {}

  async saveDocument(userId: string, file: UploadedDocument): Promise<StoredFile> {
    const extension = extname(file.originalName).toLowerCase();
    const type = documentTypes[extension as keyof typeof documentTypes];

    if (!type || file.contentType !== type.contentType) {
      throw new AppError("Only PDF and DOCX documents are allowed.", 400, "INVALID_FILE_TYPE");
    }
    if (file.contents.length === 0 || file.contents.length > MAX_DOCUMENT_SIZE_BYTES) {
      throw new AppError("Document must be between 1 byte and 10 MB.", 413, "INVALID_FILE_SIZE");
    }
    if (!type.signature(file.contents)) {
      throw new AppError("The uploaded file does not match its declared document type.", 400, "INVALID_FILE_CONTENT");
    }

    const id = randomUUID();
    const filename = `${id}${extension}`;
    const directory = this.userDirectory("uploads", "documents", userId);
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, filename), file.contents, { flag: "wx" });

    return { id, filename, contentType: type.contentType, size: file.contents.length, contents: file.contents };
  }

  async getDocument(userId: string, fileId: string): Promise<StoredFile> {
    this.validateId(fileId);
    for (const [extension, type] of Object.entries(documentTypes)) {
      const filename = `${fileId}${extension}`;
      const result = await this.readIfExists(
        resolve(this.userDirectory("uploads", "documents", userId), filename),
        filename,
        type.contentType,
        fileId
      );
      if (result) return result;
    }
    throw AppError.notFound("Document not found.");
  }

  async deleteDocument(userId: string, fileId: string): Promise<void> {
    this.validateId(fileId);
    for (const extension of Object.keys(documentTypes)) {
      const filename = `${fileId}${extension}`;
      const filePath = resolve(this.userDirectory("uploads", "documents", userId), filename);
      try {
        await rm(filePath);
        return;
      } catch (error) {
        if (!this.isNotFound(error)) throw error;
      }
    }
    throw AppError.notFound("Document not found.");
  }

  async saveGeneratedFile(userId: string, fileId: string, contents: Buffer): Promise<StoredFile> {
    this.validateId(fileId);
    const filename = `${fileId}.json`;
    const directory = this.userDirectory("generated", userId);
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, filename), contents);
    return {
      id: fileId,
      filename,
      contentType: "application/json",
      size: contents.length,
      contents,
    };
  }

  async getGeneratedFile(userId: string, fileId: string): Promise<StoredFile> {
    this.validateId(fileId);
    const filename = `${fileId}.json`;
    const result = await this.readIfExists(
      resolve(this.userDirectory("generated", userId), filename),
      filename,
      "application/json",
      fileId
    );
    if (!result) throw AppError.notFound("Generated brief not found.");
    return result;
  }

  async deleteGeneratedFile(userId: string, fileId: string): Promise<void> {
    this.validateId(fileId);
    const filePath = resolve(this.userDirectory("generated", userId), `${fileId}.json`);
    try {
      await rm(filePath, { force: true });
    } catch (error) {
      if (!this.isNotFound(error)) throw error;
    }
  }

  private userDirectory(...segments: string[]): string {
    const [area, ...remaining] = segments;
    const userId = remaining.pop();
    if (!userId || !this.isUuid(userId)) {
      throw new AppError("Invalid storage owner.", 400, "INVALID_STORAGE_OWNER");
    }
    return resolve(this.rootDirectory, area, ...remaining, userId);
  }

  private validateId(fileId: string): void {
    if (!this.isUuid(fileId)) throw new AppError("Invalid file ID.", 400, "INVALID_FILE_ID");
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  private async readIfExists(
    filePath: string,
    filename: string,
    contentType: string,
    id: string
  ): Promise<StoredFile | undefined> {
    try {
      const contents = await readFile(filePath);
      return { id, filename, contentType, size: contents.length, contents };
    } catch (error) {
      if (this.isNotFound(error)) return undefined;
      throw error;
    }
  }

  private isNotFound(error: unknown): boolean {
    return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
  }
}

export const storageService: StorageProvider = new LocalStorageService();
