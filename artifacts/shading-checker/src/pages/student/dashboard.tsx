import { AppLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { useListResults } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Award, BookOpen, Target } from "lucide-react";

export default function StudentDashboard() {
  const { user } = useRequireAuth(["student"]);
  // Assuming the API filters by the logged-in student internally if they are a student role,
  // or we pass their id. Based on schema, backend handles auth context.
  const { data: results, isLoading } = useListResults();

  const latestResult = results?.[0];
  const averagePercentage = results?.length 
    ? Math.round(results.reduce((acc, curr) => acc + curr.percentage, 0) / results.length) 
    : 0;

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="bg-gradient-to-br from-primary to-blue-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="relative z-10">
            <h1 className="text-4xl font-bold font-display mb-2">Welcome, {user?.name}!</h1>
            <p className="text-blue-100 text-lg max-w-xl">
              Track your academic progress, view detailed exam breakdowns, and chat with your AI assistant to improve your scores.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-5"
          >
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
              <Award className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Overall Average</p>
              <h3 className="text-2xl font-bold text-slate-900">{averagePercentage}%</h3>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-5"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
              <BookOpen className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Exams Taken</p>
              <h3 className="text-2xl font-bold text-slate-900">{results?.length || 0}</h3>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-5 cursor-pointer hover:border-primary/30 transition-colors"
            onClick={() => window.location.href = '/student/chat'}
          >
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-500 flex items-center justify-center">
              <Target className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Need Help?</p>
              <h3 className="text-lg font-bold text-primary">Ask AI Tutor</h3>
            </div>
          </motion.div>
        </div>

        {latestResult && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-xl font-bold font-display text-slate-900">Latest Exam: {latestResult.examTitle}</h2>
              <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                latestResult.percentage >= 75 ? 'bg-emerald-100 text-emerald-700' : 
                latestResult.percentage >= 50 ? 'bg-amber-100 text-amber-700' : 
                'bg-red-100 text-red-700'
              }`}>
                Score: {latestResult.totalScore}/{latestResult.totalPossible} ({latestResult.percentage}%)
              </span>
            </div>
            <div className="p-6 grid grid-cols-2 sm:grid-cols-5 gap-4">
              {latestResult.subjectScores.map(sub => (
                <div key={sub.subject} className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                  <p className="text-sm font-medium text-slate-500 mb-1">{sub.subject}</p>
                  <p className="text-xl font-bold text-slate-900">{sub.score}/{sub.total}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
