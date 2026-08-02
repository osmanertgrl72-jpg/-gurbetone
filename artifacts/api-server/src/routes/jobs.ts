import { Router, type IRouter } from "express";
import { eq, ilike, and, desc } from "drizzle-orm";
import { db, jobsTable } from "@workspace/db";
import type { SQL } from "drizzle-orm";

const router: IRouter = Router();

router.get("/jobs", async (req, res): Promise<void> => {
  const { category, city, country, type, search, limit = "20", offset = "0" } = req.query as Record<string, string>;
  const conditions: SQL[] = [eq(jobsTable.active, true)];
  if (category) conditions.push(eq(jobsTable.category, category));
  if (city) conditions.push(ilike(jobsTable.city, `%${city}%`));
  if (country) conditions.push(eq(jobsTable.country, country));
  if (type) conditions.push(eq(jobsTable.type, type));
  if (search) conditions.push(ilike(jobsTable.title, `%${search}%`));

  const jobs = await db.select().from(jobsTable)
    .where(and(...conditions))
    .orderBy(desc(jobsTable.createdAt))
    .limit(parseInt(limit)).offset(parseInt(offset));
  res.json(jobs);
});

router.post("/jobs", async (req, res): Promise<void> => {
  const { title, category, country, city, type } = req.body;
  if (!title || !category || !country || !city || !type) {
    res.status(400).json({ error: "title, category, country, city, type zorunludur" }); return;
  }
  const postedById = req.body.postedById || 1;
  const [job] = await db.insert(jobsTable).values({ ...req.body, postedById }).returning();
  res.status(201).json(job);
});

router.get("/jobs/featured", async (_req, res): Promise<void> => {
  const jobs = await db.select().from(jobsTable)
    .where(and(eq(jobsTable.featured, true), eq(jobsTable.active, true)))
    .orderBy(desc(jobsTable.createdAt)).limit(6);
  res.json(jobs);
});

router.get("/jobs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, id));
  if (!job) { res.status(404).json({ error: "İlan bulunamadı" }); return; }
  res.json(job);
});

router.patch("/jobs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [job] = await db.update(jobsTable).set(req.body).where(eq(jobsTable.id, id)).returning();
  if (!job) { res.status(404).json({ error: "İlan bulunamadı" }); return; }
  res.json(job);
});

router.delete("/jobs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  await db.delete(jobsTable).where(eq(jobsTable.id, id));
  res.sendStatus(204);
});

export default router;
