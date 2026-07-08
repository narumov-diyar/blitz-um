import jwt from "jsonwebtoken";
import { prisma } from "../prisma.js";
import { games, deleteDbGame, refreshLobbyCleanup } from "./state.js";
import { playerList, syncState, correctOptionIds, countAnswered } from "./view.js";
import { sendQuestion, revealResults } from "./flow.js";

function sameSet(a, b) {
  return a.length === b.length && a.every((x) => b.includes(x));
}

export function registerGameSockets(io) {
  io.on("connection", (socket) => {
    socket.on("host:join", ({ code, token }) => {
      const game = games.get(code);
      if (!game) return socket.emit("error_msg", "Игра не найдена");
      let userId;
      try {
        userId = jwt.verify(token, process.env.JWT_SECRET).id;
      } catch {
        return socket.emit("error_msg", "Нет доступа");
      }
      if (userId !== game.hostId) return socket.emit("error_msg", "Вы не организатор этой игры");
      socket.join(code);
      socket.data.code = code;
      socket.data.isHost = true;
      if (game.hostSocketId && game.hostSocketId !== socket.id) io.to(game.hostSocketId).emit("session:replaced");
      game.hostSocketId = socket.id;
      refreshLobbyCleanup(code);
      socket.emit("state:sync", syncState(game, null));
    });

    socket.on("host:start", async ({ code }) => {
      const game = games.get(code);
      if (!game || game.phase !== "lobby" || !socket.data.isHost) return;
      try {
        await prisma.game.update({ where: { id: game.dbId }, data: { status: "ACTIVE" } });
      } catch {}
      sendQuestion(io, code);
    });

    socket.on("host:next", ({ code }) => {
      const game = games.get(code);
      if (socket.data.isHost && game && game.phase === "results") sendQuestion(io, code);
    });

    socket.on("host:cancel", async ({ code }) => {
      const game = games.get(code);
      if (!game || game.phase !== "lobby" || !socket.data.isHost) return;
      clearTimeout(game.lobbyTimer);
      io.to(code).emit("game:cancelled");
      games.delete(code);
      await deleteDbGame(game);
    });

    socket.on("player:join", async ({ code, nickname, userId, clientId }) => {
      const game = games.get(code);
      if (!game) return socket.emit("error_msg", "Игра не найдена");
      if (!userId) return socket.emit("error_msg", "Требуется вход");
      socket.join(code);
      socket.data.code = code;

      let key = clientId;
      let player = clientId ? game.players.get(clientId) : null;
      if (!player) {
        for (const [k, p] of game.players) {
          if (p.userId === Number(userId)) { player = p; key = k; break; }
        }
      }

      if (player) {
        if (player.socketId && player.socketId !== socket.id) io.to(player.socketId).emit("session:replaced");
        player.socketId = socket.id;
        player.connected = true;
        if (nickname) player.nickname = nickname;
      } else {
        if (game.phase !== "lobby") return socket.emit("error_msg", "Игра уже началась");
        const dbPlayer = await prisma.player.create({
          data: { gameId: game.dbId, nickname, userId: Number(userId) },
        });
        player = {
          dbId: dbPlayer.id,
          userId: Number(userId),
          nickname,
          score: 0,
          answered: false,
          lastCorrect: null,
          lastGained: 0,
          lastAnswer: [],
          socketId: socket.id,
          connected: true,
        };
        game.players.set(clientId, player);
      }
      socket.data.clientId = key;

      refreshLobbyCleanup(code);
      socket.emit("player:joined", { nickname: player.nickname });
      socket.emit("state:sync", syncState(game, player));
      io.to(code).emit("lobby:update", playerList(game));
    });

    socket.on("player:answer", ({ code, optionIds }) => {
      const game = games.get(code);
      if (!game || game.phase !== "question") return;
      const player = game.players.get(socket.data.clientId);
      if (!player || player.answered) return;
      player.answered = true;
      player.lastAnswer = optionIds;

      const q = game.questions[game.currentIndex];
      const correctIds = correctOptionIds(q);
      const correct = sameSet(optionIds, correctIds);
      player.lastCorrect = correct;

      let gained = 0;
      if (correct) {
        const elapsed = (Date.now() - game.questionStart) / 1000;
        const ratio = Math.max(0, 1 - elapsed / game.timePerQuestion);
        gained = Math.round(500 + 500 * ratio);
        player.score += gained;
      }
      player.lastGained = gained;

      socket.emit("answer:received", { correct, gained });
      io.to(code).emit("game:answered", {
        answered: countAnswered(game),
        total: game.players.size,
      });

      const active = [...game.players.values()].filter((p) => p.connected);
      if (active.length && active.every((p) => p.answered)) revealResults(io, code);
    });

    socket.on("disconnect", async () => {
      const game = games.get(socket.data.code);
      if (!game) return;

      if (socket.data.isHost) {
        if (game.hostSocketId === socket.id) {
          game.hostSocketId = null;
          refreshLobbyCleanup(socket.data.code);
        }
        return;
      }

      const player = game.players.get(socket.data.clientId);
      if (!player || player.socketId !== socket.id) return;

      if (game.phase === "lobby") {
        game.players.delete(socket.data.clientId);
        try {
          await prisma.player.delete({ where: { id: player.dbId } });
        } catch {}
        io.to(socket.data.code).emit("lobby:update", playerList(game));
        refreshLobbyCleanup(socket.data.code);
      } else {
        player.connected = false;
      }
    });
  });
}
