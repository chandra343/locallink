import { useState, useEffect } from "react";

interface ServerInfo {
  url: string;
  qrCode: string;
}

export default function QRCodeDisplay() {
  const [info, setInfo] = useState<ServerInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    fetch("/api/qrcode")
      .then((res) => res.json())
      .then((data) => {
        setInfo(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-4 text-center text-gray-400 text-sm border-t border-gray-200">
        Loading...
      </div>
    );
  }

  if (!info) {
    return (
      <div className="p-4 text-center text-red-400 text-sm border-t border-gray-200">
        Gagal memuat QR Code
      </div>
    );
  }

  return (
    <div className="border-t border-gray-200 flex-shrink-0">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-3 flex items-center justify-between hover:bg-gray-50 transition"
      >
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          QR Code Koneksi
        </span>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {expanded && (
        <div className="px-4 pb-4 flex flex-col items-center gap-2">
          <img
            src={info.qrCode}
            alt="QR Code"
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-lg"
          />
          <p className="text-xs text-gray-500 text-center break-all select-all">
            {info.url}
          </p>
        </div>
      )}
    </div>
  );
}
