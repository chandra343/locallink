import { Router, type Router as RouterType } from "express";
import path from "path";
import fs from "fs";
import { getTrackedFile, markDownloaded } from "../utils/cleanup.js";
import { getPendingTransfer } from "../socket/handlers.js";

const router: RouterType = Router();

// Download file for a specific transfer
router.get("/:transferId", (req, res) => {
  const { transferId } = req.params;

  const trackedFile = getTrackedFile(transferId);
  if (!trackedFile) {
    res.status(404).json({ error: "File not found or expired" });
    return;
  }

  if (!fs.existsSync(trackedFile.filePath)) {
    res.status(404).json({ error: "File no longer available" });
    return;
  }

  const transfer = getPendingTransfer(transferId);
  const fileName = transfer?.fileName || path.basename(trackedFile.filePath);

  res.download(trackedFile.filePath, fileName, (err) => {
    if (!err) {
      // Mark as downloaded, triggers cleanup
      markDownloaded(transferId);
    }
  });
});

export default router;
