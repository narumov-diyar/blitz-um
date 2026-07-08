import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth, requireOrganizer } from "../middleware/auth.js";
import { createGame } from "../game/index.js";

const router = Router();
router.use(requireAuth);
router.use(requireOrganizer);

const QUESTIONS_INCLUDE = { questions: { include: { options: true }, orderBy: { order: "asc" } } };

function isOwner(quiz, userId) {
  return !!quiz && quiz.authorId === userId;
}

async function getOwnedQuiz(id, userId) {
  const quiz = await prisma.quiz.findUnique({ where: { id: Number(id) } });
  return isOwner(quiz, userId) ? quiz : null;
}

const LIMITS = { title: 60, rules: 500, question: 150, option: 80, imageUrl: 500 };

function validateQuiz({ title, rules, questions }) {
  if ((title || "").length > LIMITS.title) return "Слишком длинное название";
  if ((rules || "").length > LIMITS.rules) return "Слишком длинные правила";
  if (Array.isArray(questions)) {
    for (const q of questions) {
      if ((q.text || "").length > LIMITS.question) return "Слишком длинный текст вопроса";
      if ((q.imageUrl || "").length > LIMITS.imageUrl) return "Слишком длинная ссылка на изображение";
      for (const o of q.options || []) {
        if ((o.text || "").length > LIMITS.option) return "Слишком длинный вариант ответа";
      }
    }
  }
  return null;
}

function buildQuestions(questions) {
  return questions.map((q, i) => ({
    text: q.text,
    type: q.type === "IMAGE" ? "IMAGE" : "TEXT",
    imageUrl: q.imageUrl || null,
    multiple: !!q.multiple,
    order: i,
    options: { create: (q.options || []).map((o) => ({ text: o.text, isCorrect: !!o.isCorrect })) },
  }));
}

router.post("/", async (req, res) => {
  const { title, category, timePerQuestion, rules, shuffleOptions, questions } = req.body;
  if (!title) return res.status(400).json({ error: "Введите название" });
  const invalid = validateQuiz(req.body);
  if (invalid) return res.status(400).json({ error: invalid });

  const quiz = await prisma.quiz.create({
    data: {
      title,
      category,
      timePerQuestion: Number(timePerQuestion) || 20,
      rules: rules || null,
      shuffleOptions: shuffleOptions !== false,
      authorId: req.user.id,
      ...(Array.isArray(questions) && { questions: { create: buildQuestions(questions) } }),
    },
    include: QUESTIONS_INCLUDE,
  });
  res.status(201).json(quiz);
});

router.get("/", async (req, res) => {
  const quizzes = await prisma.quiz.findMany({
    where: { authorId: req.user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { questions: true, games: { where: { status: { not: "LOBBY" } } } } } },
  });
  res.json(quizzes);
});

router.get("/:id", async (req, res) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: Number(req.params.id) },
    include: QUESTIONS_INCLUDE,
  });
  if (!isOwner(quiz, req.user.id)) return res.status(404).json({ error: "Квиз не найден" });
  res.json(quiz);
});

router.put("/:id", async (req, res) => {
  const quiz = await getOwnedQuiz(req.params.id, req.user.id);
  if (!quiz) return res.status(404).json({ error: "Квиз не найден" });

  const { title, category, timePerQuestion, rules, shuffleOptions, questions } = req.body;
  const invalid = validateQuiz(req.body);
  if (invalid) return res.status(400).json({ error: invalid });

  await prisma.$transaction(async (tx) => {
    await tx.quiz.update({
      where: { id: quiz.id },
      data: { title, category, timePerQuestion: Number(timePerQuestion) || 20, rules, shuffleOptions: shuffleOptions !== false },
    });
    if (Array.isArray(questions)) {
      await tx.question.deleteMany({ where: { quizId: quiz.id } });
      for (const data of buildQuestions(questions)) {
        await tx.question.create({ data: { quizId: quiz.id, ...data } });
      }
    }
  });

  const updated = await prisma.quiz.findUnique({
    where: { id: quiz.id },
    include: QUESTIONS_INCLUDE,
  });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const quiz = await getOwnedQuiz(req.params.id, req.user.id);
  if (!quiz) return res.status(404).json({ error: "Квиз не найден" });

  await prisma.quiz.delete({ where: { id: quiz.id } });
  res.json({ ok: true });
});

router.post("/:id/launch", async (req, res) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: Number(req.params.id) },
    include: QUESTIONS_INCLUDE,
  });
  if (!isOwner(quiz, req.user.id)) return res.status(404).json({ error: "Квиз не найден" });
  if (quiz.questions.length === 0) {
    return res.status(400).json({ error: "Добавьте хотя бы один вопрос" });
  }

  const code = await createGame(quiz, req.user.id);
  res.json({ code });
});

router.post("/:id/duplicate", async (req, res) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: Number(req.params.id) },
    include: QUESTIONS_INCLUDE,
  });
  if (!isOwner(quiz, req.user.id)) return res.status(404).json({ error: "Квиз не найден" });

  const copy = await prisma.quiz.create({
    data: {
      title: `${quiz.title} (копия)`,
      category: quiz.category,
      timePerQuestion: quiz.timePerQuestion,
      rules: quiz.rules,
      shuffleOptions: quiz.shuffleOptions,
      authorId: req.user.id,
      questions: { create: buildQuestions(quiz.questions) },
    },
  });
  res.status(201).json({ id: copy.id });
});

export default router;
