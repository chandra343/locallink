import { useState } from "react";
import { useDeviceStore } from "../stores/deviceStore.ts";

export default function DeviceNameSetup() {
  const { setMyDeviceName } = useDeviceStore();
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) {
      setMyDeviceName(trimmed);
    }
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 w-full max-w-sm sm:max-w-md">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">LocalLink</h1>
          <p className="text-sm sm:text-base text-gray-500">
            Kirim chat dan file antar device di jaringan lokal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="deviceName"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Nama Device
            </label>
            <input
              id="deviceName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="contoh: Laptop Chandra"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm sm:text-base"
              autoFocus
              maxLength={30}
            />
          </div>
          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm sm:text-base"
          >
            Mulai
          </button>
        </form>
      </div>
    </div>
  );
}
