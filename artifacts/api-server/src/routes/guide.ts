import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, guideCategoriesTable, guideArticlesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/guide", async (_req, res): Promise<void> => {
  const categories = await db.select().from(guideCategoriesTable);
  const result = await Promise.all(categories.map(async (cat) => {
    const articles = await db.select().from(guideArticlesTable).where(eq(guideArticlesTable.categoryId, cat.id));
    return { ...cat, articleCount: articles.length };
  }));
  res.json(result);
});

router.get("/guide/:categorySlug/articles", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.categorySlug) ? req.params.categorySlug[0] : req.params.categorySlug;
  const [cat] = await db.select().from(guideCategoriesTable).where(eq(guideCategoriesTable.slug, raw));
  if (!cat) { res.status(404).json({ error: "Kategori bulunamadı" }); return; }
  const articles = await db.select().from(guideArticlesTable)
    .where(eq(guideArticlesTable.categoryId, cat.id))
    .orderBy(desc(guideArticlesTable.createdAt));
  res.json(articles);
});

router.get("/guide/articles/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const [article] = await db.select().from(guideArticlesTable).where(eq(guideArticlesTable.id, id));
  if (!article) { res.status(404).json({ error: "Makale bulunamadı" }); return; }
  res.json(article);
});

export default router;
