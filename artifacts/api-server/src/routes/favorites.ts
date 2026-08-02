import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, favoritesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/favorites", async (req, res): Promise<void> => {
  const userId = parseInt((req.query.userId as string) || "1", 10);
  const favorites = await db.select().from(favoritesTable)
    .where(eq(favoritesTable.userId, userId))
    .orderBy(desc(favoritesTable.createdAt));
  res.json(favorites);
});

router.post("/favorites", async (req, res): Promise<void> => {
  const { itemType, itemId } = req.body;
  const userId = req.body.userId || 1;
  if (!itemType || !itemId) { res.status(400).json({ error: "itemType ve itemId zorunludur" }); return; }

  const existing = await db.select().from(favoritesTable)
    .where(and(eq(favoritesTable.userId, userId), eq(favoritesTable.itemType, itemType), eq(favoritesTable.itemId, itemId)));
  if (existing.length > 0) { res.status(201).json(existing[0]); return; }

  const [fav] = await db.insert(favoritesTable).values({ userId, itemType, itemId }).returning();
  res.status(201).json(fav);
});

router.delete("/favorites/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  await db.delete(favoritesTable).where(eq(favoritesTable.id, id));
  res.sendStatus(204);
});

export default router;
