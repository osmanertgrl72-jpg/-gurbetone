import { Router, type IRouter } from "express";
import { eq, desc, ilike } from "drizzle-orm";
import { db, usersTable, businessesTable, jobsTable, realEstateTable, vehiclesTable, marketplaceTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [users, businesses, jobs, realEstate, vehicles, marketplace] = await Promise.all([
    db.select().from(usersTable),
    db.select().from(businessesTable),
    db.select().from(jobsTable),
    db.select().from(realEstateTable),
    db.select().from(vehiclesTable),
    db.select().from(marketplaceTable),
  ]);

  const totalListings = realEstate.length + vehicles.length + marketplace.length;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const newUsersToday = users.filter(u => new Date(u.createdAt) >= today).length;

  // Users by country
  const countryMap: Record<string, number> = {};
  for (const u of users) {
    if (u.country) countryMap[u.country] = (countryMap[u.country] || 0) + 1;
  }
  const usersByCountry = Object.entries(countryMap).map(([category, count]) => ({ category, count }));

  const listingsByType = [
    { category: "Emlak", count: realEstate.length },
    { category: "Araç", count: vehicles.length },
    { category: "İkinci El", count: marketplace.length },
    { category: "İş İlanı", count: jobs.length },
    { category: "İşletme", count: businesses.length },
  ];

  res.json({
    totalUsers: users.length,
    totalBusinesses: businesses.length,
    totalJobs: jobs.length,
    totalListings,
    totalRevenue: 0,
    activeUsers: users.filter(u => !u.banned).length,
    newUsersToday,
    usersByCountry,
    listingsByType,
  });
});

router.get("/admin/users", async (req, res): Promise<void> => {
  const { role, search, limit = "50", offset = "0" } = req.query as Record<string, string>;
  let users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  if (role) users = users.filter(u => u.role === role);
  if (search) users = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
  const paginated = users.slice(parseInt(offset), parseInt(offset) + parseInt(limit));
  res.json(paginated.map(({ password: _, ...u }) => u));
});

router.patch("/admin/users/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Geçersiz ID" }); return; }
  const { role, banned, verified } = req.body;
  const updates: Record<string, unknown> = {};
  if (role !== undefined) updates.role = role;
  if (banned !== undefined) updates.banned = banned;
  if (verified !== undefined) updates.verified = verified;

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
  if (!user) { res.status(404).json({ error: "Kullanıcı bulunamadı" }); return; }
  const { password: _, ...safeUser } = user;
  res.json(safeUser);
});

router.get("/admin/recent-activity", async (_req, res): Promise<void> => {
  const [recentUsers, recentJobs, recentBusinesses] = await Promise.all([
    db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(3),
    db.select().from(jobsTable).orderBy(desc(jobsTable.createdAt)).limit(3),
    db.select().from(businessesTable).orderBy(desc(businessesTable.createdAt)).limit(3),
  ]);

  const activities = [
    ...recentUsers.map((u, i) => ({ id: i + 100, type: "user_register", description: `${u.name} platforma katıldı`, userId: u.id, userName: u.name, createdAt: u.createdAt.toISOString() })),
    ...recentJobs.map((j, i) => ({ id: i + 200, type: "job_post", description: `"${j.title}" ilanı yayınlandı`, userId: j.postedById, userName: j.companyName || "Anonim", createdAt: j.createdAt.toISOString() })),
    ...recentBusinesses.map((b, i) => ({ id: i + 300, type: "business_register", description: `"${b.name}" işletmesi eklendi`, userId: b.ownerId, userName: b.name, createdAt: b.createdAt.toISOString() })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10);

  res.json(activities);
});

export default router;
