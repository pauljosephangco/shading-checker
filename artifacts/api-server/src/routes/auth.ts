import { Router } from "express";
import { db, usersTable, studentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { notifyAdminsNewSignup } from "./notifications";

const router = Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const users = await db.select().from(usersTable).where(eq(usersTable.email, email));
    const user = users[0];

    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (user.role !== "admin" && user.status === "pending") {
      return res.status(403).json({ error: "Your account is pending admin approval. Please wait for verification." });
    }

    if (user.status === "rejected") {
      return res.status(403).json({ error: "Your account has been rejected. Please contact the administrator." });
    }

    (req.session as any).userId = user.id;

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        studentId: user.studentId ?? null,
      },
      token: `session-${user.id}`,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/signup", async (req, res) => {
  try {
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
    if (existing.length > 0) {
      return res.status(400).json({ error: "An account with this email already exists" });
    }

    const userResult = await db.insert(usersTable).values({
      email,
      name,
      password,
      role,
      status: "pending",
      studentId: role === "student" ? studentId : null,
    }).returning();

    const user = userResult[0];

    if (role === "student") {
      const existingStudent = await db.select().from(studentsTable).where(eq(studentsTable.studentId, studentId));
      if (existingStudent.length === 0) {
        await db.insert(studentsTable).values({
          studentId,
          name,
          course,
          email,
          userId: user.id,
        });
      }
    }

    notifyAdminsNewSignup(name, role);

    return res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        studentId: user.studentId ?? null,
      },
      token: `session-${user.id}`,
      pending: true,
    });
  } catch (err: any) {
    console.error(err);
    if (err.code === "23505") {
      return res.status(400).json({ error: "An account with this email or student ID already exists" });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", (req, res) => {
  req.session?.destroy?.(() => {});
  return res.json({ success: true, message: "Logged out" });
});

router.get("/me", async (req, res) => {
  try {
    const userId = (req.session as any)?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const users = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    const user = users[0];

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    return res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      studentId: user.studentId ?? null,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
