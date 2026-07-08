import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { prisma } from "../prisma.js";

const router = Router();

router.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  message: { error: "Слишком много попыток, попробуйте через минуту" },
  standardHeaders: true,
  legacyHeaders: false,
}));

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

function publicUser({ password, ...rest }) {
  return rest;
}

router.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Заполните все поля" });
  }
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Некорректный email" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Пароль минимум 6 символов" });
  }
  if (name.length > 24) return res.status(400).json({ error: "Имя не длиннее 24 символов" });
  if (email.length > 254) return res.status(400).json({ error: "Слишком длинный email" });
  if (password.length > 72) return res.status(400).json({ error: "Пароль не длиннее 72 символов" });

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: "Email уже занят" });

  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hash,
      role: role === "ORGANIZER" ? "ORGANIZER" : "PARTICIPANT",
    },
  });

  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Неверный email или пароль" });
  }
  res.json({ token: createToken(user), user: publicUser(user) });
});

export default router;
