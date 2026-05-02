import { Router } from "express";
import { db, resultsTable, studentsTable, examsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { notifyStudentScorePosted } from "./notifications";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const studentIdFilter = req.query.studentId ? parseInt(req.query.studentId as string) : undefined;
    const examIdFilter = req.query.examId ? parseInt(req.query.examId as string) : undefined;

    let rows = await db.select().from(resultsTable);

    if (studentIdFilter) {
      rows = rows.filter(r => r.studentId === studentIdFilter);
    }
    if (examIdFilter) {
      rows = rows.filter(r => r.examId === examIdFilter);
    }

    const studentIds = [...new Set(rows.map(r => r.studentId))];
    const examIds = [...new Set(rows.map(r => r.examId))];

    const students = studentIds.length > 0
      ? await db.select().from(studentsTable)
      : [];
    const exams = examIds.length > 0
      ? await db.select().from(examsTable)
      : [];

    const studentMap = new Map(students.map(s => [s.id, s]));
    const examMap = new Map(exams.map(e => [e.id, e]));

    return res.json(rows.map(r => ({
      id: r.id,
      studentId: r.studentId,
      examId: r.examId,
      studentName: studentMap.get(r.studentId)?.name ?? "Unknown",
      examTitle: examMap.get(r.examId)?.title ?? "Unknown",
      subjectScores: r.subjectScores as Array<{ subject: string; score: number; total: number }>,
      totalScore: r.totalScore,
      totalPossible: r.totalPossible,
      percentage: r.percentage,
      scannedAt: r.scannedAt.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { studentId, examId, answers, subjectScores } = req.body;

    const totalScore = subjectScores.reduce((sum: number, s: any) => sum + s.score, 0);
    const totalPossible = subjectScores.reduce((sum: number, s: any) => sum + s.total, 0);
    const percentage = totalPossible > 0 ? (totalScore / totalPossible) * 100 : 0;

    const result = await db.insert(resultsTable).values({
      studentId: Number(studentId),
      examId: Number(examId),
      answers,
      subjectScores,
      totalScore,
      totalPossible,
      percentage,
    }).returning();

    const saved = result[0];

    const students = await db.select().from(studentsTable).where(eq(studentsTable.id, saved.studentId));
    const exams = await db.select().from(examsTable).where(eq(examsTable.id, saved.examId));

    const student = students[0];
    if (student?.userId) {
      const userRows = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.id, student.userId));
      if (userRows[0]) {
        notifyStudentScorePosted(userRows[0].id, exams[0]?.title ?? "Exam", percentage);
      }
    }

    return res.status(201).json({
      id: saved.id,
      studentId: saved.studentId,
      examId: saved.examId,
      studentName: students[0]?.name ?? "Unknown",
      examTitle: exams[0]?.title ?? "Unknown",
      subjectScores: saved.subjectScores as Array<{ subject: string; score: number; total: number }>,
      totalScore: saved.totalScore,
      totalPossible: saved.totalPossible,
      percentage: saved.percentage,
      scannedAt: saved.scannedAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const rows = await db.select().from(resultsTable).where(eq(resultsTable.id, id));
    if (!rows[0]) return res.status(404).json({ error: "Not found" });

    const r = rows[0];
    const students = await db.select().from(studentsTable).where(eq(studentsTable.id, r.studentId));
    const exams = await db.select().from(examsTable).where(eq(examsTable.id, r.examId));

    return res.json({
      id: r.id,
      studentId: r.studentId,
      examId: r.examId,
      studentName: students[0]?.name ?? "Unknown",
      examTitle: exams[0]?.title ?? "Unknown",
      subjectScores: r.subjectScores as Array<{ subject: string; score: number; total: number }>,
      totalScore: r.totalScore,
      totalPossible: r.totalPossible,
      percentage: r.percentage,
      scannedAt: r.scannedAt.toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
