import type { Server, Socket } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  ChatMessage,
  FileTransferRequest,
} from "@locallink/shared";
import crypto from "crypto";
import {
  addDevice,
  removeDevice,
  getAllDevices,
} from "./deviceManager.js";

type IOServer = Server<ClientToServerEvents, ServerToClientEvents>;
type IOSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

// Track transferId -> { from, to, fileName, fileSize, fileType }
const pendingTransfers = new Map<string, FileTransferRequest>();

export function getPendingTransfer(transferId: string): FileTransferRequest | undefined {
  return pendingTransfers.get(transferId);
}

export function removePendingTransfer(transferId: string): void {
  pendingTransfers.delete(transferId);
}

export function setupSocketHandlers(io: IOServer): void {
  io.on("connection", (socket: IOSocket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // Register device
    socket.on("register_device", (name: string) => {
      const device = addDevice(socket.id, name);
      console.log(`[Device] Registered: ${device.name} (${device.id})`);
      console.log(`[Device] All devices:`, getAllDevices().map(d => `${d.name}(${d.id})`));

      // Broadcast updated device list to ALL connected devices
      io.emit("device_list", getAllDevices());
    });

    // Chat message
    socket.on("send_message", (msg) => {
      const message: ChatMessage = {
        id: crypto.randomUUID(),
        from: socket.id, // Always use actual socket ID, not client-provided
        to: msg.to,
        message: msg.message,
        timestamp: new Date().toISOString(),
      };

      console.log(`[Chat] ${socket.id} -> ${msg.to}: "${msg.message}"`);
      console.log(`[Chat] Target socket exists: ${io.sockets.sockets.has(msg.to)}`);

      // Send to target device
      io.to(msg.to).emit("receive_message", message);
      // Also send back to sender for confirmation
      socket.emit("receive_message", message);
    });

    // File transfer request
    socket.on("file_request", (req) => {
      const transferId = crypto.randomUUID();
      const request: FileTransferRequest = {
        transferId,
        from: socket.id, // Use actual socket ID
        to: req.to,
        fileName: req.fileName,
        fileSize: req.fileSize,
        fileType: req.fileType,
      };

      pendingTransfers.set(transferId, request);

      console.log(`[File] Request from ${socket.id} to ${req.to}: ${req.fileName}`);

      // Send file request to target device
      io.to(req.to).emit("file_request", request);
    });

    // File accepted
    socket.on("file_accept", (transferId: string) => {
      const transfer = pendingTransfers.get(transferId);
      if (transfer) {
        io.to(transfer.from).emit("file_accepted", transferId);
      }
    });

    // File rejected
    socket.on("file_reject", (transferId: string) => {
      const transfer = pendingTransfers.get(transferId);
      if (transfer) {
        io.to(transfer.from).emit("file_rejected", transferId);
        pendingTransfers.delete(transferId);
      }
    });

    // File progress
    socket.on("file_progress", (transferId: string, progress: number) => {
      const transfer = pendingTransfers.get(transferId);
      if (transfer) {
        io.to(transfer.to).emit("file_progress", transferId, progress);
      }
    });

    // File completed
    socket.on("file_completed", (transferId: string) => {
      const transfer = pendingTransfers.get(transferId);
      if (transfer) {
        io.to(transfer.to).emit("file_completed", transferId);
      }
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
      removeDevice(socket.id);
      io.emit("device_left", socket.id);
    });
  });
}
