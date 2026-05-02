import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";

// Pages
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";

// Admin Routes
import AdminDashboard from "@/pages/admin/dashboard";
import AccountsPage from "@/pages/admin/accounts";
import VerificationsPage from "@/pages/admin/verifications";

// Teacher Routes
import TeacherDashboard from "@/pages/teacher/dashboard";
import ScanPage from "@/pages/teacher/scan";
import ExamsPage from "@/pages/teacher/exams";
import StudentsPage from "@/pages/teacher/students";
import ResultsPage from "@/pages/teacher/results";
import TosPage from "@/pages/teacher/tos";

// Student Routes
import StudentDashboard from "@/pages/student/dashboard";
import StudentResults from "@/pages/student/results";
import StudentPerformance from "@/pages/student/performance";
import StudentChat from "@/pages/student/chat";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      
      {/* Admin-only Routes */}
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/accounts" component={AccountsPage} />
      <Route path="/admin/verifications" component={VerificationsPage} />

      {/* Teacher Routes */}
      <Route path="/teacher/dashboard" component={TeacherDashboard} />
      <Route path="/teacher/scan" component={ScanPage} />
      <Route path="/teacher/answer-keys" component={ExamsPage} />
      <Route path="/teacher/tos" component={TosPage} />
      <Route path="/teacher/students" component={StudentsPage} />
      <Route path="/teacher/results" component={ResultsPage} />

      {/* Student/Applicant Routes */}
      <Route path="/student/dashboard" component={StudentDashboard} />
      <Route path="/student/results" component={StudentResults} />
      <Route path="/student/performance" component={StudentPerformance} />
      <Route path="/student/chat" component={StudentChat} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
