import { prisma } from "../prisma.js";
import { games } from "./state.js";
import { correctOptionIds, leaderboard, publicQuestion, answerCounts } from "./view.js";

export function sendQuestion(io, code) {
  const game = games.get(code);
  game.currentIndex++;

  if (game.currentIndex >= game.questions.length) {
    return endGame(io, code);
  }

  for (const p of game.players.values()) {
    p.answered = false;
    p.lastCorrect = null;
    p.lastGained = 0;
    p.lastAnswer = [];
  }
  game.phase = "question";
  game.questionStart = Date.now();

  const q = game.questions[game.currentIndex];
  io.to(code).emit("game:question", {
    index: game.currentIndex,
    total: game.questions.length,
    timeLimit: game.timePerQuestion,
    quizTitle: game.quizTitle,
    question: publicQuestion(q),
  });

  clearTimeout(game.timer);
  game.timer = setTimeout(
    () => revealResults(io, code),
    game.timePerQuestion * 1000
  );
}

export function revealResults(io, code) {
  const game = games.get(code);
  if (!game) return;
  clearTimeout(game.timer);
  game.phase = "results";

  const q = game.questions[game.currentIndex];
  const correctIds = correctOptionIds(q);

  io.to(code).emit("question:results", {
    correctOptionIds: correctIds,
    counts: answerCounts(game, q),
    leaderboard: leaderboard(game),
  });
}

export async function endGame(io, code) {
  const game = games.get(code);
  if (!game) return;
  game.phase = "over";

  await prisma.game.update({
    where: { id: game.dbId },
    data: { status: "FINISHED", finishedAt: new Date() },
  });
  for (const p of game.players.values()) {
    await prisma.player.update({ where: { id: p.dbId }, data: { score: p.score } });
  }

  io.to(code).emit("game:over", { leaderboard: leaderboard(game) });
  setTimeout(() => games.delete(code), 10 * 60 * 1000);
}
