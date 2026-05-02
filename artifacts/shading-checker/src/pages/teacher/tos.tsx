import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { useListTos, useCreateTos, useUpdateTos, useDeleteTos, useListExams } from "@workspace/api-client-react";
import type { TosEntry, TosTopic } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  Table2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const COGNITIVE_LEVELS = [
  { key: "remembering", label: "Remembering", color: "bg-blue-50 text-blue-700" },
  { key: "understanding", label: "Understanding", color: "bg-purple-50 text-purple-700" },
  { key: "applying", label: "Applying", color: "bg-green-50 text-green-700" },
  { key: "analyzing", label: "Analyzing", color: "bg-amber-50 text-amber-700" },
  { key: "evaluating", label: "Evaluating", color: "bg-orange-50 text-orange-700" },
  { key: "creating", label: "Creating", color: "bg-red-50 text-red-700" },
] as const;

type CognitiveKey = typeof COGNITIVE_LEVELS[number]["key"];

const emptyTopic = (): TosTopic => ({
  name: "",
  remembering: 0,
  understanding: 0,
  applying: 0,
  analyzing: 0,
  evaluating: 0,
  creating: 0,
  total: 0,
  percentage: 0,
});

function computeTotals(topics: TosTopic[]): TosTopic[] {
  const grand = topics.reduce((acc, t) => {
    return acc + t.remembering + t.understanding + t.applying + t.analyzing + t.evaluating + t.creating;
  }, 0);
  return topics.map((t) => {
    const total = t.remembering + t.understanding + t.applying + t.analyzing + t.evaluating + t.creating;
    return { ...t, total, percentage: grand > 0 ? Math.round((total / grand) * 100) : 0 };
  });
}

export default function TosPage() {
  useRequireAuth(["teacher"]);
  const queryClient = useQueryClient();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TosEntry | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [examId, setExamId] = useState<number | null>(null);
  const [topics, setTopics] = useState<TosTopic[]>([emptyTopic()]);

  const { data: tosList = [], isLoading } = useListTos();
  const { data: exams = [] } = useListExams();

  const createMutation = useCreateTos({
    mutation: {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/tos"] }); closeModal(); },
      onError: (e: any) => setFormError(e?.message || "Failed to create TOS"),
    },
  });
  const updateMutation = useUpdateTos({
    mutation: {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/tos"] }); closeModal(); },
      onError: (e: any) => setFormError(e?.message || "Failed to update TOS"),
    },
  });
  const deleteMutation = useDeleteTos({
    mutation: {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/tos"] }); setDeleteTarget(null); },
    },
  });

  const openCreate = () => {
    setEditingId(null);
    setTitle(""); setSubject(""); setExamId(null);
    setTopics([emptyTopic()]); setFormError("");
    setShowModal(true);
  };

  const openEdit = (t: TosEntry) => {
    setEditingId(t.id);
    setTitle(t.title); setSubject(t.subject); setExamId(t.examId ?? null);
    setTopics(t.topics as TosTopic[]); setFormError("");
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditingId(null); setFormError(""); };

  const updateTopic = (index: number, field: keyof TosTopic, value: string | number) => {
    const updated = topics.map((t, i) => i === index ? { ...t, [field]: value } : t);
    setTopics(computeTotals(updated));
  };

  const addTopic = () => setTopics(computeTotals([...topics, emptyTopic()]));
  const removeTopic = (index: number) => {
    if (topics.length <= 1) return;
    setTopics(computeTotals(topics.filter((_, i) => i !== index)));
  };

  const grandTotal = topics.reduce((a, t) => a + t.total, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!title || !subject) { setFormError("Title and subject are required"); return; }
    if (topics.some(t => !t.name)) { setFormError("All topics must have a name"); return; }
    const computed = computeTotals(topics);
    const payload = { title, subject, examId, topics: computed, totalItems: grandTotal };
    if (editingId !== null) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  const inputClass = "w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all";
  const numClass = "w-20 px-2 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-center focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all";

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Table of Specification</h1>
            <p className="text-slate-500 mt-1">Create and manage TOS blueprints for entrance exams</p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-4 h-4" /> Create TOS
          </button>
        </div>

        {/* TOS List */}
        {isLoading ? (
          <div className="flex items-center justify-center p-16">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : tosList.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <Table2 className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="font-semibold text-slate-600 mb-1">No TOS created yet</p>
            <p className="text-sm text-slate-400">Create a Table of Specification to blueprint your exams</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tosList.map((tos, i) => (
              <motion.div
                key={tos.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
              >
                <div className="flex items-center justify-between px-6 py-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 text-lg truncate">{tos.title}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-slate-500 flex-wrap">
                      <span className="font-medium">{tos.subject}</span>
                      <span>{tos.totalItems} total items</span>
                      <span>{(tos.topics as TosTopic[]).length} topics</span>
                      {tos.examId && <span className="text-primary">Linked to exam #{tos.examId}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                    <button
                      onClick={() => setExpandedId(expandedId === tos.id ? null : tos.id)}
                      className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                      title="View details"
                    >
                      {expandedId === tos.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <button onClick={() => openEdit(tos)} className="p-2 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteTarget(tos)} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {expandedId === tos.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-100 overflow-hidden"
                    >
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="text-left px-4 py-3 font-semibold text-slate-600 min-w-[140px]">Topic</th>
                              {COGNITIVE_LEVELS.map(l => (
                                <th key={l.key} className="px-3 py-3 font-semibold text-slate-600 text-center whitespace-nowrap">
                                  <span className={`px-2 py-0.5 rounded-full ${l.color}`}>{l.label}</span>
                                </th>
                              ))}
                              <th className="px-3 py-3 font-semibold text-slate-700 text-center">Total</th>
                              <th className="px-3 py-3 font-semibold text-slate-700 text-center">%</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {(tos.topics as TosTopic[]).map((topic, ti) => (
                              <tr key={ti} className="hover:bg-slate-50/50">
                                <td className="px-4 py-3 font-medium text-slate-800">{topic.name}</td>
                                {COGNITIVE_LEVELS.map(l => (
                                  <td key={l.key} className="px-3 py-3 text-center text-slate-600">{topic[l.key]}</td>
                                ))}
                                <td className="px-3 py-3 text-center font-bold text-slate-900">{topic.total}</td>
                                <td className="px-3 py-3 text-center font-semibold text-primary">{topic.percentage}%</td>
                              </tr>
                            ))}
                            <tr className="bg-slate-50 font-bold">
                              <td className="px-4 py-3 text-slate-700">TOTAL</td>
                              {COGNITIVE_LEVELS.map(l => (
                                <td key={l.key} className="px-3 py-3 text-center text-slate-700">
                                  {(tos.topics as TosTopic[]).reduce((a, t) => a + t[l.key], 0)}
                                </td>
                              ))}
                              <td className="px-3 py-3 text-center text-slate-900">{tos.totalItems}</td>
                              <td className="px-3 py-3 text-center text-primary">100%</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={closeModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto z-10"
            >
              <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId !== null ? "Edit TOS" : "Create Table of Specification"}
                </h2>
                <button onClick={closeModal} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {formError && (
                  <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1 space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">TOS Title</label>
                    <input value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g. Midterm TOS" className={inputClass} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Subject</label>
                    <input value={subject} onChange={e => setSubject(e.target.value)} required placeholder="e.g. Mathematics" className={inputClass} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Link to Exam (optional)</label>
                    <select value={examId ?? ""} onChange={e => setExamId(e.target.value ? Number(e.target.value) : null)} className={inputClass}>
                      <option value="">— None —</option>
                      {exams.map(ex => <option key={ex.id} value={ex.id}>{ex.title}</option>)}
                    </select>
                  </div>
                </div>

                {/* Topics Table */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-slate-800">Topics & Cognitive Levels</h3>
                    <div className="text-sm text-slate-500">
                      Total items: <span className="font-bold text-primary">{grandTotal}</span>
                    </div>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="text-left px-4 py-3 font-semibold text-slate-600 min-w-[140px]">Topic</th>
                          {COGNITIVE_LEVELS.map(l => (
                            <th key={l.key} className="px-2 py-3 font-semibold text-slate-600 text-center min-w-[90px]">
                              <span className={`text-xs px-2 py-0.5 rounded-full ${l.color}`}>{l.label}</span>
                            </th>
                          ))}
                          <th className="px-3 py-3 font-semibold text-slate-700 text-center">Total</th>
                          <th className="px-3 py-3 font-semibold text-slate-700 text-center">%</th>
                          <th className="px-2 py-3"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {topics.map((topic, index) => (
                          <tr key={index}>
                            <td className="px-2 py-2">
                              <input
                                value={topic.name}
                                onChange={e => updateTopic(index, "name", e.target.value)}
                                placeholder="Topic name"
                                className={inputClass}
                              />
                            </td>
                            {COGNITIVE_LEVELS.map(l => (
                              <td key={l.key} className="px-2 py-2 text-center">
                                <input
                                  type="number"
                                  min={0}
                                  value={topic[l.key]}
                                  onChange={e => updateTopic(index, l.key, parseInt(e.target.value) || 0)}
                                  className={numClass}
                                />
                              </td>
                            ))}
                            <td className="px-3 py-2 text-center font-bold text-slate-900">{topic.total}</td>
                            <td className="px-3 py-2 text-center font-semibold text-primary text-sm">{topic.percentage}%</td>
                            <td className="px-2 py-2">
                              <button
                                type="button"
                                onClick={() => removeTopic(index)}
                                disabled={topics.length <= 1}
                                className="p-1.5 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-500 transition-colors disabled:opacity-30"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-slate-50 font-bold text-sm">
                          <td className="px-4 py-3 text-slate-700">TOTAL</td>
                          {COGNITIVE_LEVELS.map(l => (
                            <td key={l.key} className="px-3 py-3 text-center text-slate-700">
                              {topics.reduce((a, t) => a + t[l.key], 0)}
                            </td>
                          ))}
                          <td className="px-3 py-3 text-center text-slate-900">{grandTotal}</td>
                          <td className="px-3 py-3 text-center text-primary">100%</td>
                          <td />
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <button
                    type="button"
                    onClick={addTopic}
                    className="mt-3 flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed border-slate-300 text-slate-500 hover:border-primary hover:text-primary text-sm font-medium transition-all w-full justify-center"
                  >
                    <Plus className="w-4 h-4" /> Add Topic
                  </button>
                </div>

                <div className="flex gap-3 pt-2 border-t border-slate-100">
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
                    ) : editingId !== null ? "Save Changes" : "Create TOS"}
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
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setDeleteTarget(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10"
            >
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h2 className="text-lg font-bold text-center mb-2">Delete TOS</h2>
              <p className="text-sm text-muted-foreground text-center mb-6">
                Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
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
    </AppLayout>
  );
}
