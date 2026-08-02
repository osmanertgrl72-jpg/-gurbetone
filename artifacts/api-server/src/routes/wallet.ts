import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, walletsTable, transactionsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/wallet", async (req, res): Promise<void> => {
  const userId = parseInt((req.query.userId as string) || "1", 10);
  let [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, userId));
  if (!wallet) {
    [wallet] = await db.insert(walletsTable).values({ userId, balance: 0, currency: "EUR" }).returning();
  }
  res.json(wallet);
});

router.get("/wallet/transactions", async (req, res): Promise<void> => {
  const userId = parseInt((req.query.userId as string) || "1", 10);
  let [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, userId));
  if (!wallet) { res.json([]); return; }
  const transactions = await db.select().from(transactionsTable)
    .where(eq(transactionsTable.walletId, wallet.id))
    .orderBy(desc(transactionsTable.createdAt)).limit(50);
  res.json(transactions);
});

router.post("/wallet/transactions", async (req, res): Promise<void> => {
  const { amount, currency, type, description } = req.body;
  const userId = req.body.userId || 1;
  if (!amount || !currency || !type || !description) {
    res.status(400).json({ error: "Zorunlu alanlar eksik" }); return;
  }

  let [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, userId));
  if (!wallet) {
    [wallet] = await db.insert(walletsTable).values({ userId, balance: 0, currency: "EUR" }).returning();
  }

  const newBalance = wallet.balance + (type === "payment" ? -amount : amount);
  await db.update(walletsTable).set({ balance: newBalance }).where(eq(walletsTable.id, wallet.id));

  const [tx] = await db.insert(transactionsTable).values({
    walletId: wallet.id, type, amount, currency, description, status: "completed"
  }).returning();
  res.status(201).json(tx);
});

export default router;
