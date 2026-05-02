import { Router } from "express";
import { db, examsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const rows = await db.select().from(examsTable);
    return res.json(rows.map(r => ({
      ...r,
      answerKey: r.answerKey as string[],
      createdAt: r.createdAt.toISOString(),
    })));
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, subject, totalItems, answerKey } = req.body;
    if (!title || !subject || !totalItems || !answerKey) {
      return res.status(400).json({ error: "All fields required" });
    }

    const result = await db.insert(examsTable).values({
      title,
      subject,
      totalItems: Number(totalItems),
      answerKey,
    }).returning();

    const exam = result[0];
    return res.status(201).json({
      ...exam,
      answerKey: exam.answerKey as string[],
      createdAt: exam.createdAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const rows = await db.select().from(examsTable).where(eq(examsTable.id, id));
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    return res.json({
      ...rows[0],
      answerKey: rows[0].answerKey as string[],
      createdAt: rows[0].createdAt.toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { title, subject, totalItems, answerKey } = req.body;
    if (!title || !subject || !totalItems || !answerKey) {
      return res.status(400).json({ error: "All fields required" });
    }

    const result = await db.update(examsTable)
      .set({
        title,
        subject,
        totalItems: Number(totalItems),
        answerKey,
      })
      .where(eq(examsTable.id, id))
      .returning();

    if (!result[0]) return res.status(404).json({ error: "Not found" });

    const exam = result[0];
    return res.json({
      ...exam,
      answerKey: exam.answerKey as string[],
      createdAt: exam.createdAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(examsTable).where(eq(examsTable.id, id));
    return res.json({ success: true, message: "Exam deleted" });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
