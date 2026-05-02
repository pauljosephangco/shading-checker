import { pgTable, serial, integer, jsonb, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const resultsTable = pgTable("results", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  examId: integer("exam_id").notNull(),
  answers: jsonb("answers").notNull().$type<string[]>(),
  subjectScores: jsonb("subject_scores").notNull().$type<Array<{ subject: string; score: number; total: number }>>(),
  totalScore: integer("total_score").notNull(),
  totalPossible: integer("total_possible").notNull(),
  percentage: real("percentage").notNull(),
  scannedAt: timestamp("scanned_at").defaultNow().notNull(),
});

export const insertResultSchema = createInsertSchema(resultsTable).omit({ id: true, scannedAt: true });
export type InsertResult = z.infer<typeof insertResultSchema>;
export type Result = typeof resultsTable.$inferSelect;
