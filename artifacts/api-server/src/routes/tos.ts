import { Router } from "express";
import { db, usersTable, tosTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function requireTeacherOrAdmin(req: any, res: any): Promise<boolean> {
  const sessionUserId = req.session?.userId;
  if (!sessionUserId) { res.status(401).json({ error: "Not authenticated" }); return false; }
  const callers = await db.select().from(usersTable).where(eq(usersTable.id, sessionUserId));
  if (!callers[0] || !["teacher", "admin"].includes(callers[0].role)) {
    res.status(403).json({ error: "Teacher or admin access required" });
    return false;
  }
  return true;
}

router.get("/", async (req, res) => {
  try {
    if (!await requireTeacherOrAdmin(req, res)) return;
    const all = await db.select().from(tosTable).orderBy(tosTable.createdAt);
    return res.json(all.map(t => ({
      ...t,
      createdAt: t.createdAt.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!await requireTeacherOrAdmin(req, res)) return;
    const id = parseInt(req.params.id);
    const rows = await db.select().from(tosTable).where(eq(tosTable.id, id));
    if (!rows[0]) return res.status(404).json({ error: "TOS not found" });
    return res.json({ ...rows[0], createdAt: rows[0].createdAt.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    if (!await requireTeacherOrAdmin(req, res)) return;
    const { title, subject, examId, topics, totalItems } = req.body;
    if (!title || !subject || !topics) {
      return res.status(400).json({ error: "title, subject, and topics are required" });
    }
    const result = await db.insert(tosTable).values({
      title,
      subject,
      examId: examId ?? null,
      topics,
      totalItems: totalItems ?? 0,
    }).returning();
    const t = result[0];
    return res.status(201).json({ ...t, createdAt: t.createdAt.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!await requireTeacherOrAdmin(req, res)) return;
    const id = parseInt(req.params.id);
    const { title, subject, examId, topics, totalItems } = req.body;

    const existing = await db.select().from(tosTable).where(eq(tosTable.id, id));
    if (!existing[0]) return res.status(404).json({ error: "TOS not found" });

    const updated = await db.update(tosTable).set({
      ...(title && { title }),
      ...(subject && { subject }),
      ...(examId !== undefined && { examId: examId ?? null }),
      ...(topics && { topics }),
      ...(totalItems !== undefined && { totalItems }),
    }).where(eq(tosTable.id, id)).returning();

    const t = updated[0];
    return res.json({ ...t, createdAt: t.createdAt.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!await requireTeacherOrAdmin(req, res)) return;
    const id = parseInt(req.params.id);
    const existing = await db.select().from(tosTable).where(eq(tosTable.id, id));
    if (!existing[0]) return res.status(404).json({ error: "TOS not found" });
    await db.delete(tosTable).where(eq(tosTable.id, id));
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
