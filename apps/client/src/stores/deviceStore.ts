import { create } from "zustand";
import type { Device } from "@locallink/shared";

interface DeviceState {
  myDeviceId: string | null;
  myDeviceName: string;
  devices: Device[];
  selectedDeviceId: string | null;
  setMyDeviceId: (id: string) => void;
  setMyDeviceName: (name: string) => void;
  setDevices: (devices: Device[]) => void;
  addDevice: (device: Device) => void;
  removeDevice: (deviceId: string) => void;
  setSelectedDeviceId: (id: string | null) => void;
}

export const useDeviceStore = create<DeviceState>((set) => ({
  myDeviceId: null,
  myDeviceName: localStorage.getItem("locallink_device_name") || "",
  devices: [],
  selectedDeviceId: null,
  setMyDeviceId: (id) => set({ myDeviceId: id }),
  setMyDeviceName: (name) => {
    localStorage.setItem("locallink_device_name", name);
    set({ myDeviceName: name });
  },
  setDevices: (devices) => set({ devices }),
  addDevice: (device) =>
    set((state) => ({
      devices: state.devices.some((d) => d.id === device.id)
        ? state.devices
        : [...state.devices, device],
    })),
  removeDevice: (deviceId) =>
    set((state) => ({
      devices: state.devices.filter((d) => d.id !== deviceId),
      selectedDeviceId:
        state.selectedDeviceId === deviceId ? null : state.selectedDeviceId,
    })),
  setSelectedDeviceId: (id) => set({ selectedDeviceId: id }),
}));
