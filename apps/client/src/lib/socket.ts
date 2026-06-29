import { io, Socket } from "socket.io-client";
import type {
  ServerToClientEvents,
  ClientToServerEvents,
} from "@locallink/shared";

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const URL = window.location.origin;

export const socket: TypedSocket = io(URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  transports: ["websocket", "polling"],
});

let _deviceName = "";

export function connectSocket(deviceName: string): void {
  _deviceName = deviceName;
  if (socket.connected) {
    // Already connected, just register
    socket.emit("register_device", _deviceName);
  } else {
    socket.connect();
  }
}

export function getDeviceName(): string {
  return _deviceName;
}

export function disconnectSocket(): void {
  socket.disconnect();
}
