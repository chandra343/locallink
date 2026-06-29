// ===== Device =====

export interface Device {
  id: string;
  name: string;
  joinedAt: string;
}

// ===== Chat =====

export interface ChatMessage {
  id: string;
  from: string;
  to: string;
  message: string;
  timestamp: string;
}

// ===== File Transfer =====

export type FileTransferStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "uploading"
  | "completed"
  | "failed";

export interface FileTransferRequest {
  transferId: string;
  from: string;
  to: string;
  fileName: string;
  fileSize: number;
  fileType: string;
}

export interface FileTransfer extends FileTransferRequest {
  status: FileTransferStatus;
  progress: number; // 0-100
}

// ===== Socket Events =====

export interface ServerToClientEvents {
  device_list: (devices: Device[]) => void;
  device_joined: (device: Device) => void;
  device_left: (deviceId: string) => void;
  receive_message: (message: ChatMessage) => void;
  file_request: (request: FileTransferRequest) => void;
  file_accepted: (transferId: string) => void;
  file_rejected: (transferId: string) => void;
  file_progress: (transferId: string, progress: number) => void;
  file_completed: (transferId: string) => void;
  file_failed: (transferId: string, reason: string) => void;
}

export interface ClientToServerEvents {
  register_device: (name: string) => void;
  send_message: (message: Omit<ChatMessage, "id" | "timestamp">) => void;
  file_request: (request: Omit<FileTransferRequest, "transferId">) => void;
  file_accept: (transferId: string) => void;
  file_reject: (transferId: string) => void;
  file_progress: (transferId: string, progress: number) => void;
  file_completed: (transferId: string) => void;
}
