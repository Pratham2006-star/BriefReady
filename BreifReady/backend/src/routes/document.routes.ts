import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { requireAuth, getAuthenticatedUser } from "../middleware/auth.middleware";
import { MAX_DOCUMENT_SIZE_BYTES, storageService } from "../services/storage.service";
import { AppError } from "../utils/app-error";
import { asyncHandler } from "../utils/async-handler";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_DOCUMENT_SIZE_BYTES, files: 1 },
});
const fileIdSchema = z.string().uuid();

router.use(requireAuth);

router.post("/", upload.single("file"), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("A document file is required.", 400, "FILE_REQUIRED");
  const file = await storageService.saveDocument(getAuthenticatedUser(req).id, {
    originalName: req.file.originalname,
    contentType: req.file.mimetype,
    contents: req.file.buffer,
  });
  res.status(201).json({
    id: file.id,
    filename: file.filename,
    contentType: file.contentType,
    size: file.size,
  });
}));

router.get("/:fileId", asyncHandler(async (req, res) => {
  const fileId = fileIdSchema.parse(req.params.fileId);
  const file = await storageService.getDocument(getAuthenticatedUser(req).id, fileId);
  res.type(file.contentType).attachment(file.filename).send(file.contents);
}));

router.delete("/:fileId", asyncHandler(async (req, res) => {
  const fileId = fileIdSchema.parse(req.params.fileId);
  await storageService.deleteDocument(getAuthenticatedUser(req).id, fileId);
  res.status(204).end();
}));

export default router;
