import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { roomStatus } from "../game/index.js";

const router = Router();
router.use(requireAuth);

router.get("/:code/joinable", (req, res) => {
  res.json(roomStatus(req.params.code, req.user.id));
});

router.get("/:id/results", async (req, res) => {
  const game = await prisma.game.findUnique({
    where: { id: Number(req.params.id) },
    include: { players: true },
  });
  if (!game || game.status !== "FINISHED") return res.status(404).json({ error: "Результаты не найдены" });

  const isHost = game.hostId === req.user.id;
  const isPlayer = game.players.some((p) => p.userId === req.user.id);
  if (!isHost && !isPlayer) return res.status(403).json({ error: "Нет доступа" });

  const players = [...game.players]
    .sort((a, b) => b.score - a.score)
    .map((p) => ({ nickname: p.nickname, score: p.score, me: p.userId === req.user.id }));

  res.json({ quizTitle: game.quizTitle, date: game.finishedAt, players });
});

export default router;
