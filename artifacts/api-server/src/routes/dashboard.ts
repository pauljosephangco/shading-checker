import { Router } from "express";
import { db, studentsTable, examsTable, resultsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/stats", async (_req, res) => {
  try {
    const [studentsCount] = await db.select({ count: sql<number>`count(*)` }).from(studentsTable);
    const [examsCount] = await db.select({ count: sql<number>`count(*)` }).from(examsTable);
    const [resultsCount] = await db.select({ count: sql<number>`count(*)` }).from(resultsTable);
    const [avgResult] = await db.select({ avg: sql<number>`avg(percentage)` }).from(resultsTable);

    return res.json({
      totalStudents: Number(studentsCount?.count ?? 0),
      totalExams: Number(examsCount?.count ?? 0),
      sheetsScanned: Number(resultsCount?.count ?? 0),
      averageScore: Math.round(Number(avgResult?.avg ?? 0) * 10) / 10,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
