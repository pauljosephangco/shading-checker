import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin, useSignup } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ScanLine, Loader2, ArrowRight, UserRound, GraduationCap, ChevronLeft, Clock } from "lucide-react";

type Mode = "login" | "signup" | "pending";
type SignupRole = "teacher" | "student";

export default function Login() {
  const [mode, setMode] = useState<Mode>("login");
  const [signupRole, setSignupRole] = useState<SignupRole | null>(null);
  const [error, setError] = useState("");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [pendingName, setPendingName] = useState("");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupFirstName, setSignupFirstName] = useState("");
  const [signupMiddleName, setSignupMiddleName] = useState("");
  const [signupLastName, setSignupLastName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupStudentId, setSignupStudentId] = useState("");
  const [signupCourse, setSignupCourse] = useState("");

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
        if (data.user.role === "student") {
          setLocation("/student/dashboard");
        } else if (data.user.role === "admin") {
          setLocation("/admin/dashboard");
        } else {
          setLocation("/teacher/dashboard");
        }
      },
      onError: (err: any) => {
        setError(err?.message || "Invalid credentials. Please try again.");
      },
    },
  });

  const signupMutation = useSignup({
    mutation: {
      onSuccess: (data) => {
        queryClient.clear();
        if ((data as any).pending) {
          setPendingName(data.user.name);
          setMode("pending");
        } else {
          queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
          if (data.user.role === "student") {
            setLocation("/student/dashboard");
          } else {
            setLocation("/teacher/dashboard");
          }
        }
      },
      onError: (err: any) => {
        setError(err?.message || "Sign up failed. Please try again.");
      },
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    loginMutation.mutate({ data: { email: loginEmail, password: loginPassword } });
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const fullName = [signupFirstName.trim(), signupMiddleName.trim(), signupLastName.trim()]
      .filter(Boolean)
      .join(" ");
    signupMutation.mutate({
      data: {
        name: fullName,
        email: signupEmail,
        password: signupPassword,
        role: signupRole!,
        ...(signupRole === "student"
          ? { studentId: signupStudentId, course: signupCourse }
          : {}),
      },
    });
  };

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setSignupRole(null);
    setError("");
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-sm";

  return (
    <div className="min-h-screen w-full flex">
      {/* Left side – Form */}
      <div className="w-full lg:w-[480px] flex flex-col justify-center px-8 sm:px-16 bg-background relative z-10 overflow-y-auto py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm mx-auto"
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="bg-primary p-3 rounded-2xl shadow-lg shadow-primary/30">
              <ScanLine className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-2xl text-foreground leading-none">AutoCheck</h1>
              <p className="text-sm font-medium text-primary">Academic System</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* ── LOGIN ── */}
            {mode === "login" && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-7">
                  <h2 className="text-3xl font-bold text-foreground mb-1">Welcome back</h2>
                  <p className="text-muted-foreground text-sm">Sign in to access your dashboard.</p>
                </div>

                {error && (
                  <div className="mb-5 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
                    {error}
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-foreground">Email</label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      className={inputClass}
                      placeholder="you@school.edu"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-foreground">Password</label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                      className={inputClass}
                      placeholder="••••••••"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loginMutation.isPending}
                    className="w-full group flex items-center justify-center gap-2 px-6 py-3.5 mt-2 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {loginMutation.isPending ? (
                      <><Loader2 className="w-5 h-5 animate-spin" />Signing in...</>
                    ) : (
                      <>Sign In <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </button>
                </form>

                <p className="mt-7 text-center text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <button
                    onClick={() => switchMode("signup")}
                    className="font-semibold text-primary hover:underline"
                  >
                    Create account
                  </button>
                </p>
              </motion.div>
            )}

            {/* ── ROLE PICKER ── */}
            {mode === "signup" && !signupRole && (
              <motion.div
                key="role-picker"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <button
                  onClick={() => switchMode("login")}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-7"
                >
                  <ChevronLeft className="w-4 h-4" /> Back to sign in
                </button>

                <div className="mb-7">
                  <h2 className="text-3xl font-bold text-foreground mb-1">Create account</h2>
                  <p className="text-muted-foreground text-sm">Who are you registering as?</p>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => { setSignupRole("teacher"); setError(""); }}
                    className="w-full flex items-center gap-4 p-5 rounded-2xl border-2 border-slate-200 hover:border-primary hover:bg-primary/5 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center group-hover:bg-primary/20 transition-colors flex-shrink-0">
                      <UserRound className="w-6 h-6 text-blue-600 group-hover:text-primary" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-foreground">Teacher</p>
                      <p className="text-xs text-muted-foreground">Manage exams, scan sheets, and view results</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground ml-auto group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </button>

                  <button
                    onClick={() => { setSignupRole("student"); setError(""); }}
                    className="w-full flex items-center gap-4 p-5 rounded-2xl border-2 border-slate-200 hover:border-primary hover:bg-primary/5 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center group-hover:bg-primary/20 transition-colors flex-shrink-0">
                      <GraduationCap className="w-6 h-6 text-green-600 group-hover:text-primary" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-foreground">Applicant</p>
                      <p className="text-xs text-muted-foreground">Register for entrance exam and view your scores</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground ml-auto group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </button>
                </div>

                <p className="mt-7 text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <button
                    onClick={() => switchMode("login")}
                    className="font-semibold text-primary hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              </motion.div>
            )}

            {/* ── SIGNUP FORM ── */}
            {mode === "signup" && signupRole && (
              <motion.div
                key={`signup-${signupRole}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <button
                  onClick={() => { setSignupRole(null); setError(""); }}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-7"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>

                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-1">
                    {signupRole === "teacher" ? (
                      <UserRound className="w-5 h-5 text-primary" />
                    ) : (
                      <GraduationCap className="w-5 h-5 text-primary" />
                    )}
                    <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                      {signupRole === "teacher" ? "Teacher" : "Applicant"} Registration
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">Create your account</h2>
                  <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                    Your account will require admin approval before you can log in.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSignup} className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-foreground">First Name</label>
                      <input
                        type="text"
                        value={signupFirstName}
                        onChange={(e) => setSignupFirstName(e.target.value)}
                        required
                        className={inputClass}
                        placeholder="Juan"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-foreground">
                        Middle Name <span className="text-muted-foreground font-normal">(opt.)</span>
                      </label>
                      <input
                        type="text"
                        value={signupMiddleName}
                        onChange={(e) => setSignupMiddleName(e.target.value)}
                        className={inputClass}
                        placeholder="Santos"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-foreground">Last Name</label>
                    <input
                      type="text"
                      value={signupLastName}
                      onChange={(e) => setSignupLastName(e.target.value)}
                      required
                      className={inputClass}
                      placeholder="Dela Cruz"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-foreground">Email Address</label>
                    <input
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      required
                      className={inputClass}
                      placeholder="you@school.edu"
                    />
                  </div>

                  {signupRole === "student" && (
                    <>
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-foreground">Applicant ID</label>
                        <input
                          type="text"
                          value={signupStudentId}
                          onChange={(e) => setSignupStudentId(e.target.value)}
                          required
                          className={inputClass}
                          placeholder="e.g. 2023001"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-foreground">Course Applied For</label>
                        <input
                          type="text"
                          value={signupCourse}
                          onChange={(e) => setSignupCourse(e.target.value)}
                          required
                          className={inputClass}
                          placeholder="e.g. BSIT, BSCS, BSED"
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-foreground">Password</label>
                    <input
                      type="password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      required
                      minLength={6}
                      className={inputClass}
                      placeholder="Min. 6 characters"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={signupMutation.isPending}
                    className="w-full group flex items-center justify-center gap-2 px-6 py-3.5 mt-1 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {signupMutation.isPending ? (
                      <><Loader2 className="w-5 h-5 animate-spin" />Creating account...</>
                    ) : (
                      <>Submit Registration <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <button
                    onClick={() => switchMode("login")}
                    className="font-semibold text-primary hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              </motion.div>
            )}

            {/* ── PENDING APPROVAL ── */}
            {mode === "pending" && (
              <motion.div
                key="pending"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="text-center"
              >
                <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-6">
                  <Clock className="w-10 h-10 text-amber-500" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Registration Submitted!</h2>
                <p className="text-muted-foreground text-sm mb-2">
                  Hi <strong>{pendingName}</strong>, your account has been created successfully.
                </p>
                <p className="text-muted-foreground text-sm mb-8">
                  Your account is <span className="font-semibold text-amber-600">pending admin approval</span>. You will be able to log in once an administrator verifies your account.
                </p>
                <button
                  onClick={() => { setMode("login"); setSignupRole(null); setError(""); }}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all"
                >
                  Back to Sign In
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Right side – Hero */}
      <div className="hidden lg:block relative flex-1 bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/80 to-transparent mix-blend-multiply z-10" />
        <img
          src={`${import.meta.env.BASE_URL}images/login-bg.png`}
          alt="Abstract geometric background"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-12 text-center text-white">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="bg-white/10 backdrop-blur-sm border border-white/20 p-8 rounded-3xl max-w-lg"
          >
            <h3 className="text-3xl font-bold mb-4">Automate your entrance exam workflow</h3>
            <p className="text-slate-300 text-lg leading-relaxed">
              Instantly scan, grade, and analyze multiple-choice answer sheets with our AI-powered system. Save hours of manual checking.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
