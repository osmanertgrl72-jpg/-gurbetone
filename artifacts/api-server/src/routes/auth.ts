import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, walletsTable } from "@workspace/db";
import { logger } from "../lib/logger";

const router: IRouter = Router();

// Simple password hash (in production use bcrypt)
function hashPassword(password: string): string {
  return Buffer.from(password + "gurbet_salt").toString("base64");
}

function makeToken(userId: number): string {
  return Buffer.from(`${userId}:${Date.now()}`).toString("base64");
}

router.post("/auth/register", async (req, res): Promise<void> => {
  const { email, password, name, language, country, city } = req.body;
  if (!email || !password || !name) {
    res.status(400).json({ error: "email, password ve name zorunludur" });
    return;
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ error: "Bu e-posta zaten kayıtlı" });
    return;
  }

  const [user] = await db.insert(usersTable).values({
    email,
    password: hashPassword(password),
    name,
    language: language || "tr",
    country: country || null,
    city: city || null,
  }).returning();

  // Create wallet for user
  await db.insert(walletsTable).values({ userId: user.id, balance: 0, currency: "EUR" });

  const token = makeToken(user.id);
  const { password: _, ...safeUser } = user;
  res.status(201).json({ token, user: safeUser });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "email ve password zorunludur" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user || user.password !== hashPassword(password)) {
    res.status(401).json({ error: "Geçersiz e-posta veya şifre" });
    return;
  }

  if (user.banned) {
    res.status(403).json({ error: "Hesabınız askıya alınmıştır" });
    return;
  }

  const token = makeToken(user.id);
  const { password: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ error: "Token gerekli" });
    return;
  }

  try {
    const token = authHeader.replace("Bearer ", "");
    const decoded = Buffer.from(token, "base64").toString();
    const userId = parseInt(decoded.split(":")[0], 10);

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (!user) {
      res.status(401).json({ error: "Geçersiz token" });
      return;
    }

    const { password: _, ...safeUser } = user;
    res.json(safeUser);
  } catch {
    res.status(401).json({ error: "Geçersiz token" });
  }
});

router.post("/auth/logout", async (_req, res): Promise<void> => {
  res.json({ success: true });
});

export default router;
