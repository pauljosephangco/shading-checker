import { AppLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { useListResults } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Award, FileSpreadsheet } from "lucide-react";

export default function ResultsPage() {
  useRequireAuth(["teacher"]);
  const { data: results, isLoading } = useListResults();

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-slate-900">Exam Results</h1>
            <p className="text-slate-500 mt-1">Review all scanned sheet results and scores.</p>
          </div>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-all shadow-sm">
            <FileSpreadsheet className="w-5 h-5" />
            Export CSV
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm font-semibold uppercase tracking-wider">
                  <th className="p-4 pl-6">Student</th>
                  <th className="p-4">Exam</th>
                  <th className="p-4 text-center">Score</th>
                  <th className="p-4 text-center">Percentage</th>
                  <th className="p-4">Date Scanned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">Loading results...</td>
                  </tr>
                ) : results?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center">
                      <Award className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-lg font-medium text-slate-900">No results yet</p>
                      <p className="text-slate-500">Scan some answer sheets to see data here.</p>
                    </td>
                  </tr>
                ) : (
                  results?.map((result) => (
                    <tr key={result.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 pl-6 font-semibold text-slate-900">
                        {result.studentName}
                      </td>
                      <td className="p-4 text-slate-600">
                        {result.examTitle}
                      </td>
                      <td className="p-4 text-center">
                        <span className="font-bold text-slate-900">{result.totalScore}</span>
                        <span className="text-slate-400 text-sm">/{result.totalPossible}</span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                          result.percentage >= 75 ? 'bg-emerald-100 text-emerald-700' : 
                          result.percentage >= 50 ? 'bg-amber-100 text-amber-700' : 
                          'bg-red-100 text-red-700'
                        }`}>
                          {result.percentage}%
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 text-sm">
                        {format(new Date(result.scannedAt), "MMM dd, yyyy HH:mm")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
