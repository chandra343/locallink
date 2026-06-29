import { useRef, useState } from "react";
import { socket } from "../lib/socket.ts";
import { useDeviceStore } from "../stores/deviceStore.ts";
import { useTransferStore } from "../stores/transferStore.ts";

export default function FileTransfer() {
  const { selectedDeviceId, devices } = useDeviceStore();
  const { addTransfer, updateTransferStatus, updateTransferProgress } =
    useTransferStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedDeviceId || !socket.id) return;

    // Emit file request via socket
    socket.emit("file_request", {
      from: socket.id,
      to: selectedDeviceId,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || "application/octet-stream",
    });

    // Listen for acceptance
    const handleAccepted = (transferId: string) => {
      // Add to our local transfer list
      addTransfer({
        transferId,
        from: socket.id!,
        to: selectedDeviceId,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || "application/octet-stream",
      });
      uploadFile(file, transferId);
      socket.off("file_accepted", handleAccepted);
      socket.off("file_rejected", handleRejected);
    };

    const handleRejected = (transferId: string) => {
      updateTransferStatus(transferId, "rejected");
      socket.off("file_accepted", handleAccepted);
      socket.off("file_rejected", handleRejected);
    };

    socket.on("file_accepted", handleAccepted);
    socket.on("file_rejected", handleRejected);

    // Reset input
    e.target.value = "";
  };

  const uploadFile = async (file: File, transferId: string) => {
    setUploading(true);
    updateTransferStatus(transferId, "uploading");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `/api/upload/${transferId}`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          updateTransferProgress(transferId, progress);
          socket.emit("file_progress", transferId, progress);
        }
      };

      xhr.onload = () => {
        if (xhr.status === 200) {
          updateTransferStatus(transferId, "completed");
          updateTransferProgress(transferId, 100);
          socket.emit("file_completed", transferId);
        } else {
          updateTransferStatus(transferId, "failed");
        }
        setUploading(false);
      };

      xhr.onerror = () => {
        updateTransferStatus(transferId, "failed");
        setUploading(false);
      };

      xhr.send(formData);
    } catch {
      updateTransferStatus(transferId, "failed");
      setUploading(false);
    }
  };

  if (!selectedDeviceId) return null;

  return (
    <div className="px-3 sm:px-4 py-2 bg-white border-t border-gray-200 flex-shrink-0">
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        onClick={handleFileSelect}
        disabled={uploading}
        className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition disabled:opacity-50 w-full sm:w-auto justify-center sm:justify-start"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
          />
        </svg>
        {uploading ? "Mengirim..." : `Kirim File ke ${selectedDevice?.name}`}
      </button>
    </div>
  );
}
