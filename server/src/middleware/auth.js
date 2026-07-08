import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Требуется вход" });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Недействительный токен" });
  }
}

export function requireOrganizer(req, res, next) {
  if (req.user.role !== "ORGANIZER") {
    return res.status(403).json({ error: "Доступно только организаторам" });
  }
  next();
}
