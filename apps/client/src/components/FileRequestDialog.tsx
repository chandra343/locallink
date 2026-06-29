import { socket } from "../lib/socket.ts";
import { useDeviceStore } from "../stores/deviceStore.ts";
import { useTransferStore } from "../stores/transferStore.ts";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export default function FileRequestDialog() {
  const { devices } = useDeviceStore();
  const { transfers, updateTransferStatus } = useTransferStore();

  // Show pending incoming file requests (where I am the receiver)
  const myId = socket.id;
  const pendingRequests = transfers.filter(
    (t) => t.to === myId && t.status === "pending"
  );

  if (pendingRequests.length === 0) return null;

  const handleAccept = (transferId: string) => {
    socket.emit("file_accept", transferId);
    updateTransferStatus(transferId, "accepted");
  };

  const handleReject = (transferId: string) => {
    socket.emit("file_reject", transferId);
    updateTransferStatus(transferId, "rejected");
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      {pendingRequests.map((request) => {
        const sender = devices.find((d) => d.id === request.from);
        return (
          <div
            key={request.transferId}
            className="bg-white rounded-2xl shadow-xl p-5 sm:p-6 w-full max-w-xs sm:max-w-sm"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">
              File Masuk
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              <span className="font-medium">{sender?.name || "Unknown"}</span>{" "}
              ingin mengirim file:
            </p>
            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <p className="font-medium text-gray-800 truncate text-sm">
                {request.fileName}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {formatFileSize(request.fileSize)}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleReject(request.transferId)}
                className="flex-1 py-2.5 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition text-sm font-medium"
              >
                Tolak
              </button>
              <button
                onClick={() => handleAccept(request.transferId)}
                className="flex-1 py-2.5 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
              >
                Terima
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
