import { useEffect, useRef } from "react";
import { socket, connectSocket } from "../lib/socket.ts";
import { useDeviceStore } from "../stores/deviceStore.ts";
import { useChatStore } from "../stores/chatStore.ts";
import { useTransferStore } from "../stores/transferStore.ts";
import type { Device, ChatMessage, FileTransferRequest } from "@locallink/shared";

export function useSocket() {
  const initialized = useRef(false);
  const { myDeviceName } = useDeviceStore();

  useEffect(() => {
    if (initialized.current || !myDeviceName) return;
    initialized.current = true;

    const handleConnect = () => {
      const id = socket.id!;
      useDeviceStore.getState().setMyDeviceId(id);
    };

    const handleDeviceList = (devices: Device[]) => {
      useDeviceStore.getState().setDevices(devices);
    };

    const handleDeviceJoined = (device: Device) => {
      useDeviceStore.getState().addDevice(device);
    };

    const handleDeviceLeft = (deviceId: string) => {
      useDeviceStore.getState().removeDevice(deviceId);
    };

    const handleReceiveMessage = (message: ChatMessage) => {
      const myId = socket.id!;
      useChatStore.getState().addMessage(message, myId);
    };

    const handleFileRequest = (request: FileTransferRequest) => {
      useTransferStore.getState().addTransfer(request);
    };

    const handleFileAccepted = (transferId: string) => {
      useTransferStore.getState().updateTransferStatus(transferId, "accepted");
    };

    const handleFileRejected = (transferId: string) => {
      useTransferStore.getState().updateTransferStatus(transferId, "rejected");
    };

    const handleFileProgress = (transferId: string, progress: number) => {
      useTransferStore.getState().updateTransferProgress(transferId, progress);
    };

    const handleFileCompleted = (transferId: string) => {
      useTransferStore.getState().updateTransferStatus(transferId, "completed");
      useTransferStore.getState().updateTransferProgress(transferId, 100);
    };

    const handleFileFailed = (transferId: string, _reason: string) => {
      useTransferStore.getState().updateTransferStatus(transferId, "failed");
    };

    socket.on("connect", handleConnect);
    socket.on("device_list", handleDeviceList);
    socket.on("device_joined", handleDeviceJoined);
    socket.on("device_left", handleDeviceLeft);
    socket.on("receive_message", handleReceiveMessage);
    socket.on("file_request", handleFileRequest);
    socket.on("file_accepted", handleFileAccepted);
    socket.on("file_rejected", handleFileRejected);
    socket.on("file_progress", handleFileProgress);
    socket.on("file_completed", handleFileCompleted);
    socket.on("file_failed", handleFileFailed);

    // Connect after all listeners are registered
    connectSocket(myDeviceName);

    // If already connected (e.g. page didn't reload but hook re-ran)
    if (socket.connected) {
      useDeviceStore.getState().setMyDeviceId(socket.id!);
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("device_list", handleDeviceList);
      socket.off("device_joined", handleDeviceJoined);
      socket.off("device_left", handleDeviceLeft);
      socket.off("receive_message", handleReceiveMessage);
      socket.off("file_request", handleFileRequest);
      socket.off("file_accepted", handleFileAccepted);
      socket.off("file_rejected", handleFileRejected);
      socket.off("file_progress", handleFileProgress);
      socket.off("file_completed", handleFileCompleted);
      socket.off("file_failed", handleFileFailed);
    };
  }, [myDeviceName]);
}
