import { prisma } from "../prisma.js";

export const games = new Map();

async function uniqueCode() {
  while (true) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    if (games.has(code)) continue;
    const exists = await prisma.game.findUnique({ where: { code } });
    if (!exists) return code;
  }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function createGame(quiz, hostUserId) {
  const code = await uniqueCode();
  const dbGame = await prisma.game.create({
    data: { code, quizId: quiz.id, quizTitle: quiz.title, quizCategory: quiz.category, hostId: hostUserId, status: "LOBBY" },
  });

  const questions = quiz.questions.map((q) => ({
    ...q,
    options: quiz.shuffleOptions ? shuffle(q.options) : q.options,
  }));

  games.set(code, {
    dbId: dbGame.id,
    hostId: hostUserId,
    quizTitle: quiz.title,
    category: quiz.category,
    rules: quiz.rules || "",
    timePerQuestion: quiz.timePerQuestion,
    questions,
    currentIndex: -1,
    phase: "lobby",
    players: new Map(),
    timer: null,
    lobbyTimer: null,
    questionStart: 0,
  });
  return code;
}

export function activeGamesForHost(userId) {
  const result = [];
  for (const [code, game] of games) {
    if (game.hostId === userId && game.phase !== "over") {
      result.push({ code, quizTitle: game.quizTitle, players: game.players.size });
    }
  }
  return result;
}

export function activeGamesForPlayer(userId) {
  const result = [];
  for (const [code, game] of games) {
    if (game.phase === "over") continue;
    for (const p of game.players.values()) {
      if (p.userId === userId) {
        result.push({ code, quizTitle: game.quizTitle });
        break;
      }
    }
  }
  return result;
}

export function roomStatus(code, userId) {
  const game = games.get(code);
  if (!game) return { joinable: false, reason: "notfound" };
  const isPlayer = [...game.players.values()].some((p) => p.userId === userId);
  if (game.phase !== "lobby" && !isPlayer) return { joinable: false, reason: "started" };
  return { joinable: true };
}

export async function deleteDbGame(game) {
  try {
    await prisma.game.delete({ where: { id: game.dbId } });
  } catch {}
}

export async function deleteEmptyLobby(code) {
  const game = games.get(code);
  if (!game || game.phase !== "lobby" || game.hostSocketId || game.players.size > 0) return;
  games.delete(code);
  await deleteDbGame(game);
}

export function refreshLobbyCleanup(code) {
  const game = games.get(code);
  if (!game) return;
  clearTimeout(game.lobbyTimer);
  game.lobbyTimer = null;
  if (game.phase === "lobby" && !game.hostSocketId && game.players.size === 0) {
    game.lobbyTimer = setTimeout(() => deleteEmptyLobby(code), 5 * 60 * 1000);
  }
}
