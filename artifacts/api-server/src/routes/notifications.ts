import { Router } from "express";
import { db, notificationsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  const userId = (req.session as any)?.userId;
  if (!userId) return res.status(401).json({ error: "Not authenticated" });
  next();
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const rows = await db
      .select()
      .from(notificationsTable)
      .where(eq(notificationsTable.userId, userId))
      .orderBy(notificationsTable.createdAt);

    return res.json(
      rows.reverse().map((n) => ({
        id: n.id,
        type: n.type,
        message: n.message,
        read: n.read,
        createdAt: n.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/unread-count", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const rows = await db
      .select()
      .from(notificationsTable)
      .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.read, false)));

    return res.json({ count: rows.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id/read", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const id = parseInt(req.params.id);
    await db
      .update(notificationsTable)
      .set({ read: true })
      .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userId, userId)));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/read-all", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    await db
      .update(notificationsTable)
      .set({ read: true })
      .where(eq(notificationsTable.userId, userId));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export async function notifyAdminsNewSignup(userName: string, userRole: string) {
  try {
    const admins = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.role, "admin"));

    if (admins.length === 0) return;

    await db.insert(notificationsTable).values(
      admins.map((admin) => ({
        userId: admin.id,
        type: "pending_approval",
        message: `New ${userRole === "student" ? "applicant" : userRole} "${userName}" has registered and is awaiting approval.`,
      }))
    );
  } catch (err) {
    console.error("Failed to create admin notification:", err);
  }
}

export async function notifyStudentScorePosted(studentUserId: number, examTitle: string, percentage: number) {
  try {
    await db.insert(notificationsTable).values({
      userId: studentUserId,
      type: "score_posted",
      message: `Your result for "${examTitle}" has been posted. You scored ${Math.round(percentage)}%.`,
    });
  } catch (err) {
    console.error("Failed to create student notification:", err);
  }
}

export default router;
