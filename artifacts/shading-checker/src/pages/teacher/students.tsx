import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { useListStudents, useCreateStudent, useDeleteStudent } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { DialogCustom } from "@/components/ui/dialog-custom";
import { Search, UserPlus, Trash2, Mail, GraduationCap } from "lucide-react";

export default function StudentsPage() {
  useRequireAuth(["teacher"]);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const { data: students, isLoading } = useListStudents({ search });
  
  const createMutation = useCreateStudent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/students"] });
        setIsModalOpen(false);
        setFormData({ studentId: "", name: "", course: "BSIT", email: "", password: "password123" });
      }
    }
  });

  const deleteMutation = useDeleteStudent({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/students"] })
    }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    studentId: "",
    name: "",
    course: "BSIT",
    email: "",
    password: "password123" // Default password for students
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: formData });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-slate-900">Applicants Directory</h1>
            <p className="text-slate-500 mt-1">Manage registered applicants and their access.</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <UserPlus className="w-5 h-5" />
            Add Applicant
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text"
                placeholder="Search by name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all bg-white"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm font-semibold uppercase tracking-wider">
                  <th className="p-4 pl-6">Applicant</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Course</th>
                  <th className="p-4">ID Number</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">Loading applicants...</td>
                  </tr>
                ) : students?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center">
                      <GraduationCap className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-lg font-medium text-slate-900">No applicants found</p>
                      <p className="text-slate-500">Add an applicant to get started.</p>
                    </td>
                  </tr>
                ) : (
                  students?.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                            {student.name.charAt(0)}
                          </div>
                          <span className="font-semibold text-slate-900">{student.name}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-slate-500 text-sm">
                          <Mail className="w-4 h-4" />
                          {student.email}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
                          {student.course}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 font-mono font-medium">{student.studentId}</td>
                      <td className="p-4 pr-6 text-right">
                        <button
                          onClick={() => {
                            if(confirm("Are you sure you want to remove this student?")) {
                              deleteMutation.mutate({ id: student.id });
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <DialogCustom isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Applicant">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Full Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              placeholder="Juan Dela Cruz"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Applicant ID</label>
              <input
                type="text"
                required
                value={formData.studentId}
                onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 font-mono"
                placeholder="2024-0001"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Course</label>
              <select
                value={formData.course}
                onChange={(e) => setFormData({...formData, course: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              >
                <option>BSIT</option>
                <option>BSCS</option>
                <option>BSEd</option>
                <option>BSN</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Email Address</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10"
              placeholder="student@university.edu"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-5 py-2.5 bg-primary text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all"
            >
              {createMutation.isPending ? "Adding..." : "Add Applicant"}
            </button>
          </div>
        </form>
      </DialogCustom>
    </AppLayout>
  );
}
