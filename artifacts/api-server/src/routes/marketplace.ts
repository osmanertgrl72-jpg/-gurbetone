import { Router, type IRouter } from "express";
import { eq, ilike, and, desc, gte, lte } from "drizzle-orm";
import { db, marketplaceTable } from "@workspace/db";
import type { SQL } from "drizzle-orm";

const router: IRouter = Router();

router.get("/marketplace", async (req, res): Promise<void> => {
  const { category, city, country, minPrice, maxPrice, search, limit = "20", offset = "0" } = req.query as Record<string, string>;
  const conditions: SQL[] = [eq(marketplaceTable.sold, false)];
  if (category) conditions.push(eq(marketplaceTable.category, category));
  if (city) conditions.push(ilike(marketplaceTable.city, `%${city}%`));
  if (country) conditions.push(eq(marketplaceTable.country, country));
  if (minPrice) conditions.push(gte(marketplaceTable.price, parseFloat(minPrice)));
  if (maxPrice) conditions.push(lte(marketplaceTable.price, parseFloat(maxPrice)));
  if (search) conditions.push(ilike(marketplaceTable.title, `%${search}%`));

  const items = await db.select().from(marketplaceTable)
    .where(and(...conditions))
    .orderBy(desc(marketplaceTable.createdAt))
    .limit(parseInt(limit)).offset(parseInt(offset));
  res.json(items);
});

router.post("/marketplace", async (req, res): Promise<void> => {
  const { title, category, country, city, price, currency, condition } = req.body;
  if (!title || !category || !country || !city || price == null || !currency || !condition) {
    res.status(400).json({ error: "Zorunlu alanlar eksik" }); return;
  }
  const sellerId = req.body.sellerId || 1;
  const [item] = await db.insert(marketplaceTable).values({ ...req.body, sellerId }).returning();
  res.status(201).json(item);
});

router.get("/marketplace/featured", async (_req, res): Promise<void> => {
  const items = await db.select().from(marketplaceTable)
    .where(and(eq(marketplaceTable.featured, true), eq(marketplaceTable.sold, false)))
    .orderBy(desc(marketplaceTable.createdAt)).limit(6);
  res.json(items);
});

router.get("/marketplace/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [item] = await db.select().from(marketplaceTable).where(eq(marketplaceTable.id, id));
  if (!item) { res.status(404).json({ error: "İlan bulunamadı" }); return; }
  res.json(item);
});

router.patch("/marketplace/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [item] = await db.update(marketplaceTable).set(req.body).where(eq(marketplaceTable.id, id)).returning();
  if (!item) { res.status(404).json({ error: "İlan bulunamadı" }); return; }
  res.json(item);
});

router.delete("/marketplace/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  await db.delete(marketplaceTable).where(eq(marketplaceTable.id, id));
  res.sendStatus(204);
});

export default router;
