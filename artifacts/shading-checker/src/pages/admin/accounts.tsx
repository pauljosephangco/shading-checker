import { useState } from "react";
import { AdminLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import {
  useListAccounts,
  useCreateAccount,
  useUpdateAccount,
  useDeleteAccount,
} from "@workspace/api-client-react";
import type { Account } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserRound,
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  Search,
  ShieldCheck,
} from "lucide-react";

type FormMode = "create" | "edit";

const roleBadge = (role: string) => {
  if (role === "admin") return { bg: "bg-purple-100 text-purple-700", icon: ShieldCheck };
  if (role === "teacher") return { bg: "bg-blue-100 text-blue-700", icon: UserRound };
  return { bg: "bg-green-100 text-green-700", icon: GraduationCap };
};

export default function AccountsPage() {
  useRequireAuth(["admin"]);
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "teacher" | "student">("all");
  const [showModal, setShowModal] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("create");
  const [editing, setEditing] = useState<Account | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null);
  const [formError, setFormError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"teacher" | "student">("teacher");
  const [studentId, setStudentId] = useState("");
  const [course, setCourse] = useState("");

  const { data: accounts = [], isLoading } = useListAccounts();
  const createMutation = useCreateAccount({ mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/accounts"] }); closeModal(); }, onError: (e: any) => setFormError(e?.message || "Failed to create account") } });
  const updateMutation = useUpdateAccount({ mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/accounts"] }); closeModal(); }, onError: (e: any) => setFormError(e?.message || "Failed to update account") } });
  const deleteMutation = useDeleteAccount({ mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/accounts"] }); setDeleteTarget(null); } } });

  const filtered = accounts.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      (a.studentId?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchesRole = filterRole === "all" || a.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const openCreate = () => {
    setFormMode("create");
    setEditing(null);
    setName(""); setEmail(""); setPassword(""); setRole("teacher");
    setStudentId(""); setCourse(""); setFormError("");
    setShowModal(true);
  };

  const openEdit = (acc: Account) => {
    setFormMode("edit");
    setEditing(acc);
    setName(acc.name); setEmail(acc.email); setPassword("");
    setRole(acc.role === "admin" ? "teacher" : acc.role as "teacher" | "student");
    setStudentId(acc.studentId ?? ""); setCourse(acc.course ?? ""); setFormError("");
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditing(null); setFormError(""); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const payload = {
      name, email, password, role,
      ...(role === "student" ? { studentId, course } : {}),
    };
    if (formMode === "create") {
      createMutation.mutate({ data: payload });
    } else if (editing) {
      const updatePayload: Record<string, any> = { name, email, role };
      if (password) updatePayload.password = password;
      if (role === "student") { updatePayload.studentId = studentId; updatePayload.course = course; }
      updateMutation.mutate({ id: editing.id, data: updatePayload });
    }
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all";

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Account Management</h1>
            <p className="text-slate-500 mt-1">Manage teacher and student accounts</p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Account
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, email, or student ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            />
          </div>
          <div className="flex gap-2">
            {(["all", "teacher", "student"] as const).map(r => (
              <button
                key={r}
                onClick={() => setFilterRole(r)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium capitalize transition-all ${filterRole === r ? "bg-primary text-primary-foreground shadow-sm" : "bg-white border border-slate-200 text-slate-600 hover:border-primary hover:text-primary"}`}
              >
                {r === "all" ? "All Roles" : r + "s"}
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
              <UserRound className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No accounts found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Name</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Email</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Role</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Student ID</th>
                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Course</th>
                    <th className="text-right px-6 py-4 font-semibold text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.map((acc, i) => {
                    const badge = roleBadge(acc.role);
                    const Icon = badge.icon;
                    return (
                      <motion.tr
                        key={acc.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full ${badge.bg} flex items-center justify-center flex-shrink-0`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="font-medium text-slate-900">{acc.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{acc.email}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize ${badge.bg}`}>
                            <Icon className="w-3 h-3" />{acc.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">{acc.studentId ?? "—"}</td>
                        <td className="px-6 py-4 text-slate-500">{acc.course ?? "—"}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {acc.role !== "admin" && (
                              <>
                                <button
                                  onClick={() => openEdit(acc)}
                                  className="p-2 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
                                  title="Edit account"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeleteTarget(acc)}
                                  className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                                  title="Delete account"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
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

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={closeModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  {formMode === "create" ? "Add New Account" : "Edit Account"}
                </h2>
                <button onClick={closeModal} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {formError && (
                <div className="mb-4 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Role selector */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["teacher", "student"] as const).map(r => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all capitalize ${role === r ? "border-primary bg-primary/5 text-primary" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                      >
                        {r === "teacher" ? <UserRound className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Full Name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} required className={inputClass} placeholder="e.g. Juan Dela Cruz" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Email Address</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className={inputClass} placeholder="e.g. juan@school.edu" />
                </div>

                {role === "student" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Student ID</label>
                      <input type="text" value={studentId} onChange={e => setStudentId(e.target.value)} required={role === "student" && formMode === "create"} className={inputClass} placeholder="2023001" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Course</label>
                      <input type="text" value={course} onChange={e => setCourse(e.target.value)} required={role === "student" && formMode === "create"} className={inputClass} placeholder="BSIT" />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">
                    Password {formMode === "edit" && <span className="text-xs font-normal text-muted-foreground">(leave blank to keep current)</span>}
                  </label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} required={formMode === "create"} minLength={formMode === "create" ? 6 : 0} className={inputClass} placeholder={formMode === "edit" ? "••••••••" : "Min. 6 characters"} />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={closeModal} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-md shadow-primary/20 hover:shadow-lg disabled:opacity-70 transition-all"
                  >
                    {(createMutation.isPending || updateMutation.isPending) ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                    ) : formMode === "create" ? "Create Account" : "Save Changes"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setDeleteTarget(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10"
            >
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h2 className="text-lg font-bold text-center mb-2">Delete Account</h2>
              <p className="text-sm text-muted-foreground text-center mb-6">
                Are you sure you want to delete <strong>{deleteTarget.name}</strong>'s account? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate({ id: deleteTarget.id })}
                  disabled={deleteMutation.isPending}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-70 transition-colors"
                >
                  {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
