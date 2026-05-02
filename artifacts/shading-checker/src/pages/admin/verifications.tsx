import { useState } from "react";
import { AdminLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { useListVerifications, useVerifyUser } from "@workspace/api-client-react";
import type { Account } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Clock,
  CheckCircle2,
  XCircle,
  UserRound,
  GraduationCap,
  ShieldCheck,
  Loader2,
  Search,
} from "lucide-react";

const statusBadge = (status: string) => {
  if (status === "approved") return "bg-emerald-100 text-emerald-700";
  if (status === "rejected") return "bg-red-100 text-red-700";
  return "bg-amber-100 text-amber-700";
};

const statusLabel = (status: string) => {
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  return "Pending";
};

const roleIcon = (role: string) => {
  if (role === "admin") return ShieldCheck;
  if (role === "teacher") return UserRound;
  return GraduationCap;
};

export default function VerificationsPage() {
  useRequireAuth(["admin"]);
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const { data: users = [], isLoading } = useListVerifications();
  const verifyMutation = useVerifyUser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/admin/verifications"] });
      },
    },
  });

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || u.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const pendingCount = users.filter(u => u.status === "pending").length;

  const handleAction = (id: number, action: "approve" | "reject") => {
    verifyMutation.mutate({ id, data: { action } });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">User Verification</h1>
            <p className="text-slate-500 mt-1">
              Approve or reject sign-up requests
              {pendingCount > 0 && (
                <span className="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                  <Clock className="w-3 h-3" /> {pendingCount} pending
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(["all", "pending", "approved", "rejected"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium capitalize transition-all ${filterStatus === s ? "bg-primary text-primary-foreground shadow-sm" : "bg-white border border-slate-200 text-slate-600 hover:border-primary hover:text-primary"}`}
              >
                {s === "all" ? "All" : statusLabel(s)}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center p-16">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Name</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Email</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Role</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Applicant ID</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Course</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Status</th>
                    <th className="text-right px-6 py-4 font-semibold text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.map((u, i) => {
                    const Icon = roleIcon(u.role);
                    return (
                      <motion.tr
                        key={u.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <Icon className="w-4 h-4 text-slate-500" />
                            </div>
                            <span className="font-medium text-slate-900">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize bg-blue-50 text-blue-700">
                            <Icon className="w-3 h-3" />{u.role === "student" ? "Applicant" : u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">{u.studentId ?? "—"}</td>
                        <td className="px-6 py-4 text-slate-500">{(u as any).course ?? "—"}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusBadge(u.status ?? "pending")}`}>
                            {u.status === "approved" && <CheckCircle2 className="w-3 h-3" />}
                            {u.status === "rejected" && <XCircle className="w-3 h-3" />}
                            {(!u.status || u.status === "pending") && <Clock className="w-3 h-3" />}
                            {statusLabel(u.status ?? "pending")}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {u.status !== "approved" && (
                              <button
                                onClick={() => handleAction(u.id, "approve")}
                                disabled={verifyMutation.isPending}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Approve
                              </button>
                            )}
                            {u.status !== "rejected" && (
                              <button
                                onClick={() => handleAction(u.id, "reject")}
                                disabled={verifyMutation.isPending}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
