import { AppLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { useListResults } from "@workspace/api-client-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { CalendarDays, ChevronRight } from "lucide-react";

export default function StudentResults() {
  useRequireAuth(["student"]);
  const { data: results, isLoading } = useListResults();

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-display text-slate-900">My Results</h1>
          <p className="text-slate-500 mt-1">Detailed history of all your scanned exam sheets.</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-white rounded-2xl animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {results?.map((result, i) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group"
              >
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                      <span className="font-bold text-lg">{result.totalScore}</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{result.examTitle}</h3>
                      <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                        <CalendarDays className="w-4 h-4" />
                        {format(new Date(result.scannedAt), "MMMM dd, yyyy")}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {result.subjectScores.map(sub => (
                      <span key={sub.subject} className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg">
                        {sub.subject}: {sub.score}/{sub.total}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 ml-auto">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs font-medium text-slate-500 uppercase">Grade</p>
                      <p className={`font-bold ${
                        result.percentage >= 75 ? 'text-emerald-600' : 
                        result.percentage >= 50 ? 'text-amber-600' : 
                        'text-red-600'
                      }`}>{result.percentage}%</p>
                    </div>
                    <button className="p-2 rounded-full bg-slate-50 text-slate-400 group-hover:bg-primary group-hover:text-white transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
            
            {results?.length === 0 && (
              <div className="text-center p-12 bg-white rounded-2xl border border-slate-200 border-dashed">
                <p className="text-lg font-medium text-slate-600">No exams taken yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
