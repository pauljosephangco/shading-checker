import { Router } from "express";
import { db, resultsTable, studentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { message, studentId } = req.body;

    if (!message || !studentId) {
      return res.status(400).json({ error: "message and studentId are required" });
    }

    const students = await db.select().from(studentsTable).where(eq(studentsTable.id, Number(studentId)));
    const student = students[0];

    const results = await db.select().from(resultsTable).where(eq(resultsTable.studentId, Number(studentId)));

    const studentContext = student
      ? `Student: ${student.name} (ID: ${student.studentId}, Course: ${student.course})`
      : "Student not found";

    const resultsContext = results.length > 0
      ? results.map(r => {
          const scores = (r.subjectScores as Array<{ subject: string; score: number; total: number }>)
            .map(s => `${s.subject}: ${s.score}/${s.total}`)
            .join(", ");
          return `Exam ID ${r.examId}: ${scores} | Total: ${r.totalScore}/${r.totalPossible} (${Math.round(r.percentage)}%)`;
        }).join("\n")
      : "No exam results yet.";

    const systemPrompt = `You are an AI Academic Assistant for the Automated Shading Sheet Checker System. 
You help students understand their exam results and academic performance.

${studentContext}

Student's Exam Results:
${resultsContext}

Be friendly, concise, and helpful. Answer questions about scores, performance, and provide encouragement.
If asked about a specific subject score, refer to the results above. 
If there are no results, tell the student they haven't taken any exams yet.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      max_completion_tokens: 500,
    });

    const reply = completion.choices[0]?.message?.content || "I'm sorry, I couldn't process your request.";

    return res.json({ reply });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
