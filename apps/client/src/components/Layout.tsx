import { useState } from "react";
import DeviceList from "./DeviceList.tsx";
import ChatPanel from "./ChatPanel.tsx";
import FileTransfer from "./FileTransfer.tsx";
import FileRequestDialog from "./FileRequestDialog.tsx";
import TransferProgress from "./TransferProgress.tsx";
import QRCodeDisplay from "./QRCodeDisplay.tsx";
import { useDeviceStore } from "../stores/deviceStore.ts";

export default function Layout() {
  const { myDeviceName, selectedDeviceId } = useDeviceStore();
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-3 sm:px-4 py-3 flex items-center justify-between flex-shrink-0 z-10">
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile menu button */}
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 transition"
            aria-label="Toggle sidebar"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-blue-600">LocalLink</h1>
          <span className="text-xs sm:text-sm text-gray-400 hidden sm:inline">
            Transfer lokal tanpa internet
          </span>
        </div>
        <div className="text-xs sm:text-sm text-gray-600 truncate max-w-[120px] sm:max-w-none">
          <span className="font-medium">{myDeviceName}</span>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar overlay for mobile */}
        {showSidebar && (
          <div
            className="fixed inset-0 bg-black/30 z-20 lg:hidden"
            onClick={() => setShowSidebar(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 z-30
            w-72 sm:w-80 lg:w-72 xl:w-80
            bg-white border-r border-gray-200
            flex flex-col flex-shrink-0
            transform transition-transform duration-200 ease-in-out
            ${showSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            top-0 lg:top-auto
          `}
        >
          {/* Close button on mobile */}
          <div className="lg:hidden flex justify-end p-2">
            <button
              onClick={() => setShowSidebar(false)}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition"
              aria-label="Close sidebar"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <DeviceList onDeviceSelect={() => setShowSidebar(false)} />
          </div>
          <QRCodeDisplay />
        </aside>

        {/* Chat area */}
        <main className="flex-1 flex flex-col overflow-hidden min-w-0">
          {selectedDeviceId ? (
            <>
              <ChatPanel />
              <TransferProgress />
              <FileTransfer />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-4">
              <svg className="w-16 h-16 mb-4 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-center text-sm sm:text-base">Pilih device untuk memulai chat</p>
              <p className="text-center text-xs text-gray-300 mt-1 lg:hidden">
                Tap menu di kiri atas untuk melihat device
              </p>
            </div>
          )}
        </main>
      </div>

      {/* File request dialog (modal) */}
      <FileRequestDialog />
    </div>
  );
}
