import { Router, type IRouter } from "express";
import { eq, ilike, and, desc, gte, lte } from "drizzle-orm";
import { db, realEstateTable } from "@workspace/db";
import type { SQL } from "drizzle-orm";

const router: IRouter = Router();

router.get("/realestate", async (req, res): Promise<void> => {
  const { type, city, country, minPrice, maxPrice, search, limit = "20", offset = "0" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (type) conditions.push(eq(realEstateTable.type, type));
  if (city) conditions.push(ilike(realEstateTable.city, `%${city}%`));
  if (country) conditions.push(eq(realEstateTable.country, country));
  if (minPrice) conditions.push(gte(realEstateTable.price, parseFloat(minPrice)));
  if (maxPrice) conditions.push(lte(realEstateTable.price, parseFloat(maxPrice)));
  if (search) conditions.push(ilike(realEstateTable.title, `%${search}%`));

  const listings = await db.select().from(realEstateTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(realEstateTable.createdAt))
    .limit(parseInt(limit)).offset(parseInt(offset));
  res.json(listings);
});

router.post("/realestate", async (req, res): Promise<void> => {
  const { title, type, country, city, price, currency, rooms, area } = req.body;
  if (!title || !type || !country || !city || price == null || !currency || rooms == null || area == null) {
    res.status(400).json({ error: "Zorunlu alanlar eksik" }); return;
  }
  const ownerId = req.body.ownerId || 1;
  const [listing] = await db.insert(realEstateTable).values({ ...req.body, ownerId }).returning();
  res.status(201).json(listing);
});

router.get("/realestate/featured", async (_req, res): Promise<void> => {
  const listings = await db.select().from(realEstateTable)
    .where(eq(realEstateTable.featured, true))
    .orderBy(desc(realEstateTable.createdAt)).limit(6);
  res.json(listings);
});

router.get("/realestate/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [listing] = await db.select().from(realEstateTable).where(eq(realEstateTable.id, id));
  if (!listing) { res.status(404).json({ error: "İlan bulunamadı" }); return; }
  res.json(listing);
});

router.patch("/realestate/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [listing] = await db.update(realEstateTable).set(req.body).where(eq(realEstateTable.id, id)).returning();
  if (!listing) { res.status(404).json({ error: "İlan bulunamadı" }); return; }
  res.json(listing);
});

router.delete("/realestate/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  await db.delete(realEstateTable).where(eq(realEstateTable.id, id));
  res.sendStatus(204);
});

export default router;
