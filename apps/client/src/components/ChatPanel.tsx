import { useState, useRef, useEffect } from "react";
import { socket } from "../lib/socket.ts";
import { useDeviceStore } from "../stores/deviceStore.ts";
import { useChatStore } from "../stores/chatStore.ts";

export default function ChatPanel() {
  const { myDeviceId, selectedDeviceId, devices } = useDeviceStore();
  const { messages } = useChatStore();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const conversation = selectedDeviceId
    ? messages[selectedDeviceId] || []
    : [];
  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const currentId = socket.id;
    if (!input.trim() || !selectedDeviceId || !currentId) return;

    socket.emit("send_message", {
      from: currentId,
      to: selectedDeviceId,
      message: input.trim(),
    });

    setInput("");
  };

  if (!selectedDeviceId) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 p-4">
        <p className="text-center">Pilih device untuk memulai chat</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-white flex-shrink-0">
        <h3 className="font-semibold text-gray-800">{selectedDevice?.name}</h3>
        <p className="text-xs text-gray-400">Online</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 min-h-0">
        {conversation.length === 0 && (
          <p className="text-center text-gray-400 text-sm mt-8">
            Belum ada pesan. Mulai kirim pesan!
          </p>
        )}
        {conversation.map((msg) => {
          const isMine = msg.from === myDeviceId || msg.from === socket.id;
          return (
            <div
              key={msg.id}
              className={`flex ${isMine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] sm:max-w-[70%] px-4 py-2 rounded-2xl ${
                  isMine
                    ? "bg-blue-600 text-white rounded-br-md"
                    : "bg-white text-gray-800 border border-gray-200 rounded-bl-md"
                }`}
              >
                <p className="break-words whitespace-pre-wrap text-sm sm:text-base">{msg.message}</p>
                <p
                  className={`text-xs mt-1 ${
                    isMine ? "text-blue-200" : "text-gray-400"
                  }`}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={sendMessage}
        className="p-3 sm:p-4 bg-white border-t border-gray-200 flex gap-2 flex-shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ketik pesan..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm sm:text-base"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="px-4 sm:px-5 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm sm:text-base"
        >
          Kirim
        </button>
      </form>
    </div>
  );
}
