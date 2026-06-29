import { useDeviceStore } from "../stores/deviceStore.ts";

interface DeviceListProps {
  onDeviceSelect?: () => void;
}

export default function DeviceList({ onDeviceSelect }: DeviceListProps) {
  const { devices, myDeviceId, selectedDeviceId, setSelectedDeviceId } =
    useDeviceStore();

  const otherDevices = devices.filter((d) => d.id !== myDeviceId);

  const handleSelect = (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    onDeviceSelect?.();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 sm:p-4 border-b border-gray-200">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          Device Online ({otherDevices.length})
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {otherDevices.length === 0 ? (
          <div className="p-4 text-center text-gray-400 text-sm">
            <svg className="w-10 h-10 mx-auto mb-2 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
            </svg>
            Belum ada device lain yang terhubung.
            <br />
            <span className="text-xs">Buka URL atau scan QR code dari device lain.</span>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {otherDevices.map((device) => (
              <li key={device.id}>
                <button
                  onClick={() => handleSelect(device.id)}
                  className={`w-full text-left px-3 sm:px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition ${
                    selectedDeviceId === device.id ? "bg-blue-50 border-l-4 border-blue-500" : ""
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
                  <span className="font-medium text-gray-800 truncate text-sm sm:text-base">
                    {device.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
