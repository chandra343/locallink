import fs from "fs";
import path from "path";

const CLEANUP_INTERVAL = 60 * 1000; // Check every 1 minute
const FILE_TTL = 60 * 60 * 1000; // 1 hour

interface TrackedFile {
  filePath: string;
  uploadedAt: number;
  downloaded: boolean;
}

const trackedFiles = new Map<string, TrackedFile>();

export function trackFile(transferId: string, filePath: string): void {
  trackedFiles.set(transferId, {
    filePath,
    uploadedAt: Date.now(),
    downloaded: false,
  });
}

export function markDownloaded(transferId: string): void {
  const file = trackedFiles.get(transferId);
  if (file) {
    file.downloaded = true;
    // Delete file immediately after download
    deleteFile(transferId);
  }
}

export function getTrackedFile(transferId: string): TrackedFile | undefined {
  return trackedFiles.get(transferId);
}

function deleteFile(transferId: string): void {
  const file = trackedFiles.get(transferId);
  if (file && fs.existsSync(file.filePath)) {
    fs.unlinkSync(file.filePath);
  }
  trackedFiles.delete(transferId);
}

export function startCleanupScheduler(): void {
  setInterval(() => {
    const now = Date.now();
    for (const [transferId, file] of trackedFiles.entries()) {
      if (now - file.uploadedAt > FILE_TTL) {
        deleteFile(transferId);
      }
    }
  }, CLEANUP_INTERVAL);
}
