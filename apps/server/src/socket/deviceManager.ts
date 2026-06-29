import type { Device } from "@locallink/shared";

const devices = new Map<string, Device>();

export function addDevice(id: string, name: string): Device {
  const device: Device = {
    id,
    name,
    joinedAt: new Date().toISOString(),
  };
  devices.set(id, device);
  return device;
}

export function removeDevice(id: string): void {
  devices.delete(id);
}

export function getDevice(id: string): Device | undefined {
  return devices.get(id);
}

export function getAllDevices(): Device[] {
  return Array.from(devices.values());
}

export function updateDeviceName(id: string, name: string): void {
  const device = devices.get(id);
  if (device) {
    device.name = name;
  }
}
