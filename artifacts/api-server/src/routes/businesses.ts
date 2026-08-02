import { Router, type IRouter } from "express";
import { eq, ilike, and, desc } from "drizzle-orm";
import { db, businessesTable } from "@workspace/db";
import type { SQL } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses", async (req, res): Promise<void> => {
  const { category, city, country, search, limit = "20", offset = "0" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (category) conditions.push(eq(businessesTable.category, category));
  if (city) conditions.push(ilike(businessesTable.city, `%${city}%`));
  if (country) conditions.push(eq(businessesTable.country, country));
  if (search) conditions.push(ilike(businessesTable.name, `%${search}%`));

  const businesses = await db.select().from(businessesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(businessesTable.createdAt))
    .limit(parseInt(limit)).offset(parseInt(offset));
  res.json(businesses);
});

router.post("/businesses", async (req, res): Promise<void> => {
  const { name, category, country, city } = req.body;
  if (!name || !category || !country || !city) {
    res.status(400).json({ error: "name, category, country, city zorunludur" }); return;
  }
  const ownerId = req.body.ownerId || 1; // In production, get from auth token
  const [biz] = await db.insert(businessesTable).values({ ...req.body, ownerId }).returning();
  res.status(201).json(biz);
});

router.get("/businesses/featured", async (_req, res): Promise<void> => {
  const businesses = await db.select().from(businessesTable)
    .where(eq(businessesTable.featured, true))
    .orderBy(desc(businessesTable.createdAt)).limit(6);
  res.json(businesses);
});

router.get("/businesses/stats", async (_req, res): Promise<void> => {
  const businesses = await db.select().from(businessesTable);
  const stats: Record<string, number> = {};
  for (const b of businesses) {
    stats[b.category] = (stats[b.category] || 0) + 1;
  }
  res.json(Object.entries(stats).map(([category, count]) => ({ category, count })));
});

router.get("/businesses/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [biz] = await db.select().from(businessesTable).where(eq(businessesTable.id, id));
  if (!biz) { res.status(404).json({ error: "İşletme bulunamadı" }); return; }
  res.json(biz);
});

router.patch("/businesses/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [biz] = await db.update(businessesTable).set(req.body).where(eq(businessesTable.id, id)).returning();
  if (!biz) { res.status(404).json({ error: "İşletme bulunamadı" }); return; }
  res.json(biz);
});

router.delete("/businesses/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  await db.delete(businessesTable).where(eq(businessesTable.id, id));
  res.sendStatus(204);
});

export default router;
