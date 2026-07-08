export function playerList(game) {
  return [...game.players.values()].map((p) => ({
    nickname: p.nickname,
    score: p.score,
  }));
}

export function leaderboard(game) {
  return playerList(game).sort((a, b) => b.score - a.score);
}

export function publicQuestion(q) {
  return {
    id: q.id,
    text: q.text,
    type: q.type,
    imageUrl: q.imageUrl,
    multiple: q.multiple,
    options: q.options.map((o) => ({ id: o.id, text: o.text })),
  };
}

export function correctOptionIds(q) {
  return q.options.filter((o) => o.isCorrect).map((o) => o.id);
}

export function countAnswered(game) {
  return [...game.players.values()].filter((p) => p.answered).length;
}

export function answerCounts(game, q) {
  const counts = {};
  for (const o of q.options) counts[o.id] = 0;
  for (const p of game.players.values()) {
    if (p.lastAnswer) for (const id of p.lastAnswer) if (id in counts) counts[id]++;
  }
  return counts;
}

export function syncState(game, player) {
  const state = { phase: game.phase, players: playerList(game), quizTitle: game.quizTitle, category: game.category, rules: game.rules };

  if (game.phase === "question" || game.phase === "results") {
    const q = game.questions[game.currentIndex];
    state.question = {
      index: game.currentIndex,
      total: game.questions.length,
      timeLimit: game.timePerQuestion,
      question: publicQuestion(q),
    };
    state.answeredCount = countAnswered(game);
    state.total = game.players.size;
  }

  if (game.phase === "question") {
    const elapsed = (Date.now() - game.questionStart) / 1000;
    state.remaining = Math.max(0, Math.ceil(game.timePerQuestion - elapsed));
    state.answered = player ? player.answered : false;
    state.lastCorrect = player ? player.lastCorrect : null;
    state.lastGained = player ? player.lastGained : 0;
  }

  if (game.phase === "results") {
    const q = game.questions[game.currentIndex];
    state.correctOptionIds = correctOptionIds(q);
    state.counts = answerCounts(game, q);
    state.leaderboard = leaderboard(game);
    state.lastCorrect = player ? player.lastCorrect : null;
    state.lastGained = player ? player.lastGained : 0;
  }

  if (game.phase === "over") {
    state.leaderboard = leaderboard(game);
  }

  return state;
}
