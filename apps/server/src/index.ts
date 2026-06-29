import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import QRCode from "qrcode";
import { getLocalIP } from "./utils/network.js";
import { startCleanupScheduler } from "./utils/cleanup.js";
import { setupSocketHandlers } from "./socket/handlers.js";
import uploadRouter from "./routes/upload.js";
import downloadRouter from "./routes/download.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 1903;
const app = express();
const server = createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
  maxHttpBufferSize: 1e9, // 1GB for large payloads
});

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/upload", uploadRouter);
app.use("/api/download", downloadRouter);

// QR code endpoint
app.get("/api/qrcode", async (_req, res) => {
  const localIP = getLocalIP();
  const url = `http://${localIP}:${PORT}`;
  try {
    const qrDataUrl = await QRCode.toDataURL(url, {
      width: 256,
      margin: 2,
    });
    res.json({ url, qrCode: qrDataUrl });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate QR code" });
  }
});

// Server info endpoint
app.get("/api/info", (_req, res) => {
  const localIP = getLocalIP();
  res.json({
    ip: localIP,
    port: PORT,
    url: `http://${localIP}:${PORT}`,
  });
});

// Serve frontend in production
const clientDistPath = path.resolve(__dirname, "../../client/dist");
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  // Fallback to index.html for SPA routing (but not for /api or /socket.io)
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/socket.io")) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

// Setup socket handlers
setupSocketHandlers(io);

// Start cleanup scheduler
startCleanupScheduler();

// Ensure uploads directory
const uploadsDir = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Start server
server.listen(PORT, "0.0.0.0", () => {
  const localIP = getLocalIP();
  console.log("");
  console.log("  ╔══════════════════════════════════════════╗");
  console.log("  ║          LocalLink Server Running        ║");
  console.log("  ╠══════════════════════════════════════════╣");
  console.log(`  ║  Local:   http://localhost:${PORT}         ║`);
  console.log(`  ║  Network: http://${localIP}:${PORT}  ║`);
  console.log("  ╚══════════════════════════════════════════╝");
  console.log("");
  console.log("  Scan QR code or open the URL above on other devices.");
  console.log("");
});
