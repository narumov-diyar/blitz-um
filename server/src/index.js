import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { Server } from "socket.io";
import authRouter from "./routes/auth.js";
import quizzesRouter from "./routes/quizzes.js";
import meRouter from "./routes/me.js";
import gamesRouter from "./routes/games.js";
import { registerGameSockets } from "./game/index.js";

const PORT = process.env.PORT || 4000;
const clientDist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../client/dist");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/quizzes", quizzesRouter);
app.use("/api/me", meRouter);
app.use("/api/games", gamesRouter);

app.use(express.static(clientDist));
app.use((req, res) => {
  if (req.path.startsWith("/api")) return res.status(404).json({ error: "Not found" });
  res.sendFile(path.join(clientDist, "index.html"));
});

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

registerGameSockets(io);

httpServer.listen(PORT, () => console.log(`server on http://localhost:${PORT}`));
