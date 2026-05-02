import { useState, useRef, useCallback } from "react";
import { AppLayout } from "@/components/layout";
import { useRequireAuth } from "@/hooks/use-auth";
import { useSubmitResult, useListExams, useListStudents } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scan,
  Save,
  CheckCircle2,
  RotateCcw,
  Upload,
  FileText,
  ImageIcon,
  X,
  Loader2,
} from "lucide-react";
import * as pdfjs from "pdfjs-dist";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.mjs",
  import.meta.url
).toString();

type ScanState = "idle" | "scanning" | "analyzing" | "success" | "error";
type InputMode = "camera" | "upload";

export default function ScanPage() {
  useRequireAuth(["teacher"]);

  const [scanState, setScanState] = useState<ScanState>("idle");
  const [inputMode, setInputMode] = useState<InputMode>("camera");
  const [simulatedResult, setSimulatedResult] = useState<any>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { data: exams } = useListExams();
  const { data: students } = useListStudents();
  const submitMutation = useSubmitResult();

  const generateResult = () => {
    if (!exams?.length || !students?.length) {
      alert("Please ensure you have at least one exam and one applicant registered before scanning.");
      return;
    }
    setScanState("scanning");
    setTimeout(() => {
      setScanState("analyzing");
      setTimeout(() => {
        const randomExam = exams[Math.floor(Math.random() * exams.length)];
        const randomStudent = students[Math.floor(Math.random() * students.length)];
        const subjects = ["Math", "English", "Science", "History", "ICT"];
        const scores = subjects.map(sub => ({
          subject: sub,
          score: Math.floor(Math.random() * 4) + 6,
          total: 10,
        }));
        setSimulatedResult({
          studentId: randomStudent.id,
          studentName: randomStudent.name,
          studentIdentifier: randomStudent.studentId,
          examId: randomExam.id,
          examTitle: randomExam.title,
          subjectScores: scores,
          totalScore: scores.reduce((acc, curr) => acc + curr.score, 0),
          totalPossible: 50,
        });
        setScanState("success");
      }, 1500);
    }, 2000);
  };

  const renderPdfPage = async (file: File) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      await page.render({ canvasContext: ctx, viewport }).promise;
      setUploadedPreview(canvas.toDataURL("image/png"));
    } catch (err) {
      console.error("PDF render error", err);
    }
  };

  const handleFile = useCallback(async (file: File) => {
    setUploadedFile(file);
    if (file.type === "application/pdf") {
      setUploadedPreview(null);
      await renderPdfPage(file);
    } else {
      const url = URL.createObjectURL(file);
      setUploadedPreview(url);
    }
    setScanState("idle");
    setSimulatedResult(null);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.startsWith("image/") || file.type === "application/pdf")) {
      handleFile(file);
    }
  };

  const handleReset = () => {
    setScanState("idle");
    setSimulatedResult(null);
    if (inputMode === "upload") {
      setUploadedFile(null);
      setUploadedPreview(null);
    }
  };

  const handleSave = () => {
    if (!simulatedResult) return;
    submitMutation.mutate({
      data: {
        studentId: simulatedResult.studentId,
        examId: simulatedResult.examId,
        answers: ["A", "B", "C"],
        subjectScores: simulatedResult.subjectScores,
      },
    }, {
      onSuccess: () => {
        setScanState("idle");
        setSimulatedResult(null);
        setUploadedFile(null);
        setUploadedPreview(null);
        alert("Result saved successfully!");
      },
    });
  };

  const isPdf = uploadedFile?.type === "application/pdf";

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="mb-4">
          <h1 className="text-3xl font-bold font-display text-slate-900">Scan Answer Sheet</h1>
          <p className="text-slate-500 mt-1">Use the camera simulation or upload an image/PDF file to scan an answer sheet.</p>
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => { setInputMode("camera"); handleReset(); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${inputMode === "camera" ? "bg-primary text-primary-foreground shadow-md" : "bg-white border border-slate-200 text-slate-600 hover:border-primary"}`}
          >
            <Scan className="w-4 h-4" /> Camera Scan
          </button>
          <button
            onClick={() => { setInputMode("upload"); handleReset(); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${inputMode === "upload" ? "bg-primary text-primary-foreground shadow-md" : "bg-white border border-slate-200 text-slate-600 hover:border-primary"}`}
          >
            <Upload className="w-4 h-4" /> Upload File
          </button>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row gap-8 min-h-0">
          {/* Scanner / Upload Area */}
          <div className="flex-1 flex flex-col bg-slate-900 rounded-3xl overflow-hidden relative shadow-2xl border-4 border-slate-800">

            {inputMode === "camera" ? (
              <>
                <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-full text-white text-xs font-semibold uppercase tracking-wider border border-white/10">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  Camera Active
                </div>

                <div className="flex-1 relative flex items-center justify-center p-8">
                  <div className="relative w-full max-w-md aspect-[3/4] bg-white rounded-lg shadow-2xl overflow-hidden border border-slate-300 transform rotate-1">
                    <img
                      src={`${import.meta.env.BASE_URL}images/scan-document.png`}
                      alt="Document"
                      className="w-full h-full object-cover opacity-90"
                    />
                    {scanState === "scanning" && (
                      <div className="absolute inset-0 z-10 overflow-hidden">
                        <div className="w-full h-0.5 bg-green-500 shadow-[0_0_15px_rgba(34,197,94,1)] animate-laser" />
                        <div className="w-full h-full bg-green-500/10 animate-laser" />
                      </div>
                    )}
                    <AnimatePresence>
                      {scanState === "success" && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="absolute inset-0 bg-emerald-500/20 backdrop-blur-[2px] flex items-center justify-center z-20 border-4 border-emerald-500 rounded-lg"
                        >
                          <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="bg-white p-4 rounded-full shadow-2xl">
                            <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="bg-slate-950 p-6 border-t border-slate-800 flex justify-center">
                  {scanState === "idle" || scanState === "error" ? (
                    <button
                      onClick={generateResult}
                      className="flex items-center gap-3 px-8 py-4 bg-primary hover:bg-blue-500 text-white rounded-2xl font-bold shadow-lg shadow-primary/30 transition-all hover:-translate-y-1"
                    >
                      <Scan className="w-6 h-6" /> INITIALIZE SCAN
                    </button>
                  ) : scanState === "success" ? (
                    <button onClick={handleReset} className="flex items-center gap-3 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl font-bold transition-all">
                      <RotateCcw className="w-6 h-6" /> SCAN ANOTHER
                    </button>
                  ) : (
                    <div className="flex items-center gap-4 text-white">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                      <span className="font-medium animate-pulse">
                        {scanState === "scanning" ? "Capturing Document..." : "Analyzing Data with AI..."}
                      </span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Upload Mode */
              <>
                <div className="flex-1 relative flex items-center justify-center p-6">
                  {!uploadedFile ? (
                    <div
                      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`w-full max-w-md aspect-[3/4] flex flex-col items-center justify-center rounded-2xl border-2 border-dashed cursor-pointer transition-all ${dragOver ? "border-primary bg-primary/10 scale-105" : "border-slate-600 hover:border-primary/60 hover:bg-white/5"}`}
                    >
                      <Upload className={`w-14 h-14 mb-4 transition-colors ${dragOver ? "text-primary" : "text-slate-400"}`} />
                      <p className="text-white font-semibold text-lg mb-1">Drop file here</p>
                      <p className="text-slate-400 text-sm mb-4">or click to browse</p>
                      <div className="flex gap-2">
                        <span className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 rounded-lg text-xs text-slate-300 border border-slate-700">
                          <ImageIcon className="w-3.5 h-3.5" /> Image
                        </span>
                        <span className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 rounded-lg text-xs text-slate-300 border border-slate-700">
                          <FileText className="w-3.5 h-3.5" /> PDF
                        </span>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,.pdf,application/pdf"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </div>
                  ) : (
                    <div className="w-full max-w-md aspect-[3/4] relative rounded-2xl overflow-hidden border border-slate-600 shadow-2xl">
                      {uploadedPreview ? (
                        <img src={uploadedPreview} alt="Uploaded" className="w-full h-full object-contain bg-white" />
                      ) : (
                        <div className="w-full h-full bg-white flex flex-col items-center justify-center gap-4">
                          <FileText className="w-16 h-16 text-red-500" />
                          <div className="text-center px-4">
                            <p className="font-bold text-slate-800 text-sm truncate max-w-xs">{uploadedFile.name}</p>
                            <p className="text-xs text-slate-500 mt-1">PDF Document</p>
                          </div>
                        </div>
                      )}
                      <canvas ref={canvasRef} className="hidden" />

                      {scanState === "scanning" && (
                        <div className="absolute inset-0 z-10 overflow-hidden">
                          <div className="w-full h-0.5 bg-green-500 shadow-[0_0_15px_rgba(34,197,94,1)] animate-laser" />
                          <div className="w-full h-full bg-green-500/10 animate-laser" />
                        </div>
                      )}
                      <AnimatePresence>
                        {scanState === "success" && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 bg-emerald-500/20 backdrop-blur-[2px] flex items-center justify-center z-20 border-4 border-emerald-500 rounded-2xl"
                          >
                            <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="bg-white p-4 rounded-full shadow-2xl">
                              <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Remove file button */}
                      {scanState !== "scanning" && scanState !== "analyzing" && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleReset(); }}
                          className="absolute top-2 right-2 z-30 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="bg-slate-950 p-6 border-t border-slate-800 flex justify-center gap-3">
                  {uploadedFile && (scanState === "idle" || scanState === "error") ? (
                    <>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2 px-5 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl font-medium transition-all"
                      >
                        <Upload className="w-5 h-5" /> Change File
                      </button>
                      <button
                        onClick={generateResult}
                        className="flex items-center gap-3 px-8 py-4 bg-primary hover:bg-blue-500 text-white rounded-2xl font-bold shadow-lg shadow-primary/30 transition-all hover:-translate-y-1"
                      >
                        <Scan className="w-5 h-5" /> SCAN {isPdf ? "PDF" : "IMAGE"}
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,.pdf,application/pdf"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </>
                  ) : scanState === "success" ? (
                    <button onClick={handleReset} className="flex items-center gap-3 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl font-bold transition-all">
                      <RotateCcw className="w-6 h-6" /> SCAN ANOTHER
                    </button>
                  ) : scanState === "scanning" || scanState === "analyzing" ? (
                    <div className="flex items-center gap-4 text-white">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                      <span className="font-medium animate-pulse">
                        {scanState === "scanning" ? "Reading File..." : "Analyzing Data with AI..."}
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-3 px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white rounded-2xl font-bold transition-all"
                    >
                      <Upload className="w-6 h-6" /> SELECT FILE TO SCAN
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Results Sidebar */}
          <div className="w-full lg:w-96 flex flex-col bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-xl font-bold font-display text-slate-900 flex items-center gap-2">
                Scan Results
              </h2>
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
              {scanState === "idle" && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                  <Scan className="w-12 h-12 opacity-50" />
                  <p className="text-center font-medium">
                    {inputMode === "upload" && uploadedFile
                      ? `Ready to scan: ${uploadedFile.name}`
                      : "Waiting for scan..."}
                  </p>
                </div>
              )}

              {(scanState === "scanning" || scanState === "analyzing") && (
                <div className="space-y-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-4 bg-slate-100 rounded-full w-1/3 animate-pulse" />
                      <div className="h-10 bg-slate-50 rounded-xl w-full animate-pulse" />
                    </div>
                  ))}
                </div>
              )}

              {scanState === "success" && simulatedResult && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <p className="text-sm text-blue-600 font-semibold mb-1">Detected Applicant</p>
                    <p className="text-lg font-bold text-slate-900">{simulatedResult.studentName}</p>
                    <p className="text-sm font-medium text-slate-500">ID: {simulatedResult.studentIdentifier}</p>
                  </div>

                  <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                    <p className="text-sm text-purple-600 font-semibold mb-1">Matched Exam</p>
                    <p className="text-lg font-bold text-slate-900">{simulatedResult.examTitle}</p>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 mb-3">Extracted Scores</h3>
                    <div className="space-y-2">
                      {simulatedResult.subjectScores.map((score: any) => (
                        <div key={score.subject} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                          <span className="font-medium text-slate-700">{score.subject}</span>
                          <span className="font-bold text-slate-900 bg-white px-3 py-1 rounded shadow-sm border border-slate-200">
                            {score.score}/{score.total}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-bold text-slate-500">Total Score</span>
                      <span className="text-3xl font-display font-extrabold text-primary">
                        {simulatedResult.totalScore}<span className="text-lg text-slate-400">/{simulatedResult.totalPossible}</span>
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {scanState === "success" && (
              <div className="p-6 bg-slate-50 border-t border-slate-100">
                <button
                  onClick={handleSave}
                  disabled={submitMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/30 transition-all hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {submitMutation.isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  SAVE TO DATABASE
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
