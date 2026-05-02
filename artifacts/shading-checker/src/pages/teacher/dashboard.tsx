import { useGetDashboardStats } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { Users, FileText, Scan, TrendingUp } from "lucide-react";

export default function TeacherDashboard() {
  const { user } = useRequireAuth(["teacher"]);
  const { data: stats, isLoading } = useGetDashboardStats();

  const statCards = [
    { title: "Total Students", value: stats?.totalStudents || 0, icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Active Exams", value: stats?.totalExams || 0, icon: FileText, color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Sheets Scanned", value: stats?.sheetsScanned || 0, icon: Scan, color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "Average Score", value: `${stats?.averageScore || 0}%`, icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-50" },
  ];

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-slate-900">Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, {user?.name}. Here's an overview of your classes.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-pulse h-32" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((stat, i) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-2xl shadow-sm shadow-slate-200/50 border border-slate-100 hover:shadow-md transition-shadow group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-1">{stat.title}</p>
                    <h3 className="text-3xl font-bold font-display text-slate-900">{stat.value}</h3>
                  </div>
                  <div className={`p-4 rounded-xl ${stat.bg} group-hover:scale-110 transition-transform`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white p-6 rounded-2xl shadow-sm shadow-slate-200/50 border border-slate-100"
          >
            <h3 className="text-lg font-bold font-display mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <a href="/teacher/scan" className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl hover:bg-primary hover:text-white transition-colors group border border-slate-100">
                <Scan className="w-8 h-8 mb-3 text-primary group-hover:text-white" />
                <span className="font-semibold">Scan Sheet</span>
              </a>
              <a href="/teacher/answer-keys" className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl hover:bg-primary hover:text-white transition-colors group border border-slate-100">
                <FileText className="w-8 h-8 mb-3 text-primary group-hover:text-white" />
                <span className="font-semibold">New Exam</span>
              </a>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white p-6 rounded-2xl shadow-sm shadow-slate-200/50 border border-slate-100"
          >
            <h3 className="text-lg font-bold font-display mb-4">System Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-medium">Vision Engine Connected</span>
                </div>
                <span className="text-sm font-bold">Online</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-blue-50 text-blue-700 rounded-xl border border-blue-100">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  <span className="font-medium">Database Synced</span>
                </div>
                <span className="text-sm font-bold">1 min ago</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}
