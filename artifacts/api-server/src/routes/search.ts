import { Router, type IRouter } from "express";
import { ilike, eq, and } from "drizzle-orm";
import { db, businessesTable, jobsTable, realEstateTable, vehiclesTable, marketplaceTable, usersTable, kidsResourcesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/search", async (req, res): Promise<void> => {
  const { q, type } = req.query as Record<string, string>;
  if (!q) { res.status(400).json({ error: "q zorunludur" }); return; }

  const [businesses, jobs, realEstate, vehicles, marketplace] = await Promise.all([
    (!type || type === "business") ? db.select().from(businessesTable).where(ilike(businessesTable.name, `%${q}%`)).limit(5) : [],
    (!type || type === "job") ? db.select().from(jobsTable).where(and(ilike(jobsTable.title, `%${q}%`), eq(jobsTable.active, true))).limit(5) : [],
    (!type || type === "realestate") ? db.select().from(realEstateTable).where(ilike(realEstateTable.title, `%${q}%`)).limit(5) : [],
    (!type || type === "vehicle") ? db.select().from(vehiclesTable).where(ilike(vehiclesTable.title, `%${q}%`)).limit(5) : [],
    (!type || type === "marketplace") ? db.select().from(marketplaceTable).where(ilike(marketplaceTable.title, `%${q}%`)).limit(5) : [],
  ]);

  res.json({ businesses, jobs, realEstate, vehicles, marketplace });
});

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [featuredBusinesses, latestJobs, featuredRealEstate, featuredVehicles, featuredItems, kidsResources, allUsers, allBusinesses, allJobs] = await Promise.all([
    db.select().from(businessesTable).where(eq(businessesTable.featured, true)).limit(4),
    db.select().from(jobsTable).where(eq(jobsTable.active, true)).limit(6),
    db.select().from(realEstateTable).where(eq(realEstateTable.featured, true)).limit(4),
    db.select().from(vehiclesTable).where(eq(vehiclesTable.featured, true)).limit(4),
    db.select().from(marketplaceTable).where(eq(marketplaceTable.featured, true)).limit(4),
    db.select().from(kidsResourcesTable).where(eq(kidsResourcesTable.featured, true)).limit(4),
    db.select().from(usersTable),
    db.select().from(businessesTable),
    db.select().from(jobsTable),
  ]);

  res.json({
    featuredBusinesses,
    latestJobs,
    featuredRealEstate,
    featuredVehicles,
    featuredItems,
    kidsResources,
    stats: {
      totalUsers: allUsers.length,
      totalBusinesses: allBusinesses.length,
      totalJobs: allJobs.length,
    },
  });
});

export default router;
