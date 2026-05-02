import { AdminLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { useListAccounts, useListVerifications } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  Users,
  Clock,
  ShieldCheck,
  ClipboardList,
  CheckCircle2,
  XCircle,
  UserRound,
  GraduationCap,
} from "lucide-react";

export default function AdminDashboard() {
  const { user } = useRequireAuth(["admin"]);
  const { data: accounts = [] } = useListAccounts();
  const { data: verifications = [] } = useListVerifications();

  const totalAccounts = accounts.length;
  const totalTeachers = accounts.filter((a) => a.role === "teacher").length;
  const totalStudents = accounts.filter((a) => a.role === "student").length;

  const pending = verifications.filter((v) => v.status === "pending").length;
  const approved = verifications.filter((v) => v.status === "approved").length;
  const rejected = verifications.filter((v) => v.status === "rejected").length;

  const statCards = [
    { label: "Total Accounts", value: totalAccounts, icon: Users, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
    { label: "Teachers", value: totalTeachers, icon: UserRound, color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-100" },
    { label: "Applicants", value: totalStudents, icon: GraduationCap, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
    { label: "Pending Approvals", value: pending, icon: Clock, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
  ];

  const quickLinks = [
    {
      href: "/admin/verifications",
      icon: ClipboardList,
      title: "Verifications",
      description: `${pending} pending approval${pending !== 1 ? "s" : ""}`,
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-100 hover:border-amber-300",
    },
    {
      href: "/admin/accounts",
      icon: ShieldCheck,
      title: "Account Management",
      description: `Manage all ${totalAccounts} user accounts`,
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-100 hover:border-blue-300",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-slate-900"
          >
            Admin Dashboard
          </motion.h1>
          <p className="text-slate-500 mt-1">
            Welcome back, {user?.name}. Here's an overview of the system.
          </p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className={`rounded-2xl border p-5 ${card.bg} ${card.border}`}
            >
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <p className="text-2xl font-bold text-slate-900">{card.value}</p>
              <p className="text-sm text-slate-500 mt-0.5">{card.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {quickLinks.map((link, i) => (
              <motion.div
                key={link.href}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                <Link href={link.href}>
                  <div className={`flex items-center gap-4 p-5 rounded-2xl border bg-white cursor-pointer transition-all duration-200 ${link.border}`}>
                    <div className={`w-12 h-12 rounded-xl ${link.bg} flex items-center justify-center shrink-0`}>
                      <link.icon className={`w-6 h-6 ${link.color}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{link.title}</p>
                      <p className="text-sm text-slate-500">{link.description}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Verification Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl border border-slate-200 p-6"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Verification Summary</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center gap-3 flex-1 bg-amber-50 border border-amber-100 rounded-xl p-4">
              <Clock className="w-6 h-6 text-amber-500" />
              <div>
                <p className="text-xl font-bold text-slate-900">{pending}</p>
                <p className="text-sm text-slate-500">Pending</p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-1 bg-emerald-50 border border-emerald-100 rounded-xl p-4">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              <div>
                <p className="text-xl font-bold text-slate-900">{approved}</p>
                <p className="text-sm text-slate-500">Approved</p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-1 bg-red-50 border border-red-100 rounded-xl p-4">
              <XCircle className="w-6 h-6 text-red-400" />
              <div>
                <p className="text-xl font-bold text-slate-900">{rejected}</p>
                <p className="text-sm text-slate-500">Rejected</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
