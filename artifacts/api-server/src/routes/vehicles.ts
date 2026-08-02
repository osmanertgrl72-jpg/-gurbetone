import { Router, type IRouter } from "express";
import { eq, ilike, and, desc, gte, lte } from "drizzle-orm";
import { db, vehiclesTable } from "@workspace/db";
import type { SQL } from "drizzle-orm";

const router: IRouter = Router();

router.get("/vehicles", async (req, res): Promise<void> => {
  const { make, type, city, country, minPrice, maxPrice, search, limit = "20", offset = "0" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (make) conditions.push(ilike(vehiclesTable.make, `%${make}%`));
  if (type) conditions.push(eq(vehiclesTable.type, type));
  if (city) conditions.push(ilike(vehiclesTable.city, `%${city}%`));
  if (country) conditions.push(eq(vehiclesTable.country, country));
  if (minPrice) conditions.push(gte(vehiclesTable.price, parseFloat(minPrice)));
  if (maxPrice) conditions.push(lte(vehiclesTable.price, parseFloat(maxPrice)));
  if (search) conditions.push(ilike(vehiclesTable.title, `%${search}%`));

  const vehicles = await db.select().from(vehiclesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(vehiclesTable.createdAt))
    .limit(parseInt(limit)).offset(parseInt(offset));
  res.json(vehicles);
});

router.post("/vehicles", async (req, res): Promise<void> => {
  const { title, make, model, year, type, country, city, price, currency } = req.body;
  if (!title || !make || !model || !year || !type || !country || !city || price == null || !currency) {
    res.status(400).json({ error: "Zorunlu alanlar eksik" }); return;
  }
  const ownerId = req.body.ownerId || 1;
  const [vehicle] = await db.insert(vehiclesTable).values({ ...req.body, ownerId }).returning();
  res.status(201).json(vehicle);
});

router.get("/vehicles/featured", async (_req, res): Promise<void> => {
  const vehicles = await db.select().from(vehiclesTable)
    .where(eq(vehiclesTable.featured, true))
    .orderBy(desc(vehiclesTable.createdAt)).limit(6);
  res.json(vehicles);
});

router.get("/vehicles/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [vehicle] = await db.select().from(vehiclesTable).where(eq(vehiclesTable.id, id));
  if (!vehicle) { res.status(404).json({ error: "Araç bulunamadı" }); return; }
  res.json(vehicle);
});

router.patch("/vehicles/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [vehicle] = await db.update(vehiclesTable).set(req.body).where(eq(vehiclesTable.id, id)).returning();
  if (!vehicle) { res.status(404).json({ error: "Araç bulunamadı" }); return; }
  res.json(vehicle);
});

router.delete("/vehicles/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  await db.delete(vehiclesTable).where(eq(vehiclesTable.id, id));
  res.sendStatus(204);
});

export default router;
