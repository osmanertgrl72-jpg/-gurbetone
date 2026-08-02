import { Router, type IRouter } from "express";
import { eq, or, desc } from "drizzle-orm";
import { db, conversationsTable, messagesTable, usersTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/conversations", async (req, res): Promise<void> => {
  // In production, get userId from auth token; for now use query param
  const userId = parseInt((req.query.userId as string) || "1", 10);
  const conversations = await db.select().from(conversationsTable)
    .where(or(eq(conversationsTable.participant1Id, userId), eq(conversationsTable.participant2Id, userId)))
    .orderBy(desc(conversationsTable.updatedAt));

  const result = await Promise.all(conversations.map(async (conv) => {
    const otherUserId = conv.participant1Id === userId ? conv.participant2Id : conv.participant1Id;
    const [other] = await db.select().from(usersTable).where(eq(usersTable.id, otherUserId));
    const unread = await db.select().from(messagesTable)
      .where(eq(messagesTable.conversationId, conv.id));
    const unreadCount = unread.filter(m => !m.read && m.senderId !== userId).length;
    return {
      ...conv,
      participants: [{ id: other?.id, name: other?.name, avatar: other?.avatar }],
      unreadCount,
    };
  }));
  res.json(result);
});

router.post("/conversations", async (req, res): Promise<void> => {
  const { recipientId, initialMessage } = req.body;
  const userId = req.body.userId || 1;
  if (!recipientId) { res.status(400).json({ error: "recipientId zorunludur" }); return; }

  // Check existing
  const existing = await db.select().from(conversationsTable)
    .where(or(
      eq(conversationsTable.participant1Id, userId),
      eq(conversationsTable.participant2Id, userId)
    ));
  const found = existing.find(c =>
    (c.participant1Id === userId && c.participant2Id === recipientId) ||
    (c.participant1Id === recipientId && c.participant2Id === userId)
  );
  if (found) { res.status(201).json(found); return; }

  const [conv] = await db.insert(conversationsTable).values({
    participant1Id: userId,
    participant2Id: recipientId,
    lastMessage: initialMessage || null,
  }).returning();

  if (initialMessage) {
    await db.insert(messagesTable).values({
      conversationId: conv.id,
      senderId: userId,
      content: initialMessage,
    });
  }
  res.status(201).json({ ...conv, participants: [], unreadCount: 0 });
});

router.get("/conversations/:id/messages", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const messages = await db.select().from(messagesTable)
    .where(eq(messagesTable.conversationId, id))
    .orderBy(messagesTable.createdAt);
  res.json(messages);
});

router.post("/conversations/:id/messages", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const conversationId = parseInt(raw, 10);
  if (isNaN(conversationId)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const { content } = req.body;
  const senderId = req.body.senderId || 1;
  if (!content) { res.status(400).json({ error: "content zorunludur" }); return; }

  const [msg] = await db.insert(messagesTable).values({ conversationId, senderId, content }).returning();
  await db.update(conversationsTable).set({ lastMessage: content }).where(eq(conversationsTable.id, conversationId));
  res.status(201).json(msg);
});

export default router;
