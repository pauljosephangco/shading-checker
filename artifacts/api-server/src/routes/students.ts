import { Router } from "express";
import { db, studentsTable, usersTable } from "@workspace/db";
import { eq, like, or } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const search = req.query.search as string | undefined;
    let rows;
    if (search) {
      rows = await db.select().from(studentsTable).where(
        or(
          like(studentsTable.name, `%${search}%`),
          like(studentsTable.studentId, `%${search}%`),
          like(studentsTable.course, `%${search}%`)
        )
      );
    } else {
      rows = await db.select().from(studentsTable);
    }
    return res.json(rows.map(r => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { studentId, name, course, email, password } = req.body;
    if (!studentId || !name || !course || !email || !password) {
      return res.status(400).json({ error: "All fields required" });
    }

    const userResult = await db.insert(usersTable).values({
      email,
      name,
      password,
      role: "student",
      studentId,
    }).returning();

    const user = userResult[0];

    const studentResult = await db.insert(studentsTable).values({
      studentId,
      name,
      course,
      email,
      userId: user.id,
    }).returning();

    const student = studentResult[0];

    return res.status(201).json({
      ...student,
      createdAt: student.createdAt.toISOString(),
    });
  } catch (err: any) {
    console.error(err);
    if (err.code === "23505") {
      return res.status(400).json({ error: "Student ID or email already exists" });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const rows = await db.select().from(studentsTable).where(eq(studentsTable.id, id));
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    return res.json({ ...rows[0], createdAt: rows[0].createdAt.toISOString() });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(studentsTable).where(eq(studentsTable.id, id));
    return res.json({ success: true, message: "Student deleted" });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
