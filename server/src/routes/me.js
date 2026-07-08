import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { activeGamesForHost, activeGamesForPlayer } from "../game/index.js";

const router = Router();
router.use(requireAuth);

router.get("/active-games", (req, res) => {
  res.json(activeGamesForHost(req.user.id));
});

router.get("/active-plays", (req, res) => {
  res.json(activeGamesForPlayer(req.user.id));
});

router.get("/history", async (req, res) => {
  const players = await prisma.player.findMany({
    where: { userId: req.user.id, game: { status: "FINISHED" } },
    include: { game: { include: { players: true } } },
    orderBy: { id: "desc" },
  });

  const history = players.map((p) => {
    const ranked = [...p.game.players].sort((a, b) => b.score - a.score);
    return {
      gameId: p.gameId,
      quizTitle: p.game.quizTitle,
      category: p.game.quizCategory,
      date: p.game.finishedAt,
      score: p.score,
      rank: ranked.findIndex((x) => x.id === p.id) + 1,
      totalPlayers: p.game.players.length,
    };
  });
  res.json(history);
});

router.get("/hosted", async (req, res) => {
  const games = await prisma.game.findMany({
    where: { hostId: req.user.id, status: "FINISHED" },
    include: { players: true },
    orderBy: { finishedAt: "desc" },
  });

  const hosted = games.map((g) => {
    const winner = [...g.players].sort((a, b) => b.score - a.score)[0];
    return {
      id: g.id,
      quizTitle: g.quizTitle,
      category: g.quizCategory,
      date: g.finishedAt,
      playersCount: g.players.length,
      winner: winner ? winner.nickname : "—",
    };
  });
  res.json(hosted);
});

export default router;
