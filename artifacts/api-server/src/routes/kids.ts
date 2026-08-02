import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, kidsResourcesTable } from "@workspace/db";
import type { SQL } from "drizzle-orm";

const router: IRouter = Router();

router.get("/kids", async (req, res): Promise<void> => {
  const { category, ageGroup, language } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (category) conditions.push(eq(kidsResourcesTable.category, category));
  if (ageGroup) conditions.push(eq(kidsResourcesTable.ageGroup, ageGroup));
  if (language) conditions.push(eq(kidsResourcesTable.language, language));

  const resources = await db.select().from(kidsResourcesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(kidsResourcesTable.createdAt));
  res.json(resources);
});

router.post("/kids", async (req, res): Promise<void> => {
  const { title, category, ageGroup, language } = req.body;
  if (!title || !category || !ageGroup || !language) {
    res.status(400).json({ error: "Zorunlu alanlar eksik" }); return;
  }
  const [resource] = await db.insert(kidsResourcesTable).values(req.body).returning();
  res.status(201).json(resource);
});

router.get("/kids/featured", async (_req, res): Promise<void> => {
  const resources = await db.select().from(kidsResourcesTable)
    .where(eq(kidsResourcesTable.featured, true))
    .orderBy(desc(kidsResourcesTable.createdAt)).limit(6);
  res.json(resources);
});

router.get("/kids/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [resource] = await db.select().from(kidsResourcesTable).where(eq(kidsResourcesTable.id, id));
  if (!resource) { res.status(404).json({ error: "Kaynak bulunamadı" }); return; }
  res.json(resource);
});

export default router;
