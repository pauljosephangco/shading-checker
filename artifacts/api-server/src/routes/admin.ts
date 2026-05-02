import { Router } from "express";
import { db, usersTable, studentsTable } from "@workspace/db";
import { eq, ne } from "drizzle-orm";

const router = Router();

async function requireAdmin(req: any, res: any): Promise<boolean> {
  const sessionUserId = req.session?.userId;
  if (!sessionUserId) { res.status(401).json({ error: "Not authenticated" }); return false; }
  const callers = await db.select().from(usersTable).where(eq(usersTable.id, sessionUserId));
  if (!callers[0] || callers[0].role !== "admin") { res.status(403).json({ error: "Admin access required" }); return false; }
  return true;
}

// ─── Accounts CRUD ───────────────────────────────────────────────

router.get("/accounts", async (req, res) => {
  try {
    if (!await requireAdmin(req, res)) return;

    const users = await db.select().from(usersTable);
    const students = await db.select().from(studentsTable);
    const studentMap = new Map(students.map(s => [s.email, s]));

    return res.json(users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      studentId: u.studentId ?? null,
      course: studentMap.get(u.email)?.course ?? null,
      createdAt: u.createdAt.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/accounts", async (req, res) => {
  try {
    if (!await requireAdmin(req, res)) return;

    const { name, email, password, role, studentId, course } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "Name, email, password, and role are required" });
    }
    if (!["teacher", "student"].includes(role)) {
      return res.status(400).json({ error: "Role must be teacher or applicant" });
    }
    if (role === "student" && (!studentId || !course)) {
      return res.status(400).json({ error: "Student ID and course are required for applicants" });
    }

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
    if (existing.length > 0) return res.status(400).json({ error: "Email already in use" });

    const result = await db.insert(usersTable).values({
      name, email, password, role,
      status: "approved",
      studentId: role === "student" ? studentId : null,
    }).returning();
    const user = result[0];

    let studentCourse: string | null = null;
    if (role === "student") {
      const existingStudent = await db.select().from(studentsTable).where(eq(studentsTable.studentId, studentId));
      if (existingStudent.length === 0) {
        await db.insert(studentsTable).values({ studentId, name, course, email, userId: user.id });
      }
      studentCourse = course;
    }

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      studentId: user.studentId ?? null,
      course: studentCourse,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err: any) {
    console.error(err);
    if (err.code === "23505") return res.status(400).json({ error: "Email or student ID already exists" });
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/accounts/:id", async (req, res) => {
  try {
    if (!await requireAdmin(req, res)) return;

    const id = parseInt(req.params.id);
    const { name, email, password, role, studentId, course } = req.body;

    const existing = await db.select().from(usersTable).where(eq(usersTable.id, id));
    if (!existing[0]) return res.status(404).json({ error: "Account not found" });

    const updateData: Record<string, any> = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (password) updateData.password = password;
    if (role) updateData.role = role;
    if (studentId !== undefined) updateData.studentId = studentId || null;

    const updated = await db.update(usersTable).set(updateData).where(eq(usersTable.id, id)).returning();
    const user = updated[0];

    let studentCourse: string | null = null;
    if (user.role === "student" && user.studentId) {
      const students = await db.select().from(studentsTable).where(eq(studentsTable.studentId, user.studentId));
      if (students[0]) {
        const stuUpdate: Record<string, any> = {};
        if (name) stuUpdate.name = name;
        if (email) stuUpdate.email = email;
        if (course) stuUpdate.course = course;
        await db.update(studentsTable).set(stuUpdate).where(eq(studentsTable.studentId, user.studentId));
        studentCourse = course || students[0].course;
      }
    }

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      studentId: user.studentId ?? null,
      course: studentCourse,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/accounts/:id", async (req, res) => {
  try {
    if (!await requireAdmin(req, res)) return;
    const sessionUserId = (req.session as any)?.userId;

    const id = parseInt(req.params.id);
    if (id === sessionUserId) return res.status(400).json({ error: "Cannot delete your own account" });

    const users = await db.select().from(usersTable).where(eq(usersTable.id, id));
    if (!users[0]) return res.status(404).json({ error: "Account not found" });

    if (users[0].role === "student" && users[0].studentId) {
      await db.delete(studentsTable).where(eq(studentsTable.studentId, users[0].studentId));
    }

    await db.delete(usersTable).where(eq(usersTable.id, id));

    return res.json({ success: true, message: "Account deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Verification (Approve / Reject pending signups) ─────────────

router.get("/verifications", async (req, res) => {
  try {
    if (!await requireAdmin(req, res)) return;

    const users = await db.select().from(usersTable);
    const students = await db.select().from(studentsTable);
    const studentMap = new Map(students.map(s => [s.email, s]));

    const pending = users
      .filter(u => u.role !== "admin")
      .map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        studentId: u.studentId ?? null,
        course: studentMap.get(u.email)?.course ?? null,
        createdAt: u.createdAt.toISOString(),
      }));

    return res.json(pending);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/verifications/:id", async (req, res) => {
  try {
    if (!await requireAdmin(req, res)) return;

    const id = parseInt(req.params.id);
    const { action } = req.body; // "approve" | "reject"

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({ error: "Action must be approve or reject" });
    }

    const users = await db.select().from(usersTable).where(eq(usersTable.id, id));
    if (!users[0]) return res.status(404).json({ error: "User not found" });
    if (users[0].role === "admin") return res.status(400).json({ error: "Cannot change admin status" });

    const newStatus = action === "approve" ? "approved" : "rejected";
    const updated = await db.update(usersTable)
      .set({ status: newStatus })
      .where(eq(usersTable.id, id))
      .returning();

    return res.json({ success: true, status: updated[0].status });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
