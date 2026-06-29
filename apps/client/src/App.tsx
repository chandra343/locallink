import { useSocket } from "./hooks/useSocket.ts";
import { useDeviceStore } from "./stores/deviceStore.ts";
import DeviceNameSetup from "./components/DeviceNameSetup.tsx";
import Layout from "./components/Layout.tsx";

export default function App() {
  const { myDeviceName } = useDeviceStore();

  // Only connect socket after device name is set
  useSocket();

  if (!myDeviceName) {
    return <DeviceNameSetup />;
  }

  return <Layout />;
}
