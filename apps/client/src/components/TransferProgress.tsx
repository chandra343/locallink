import { useDeviceStore } from "../stores/deviceStore.ts";
import { useTransferStore } from "../stores/transferStore.ts";
import { socket } from "../lib/socket.ts";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export default function TransferProgress() {
  const { devices } = useDeviceStore();
  const { transfers } = useTransferStore();
  const myId = socket.id;

  // Show active transfers (not pending, not rejected)
  const activeTransfers = transfers.filter(
    (t) =>
      t.status === "uploading" ||
      t.status === "accepted" ||
      t.status === "completed" ||
      t.status === "failed"
  );

  if (activeTransfers.length === 0) return null;

  return (
    <div className="px-3 sm:px-4 py-2 bg-white border-t border-gray-200 space-y-2 flex-shrink-0 max-h-40 overflow-y-auto">
      {activeTransfers.slice(-5).map((transfer) => {
        const isSender = transfer.from === myId;
        const partnerDevice = devices.find(
          (d) => d.id === (isSender ? transfer.to : transfer.from)
        );

        return (
          <div key={transfer.transferId} className="bg-gray-50 rounded-lg p-2.5 sm:p-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs sm:text-sm font-medium text-gray-700 truncate max-w-[60%]">
                {transfer.fileName}
              </span>
              <span className="text-xs text-gray-500">
                {formatFileSize(transfer.fileSize)}
              </span>
            </div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-gray-400">
                {isSender ? "Kirim ke" : "Dari"}{" "}
                {partnerDevice?.name || "Unknown"}
              </span>
            </div>
            {/* Progress bar */}
            {(transfer.status === "uploading" ||
              transfer.status === "accepted") && (
              <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
                <div
                  className="bg-blue-600 h-1.5 sm:h-2 rounded-full transition-all duration-300"
                  style={{ width: `${transfer.progress}%` }}
                />
              </div>
            )}
            {/* Status label */}
            <div className="mt-1">
              {transfer.status === "uploading" && (
                <span className="text-xs text-blue-600">
                  {transfer.progress}% Mengirim...
                </span>
              )}
              {transfer.status === "accepted" && (
                <span className="text-xs text-yellow-600">Menunggu upload...</span>
              )}
              {transfer.status === "completed" && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-green-600">Selesai</span>
                  {!isSender && (
                    <a
                      href={`/api/download/${transfer.transferId}`}
                      download
                      className="text-xs text-blue-600 hover:underline font-medium"
                    >
                      Download
                    </a>
                  )}
                </div>
              )}
              {transfer.status === "failed" && (
                <span className="text-xs text-red-600">Gagal</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
