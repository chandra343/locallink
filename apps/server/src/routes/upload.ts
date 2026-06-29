import { Router, type Router as RouterType } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { trackFile } from "../utils/cleanup.js";
import { getPendingTransfer } from "../socket/handlers.js";

const router: RouterType = Router();

// Ensure uploads directory exists
const uploadsDir = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer - no file size limit
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueName = `${crypto.randomUUID()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// Upload file for a specific transfer
router.post("/:transferId", upload.single("file"), (req, res) => {
  const transferId = req.params.transferId as string;
  const file = req.file;

  if (!file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  const transfer = getPendingTransfer(transferId);
  if (!transfer) {
    // Clean up uploaded file if transfer doesn't exist
    fs.unlinkSync(file.path);
    res.status(404).json({ error: "Transfer not found or expired" });
    return;
  }

  // Track file for cleanup
  trackFile(transferId, file.path);

  res.json({
    success: true,
    transferId,
    fileName: file.originalname,
    fileSize: file.size,
  });
});

export default router;
