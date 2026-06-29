import { create } from "zustand";
import type { FileTransfer, FileTransferRequest } from "@locallink/shared";

interface TransferState {
  transfers: FileTransfer[];
  addTransfer: (request: FileTransferRequest) => void;
  updateTransferStatus: (
    transferId: string,
    status: FileTransfer["status"]
  ) => void;
  updateTransferProgress: (transferId: string, progress: number) => void;
  getTransfer: (transferId: string) => FileTransfer | undefined;
}

export const useTransferStore = create<TransferState>((set, get) => ({
  transfers: [],
  addTransfer: (request) =>
    set((state) => ({
      transfers: [
        ...state.transfers,
        { ...request, status: "pending", progress: 0 },
      ],
    })),
  updateTransferStatus: (transferId, status) =>
    set((state) => ({
      transfers: state.transfers.map((t) =>
        t.transferId === transferId ? { ...t, status } : t
      ),
    })),
  updateTransferProgress: (transferId, progress) =>
    set((state) => ({
      transfers: state.transfers.map((t) =>
        t.transferId === transferId ? { ...t, progress } : t
      ),
    })),
  getTransfer: (transferId) => {
    return get().transfers.find((t) => t.transferId === transferId);
  },
}));
