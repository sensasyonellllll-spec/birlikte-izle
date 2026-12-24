const express = require("express");
const http = require("http");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;
const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safe}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("video/") || /\.(mp4|webm|ogg|mov|m4v)$/i.test(file.originalname)) cb(null, true);
    else cb(new Error("Lütfen video dosyası seçin."));
  }
});

app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(uploadDir));
app.post("/upload", upload.single("video"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Video yüklenemedi." });
  res.json({ url: `/uploads/${encodeURIComponent(req.file.filename)}`, name: req.file.originalname });
});
app.get("/health", (_req, res) => res.json({ ok: true }));

const roomState = new Map();
io.on("connection", socket => {
  socket.on("join-room", ({ room, name }) => {
    if (!/^[A-Z0-9]{4,8}$/.test(room || "")) return socket.emit("notice", "Oda kodu geçersiz.");
    const members = io.sockets.adapter.rooms.get(room);
    if (members && members.size >= 2) return socket.emit("notice", "Bu oda dolu. En fazla iki kişi katılabilir.");
    socket.join(room);
    socket.data.room = room;
    socket.data.name = String(name || "Misafir").slice(0, 24);
    socket.to(room).emit("peer-joined", socket.data.name);
    socket.emit("room-ready", { state: roomState.get(room) || null, members: (io.sockets.adapter.rooms.get(room) || new Set()).size });
    io.to(room).emit("presence", { count: (io.sockets.adapter.rooms.get(room) || new Set()).size });
  });
  socket.on("media-event", payload => {
    const room = socket.data.room;
    if (!room || !payload || !["play", "pause", "seek", "load"].includes(payload.type)) return;
    if (payload.type === "load") roomState.set(room, { url: payload.url, name: payload.name });
    socket.to(room).emit("media-event", payload);
  });
  socket.on("chat-message", message => {
    const room = socket.data.room;
    if (!room) return;
    io.to(room).emit("chat-message", { name: socket.data.name, message: String(message || "").slice(0, 500), at: Date.now() });
  });
  socket.on("disconnect", () => {
    const room = socket.data.room;
    if (!room) return;
    socket.to(room).emit("peer-left");
    const members = io.sockets.adapter.rooms.get(room);
    io.to(room).emit("presence", { count: members ? members.size : 0 });
    if (!members || members.size === 0) roomState.delete(room);
  });
});

app.use((err, _req, res, _next) => res.status(400).json({ error: err.message || "Yükleme hatası." }));
server.listen(PORT, () => console.log(`Birlikte İzle hazır: http://localhost:${PORT}`));