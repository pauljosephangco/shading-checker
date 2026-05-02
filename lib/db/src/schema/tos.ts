import { pgTable, serial, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export interface TosTopic {
  name: string;
  remembering: number;
  understanding: number;
  applying: number;
  analyzing: number;
  evaluating: number;
  creating: number;
  total: number;
  percentage: number;
}

export const tosTable = pgTable("tos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  examId: integer("exam_id"),
  topics: jsonb("topics").notNull().$type<TosTopic[]>(),
  totalItems: integer("total_items").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTosSchema = createInsertSchema(tosTable).omit({ id: true, createdAt: true });
export type InsertTos = z.infer<typeof insertTosSchema>;
export type Tos = typeof tosTable.$inferSelect;
