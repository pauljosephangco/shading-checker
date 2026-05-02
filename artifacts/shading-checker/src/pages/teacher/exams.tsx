import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { useListExams, useCreateExam, useDeleteExam, useUpdateExam } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { DialogCustom } from "@/components/ui/dialog-custom";
import { format } from "date-fns";
import { FileText, Plus, Trash2, KeyRound, Pencil } from "lucide-react";

export default function ExamsPage() {
  useRequireAuth(["teacher"]);
  const queryClient = useQueryClient();
  const { data: exams, isLoading } = useListExams();
  const createMutation = useCreateExam({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/exams"] });
        closeModal();
      }
    }
  });
  const updateMutation = useUpdateExam({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/exams"] });
        closeModal();
      }
    }
  });
  const deleteMutation = useDeleteExam({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/exams"] })
    }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    subject: "Math",
    totalItems: 10,
    answerKey: Array(10).fill("A")
  });

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ title: "", subject: "Math", totalItems: 10, answerKey: Array(10).fill("A") });
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ title: "", subject: "Math", totalItems: 10, answerKey: Array(10).fill("A") });
    setIsModalOpen(true);
  };

  const openEditModal = (exam: { id: number; title: string; subject: string; totalItems: number; answerKey: string[] }) => {
    setEditingId(exam.id);
    setFormData({
      title: exam.title,
      subject: exam.subject,
      totalItems: exam.totalItems,
      answerKey: [...exam.answerKey],
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId !== null) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate({ data: formData });
    }
  };

  const handleAnswerChange = (index: number, val: string) => {
    const newAnswers = [...formData.answerKey];
    newAnswers[index] = val;
    setFormData({ ...formData, answerKey: newAnswers });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-slate-900">Answer Keys</h1>
            <p className="text-slate-500 mt-1">Manage exam master sheets and configurations.</p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-5 h-5" />
            Upload Answer Key
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm font-semibold uppercase tracking-wider">
                  <th className="p-4 pl-6">Exam Title</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Created Date</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">Loading exams...</td>
                  </tr>
                ) : exams?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center">
                      <KeyRound className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-lg font-medium text-slate-900">No answer keys found</p>
                      <p className="text-slate-500">Upload your first answer key to start scanning.</p>
                    </td>
                  </tr>
                ) : (
                  exams?.map((exam) => (
                    <tr key={exam.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <FileText className="w-5 h-5" />
                          </div>
                          <span className="font-semibold text-slate-900">{exam.title}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm font-medium">
                          {exam.subject}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 font-medium">{exam.totalItems}</td>
                      <td className="p-4 text-slate-500 text-sm">
                        {format(new Date(exam.createdAt), "MMM dd, yyyy")}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(exam)}
                            className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            title="Edit answer key"
                          >
                            <Pencil className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => {
                              if(confirm("Are you sure you want to delete this exam?")) {
                                deleteMutation.mutate({ id: exam.id });
                              }
                            }}
                            className="p-2 text-slate-400 hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                            title="Delete exam"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <DialogCustom isOpen={isModalOpen} onClose={closeModal} title={editingId !== null ? "Edit Answer Key" : "Upload Answer Key"}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Exam Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
              placeholder="Midterm Examination 2024"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Subject</label>
              <select
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
              >
                <option>Math</option>
                <option>English</option>
                <option>Science</option>
                <option>History</option>
                <option>ICT</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Total Items</label>
              <input
                type="number"
                min="1"
                max="50"
                value={formData.totalItems}
                onChange={(e) => {
                  const items = parseInt(e.target.value) || 0;
                  setFormData({
                    ...formData, 
                    totalItems: items,
                    answerKey: Array(items).fill("A")
                  });
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="text-sm font-semibold block mb-3">Answer Key Configuration</label>
            <div className="grid grid-cols-5 gap-3 max-h-60 overflow-y-auto p-4 bg-slate-50 rounded-xl border border-slate-200">
              {formData.answerKey.map((ans, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 w-4">{i + 1}.</span>
                  <select
                    value={ans}
                    onChange={(e) => handleAnswerChange(i, e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-200 text-sm font-bold text-center"
                  >
                    <option>A</option>
                    <option>B</option>
                    <option>C</option>
                    <option>D</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={closeModal}
              className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-5 py-2.5 bg-primary text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all"
            >
              {(createMutation.isPending || updateMutation.isPending)
                ? "Saving..."
                : editingId !== null ? "Update Answer Key" : "Save Answer Key"}
            </button>
          </div>
        </form>
      </DialogCustom>
    </AppLayout>
  );
}
