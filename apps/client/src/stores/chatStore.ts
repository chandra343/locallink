import { create } from "zustand";
import type { ChatMessage } from "@locallink/shared";

interface ChatState {
  // Messages grouped by conversation (other device id)
  messages: Record<string, ChatMessage[]>;
  addMessage: (message: ChatMessage, myDeviceId: string) => void;
  getConversation: (deviceId: string) => ChatMessage[];
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: {},
  addMessage: (message, myDeviceId) =>
    set((state) => {
      // Determine conversation partner
      const partnerId =
        message.from === myDeviceId ? message.to : message.from;
      const existing = state.messages[partnerId] || [];
      // Prevent duplicates
      if (existing.some((m) => m.id === message.id)) {
        return state;
      }
      return {
        messages: {
          ...state.messages,
          [partnerId]: [...existing, message],
        },
      };
    }),
  getConversation: (deviceId: string) => {
    return get().messages[deviceId] || [];
  },
}));
