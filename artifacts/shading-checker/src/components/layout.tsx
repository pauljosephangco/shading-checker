import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  LayoutDashboard, 
  ScanLine, 
  KeySquare, 
  Users, 
  FileSpreadsheet, 
  LogOut, 
  Bot,
  LineChart,
  UserCircle,
  ShieldCheck,
  ClipboardList,
  Table2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NotificationBell } from "./notification-bell";

interface LayoutProps {
  children: ReactNode;
}

function SidebarShell({
  navItems,
  user,
  subtitle,
  onLogout,
  children,
}: {
  navItems: { icon: any; label: string; href: string }[];
  user: { name: string; role: string };
  subtitle: string;
  onLogout: () => void;
  children: ReactNode;
}) {
  const [location] = useLocation();
  const displayRole = user.role === "student" ? "Applicant" : user.role;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="w-72 bg-sidebar text-sidebar-foreground flex flex-col hidden md:flex border-r border-sidebar-border shadow-xl z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-xl">
            <ScanLine className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight tracking-tight">AutoCheck</h1>
            <p className="text-xs text-sidebar-foreground/60">{subtitle}</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                  isActive
                    ? "bg-primary text-primary-foreground font-medium shadow-md shadow-primary/20"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary-foreground" : "text-sidebar-foreground/50 group-hover:text-sidebar-accent-foreground")} />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border/50">
          <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl bg-sidebar-accent/50">
            <UserCircle className="w-10 h-10 text-sidebar-foreground/80" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-sidebar-foreground/60 capitalize">{displayRole}</p>
            </div>
            <NotificationBell />
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-destructive-foreground bg-destructive/10 hover:bg-destructive hover:text-destructive-foreground rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50/50">
        <header className="md:hidden glass border-b px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <ScanLine className="w-6 h-6 text-primary" />
            <h1 className="font-display font-bold">AutoCheck</h1>
          </div>
          <button onClick={onLogout} className="p-2 rounded-lg bg-slate-100 text-slate-600">
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto h-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

function useLayoutBase() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const logoutMutation = useLogout({
    mutation: {
      onSuccess: () => {
        queryClient.clear();
        setLocation("/");
      },
    },
  });

  return { user, isLoading, logout: () => logoutMutation.mutate({}) };
}

export function AdminLayout({ children }: LayoutProps) {
  const { user, isLoading, logout } = useLayoutBase();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  if (!user) return null;

  const adminNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
    { icon: ClipboardList, label: "Verifications", href: "/admin/verifications" },
    { icon: ShieldCheck, label: "Accounts", href: "/admin/accounts" },
  ];

  return (
    <SidebarShell navItems={adminNavItems} user={user} subtitle="Admin Panel" onLogout={logout}>
      {children}
    </SidebarShell>
  );
}

export function AppLayout({ children }: LayoutProps) {
  const { user, isLoading, logout } = useLayoutBase();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  if (!user) return null;

  const isTeacher = user.role === "teacher";

  const navItems = isTeacher
    ? [
        { icon: LayoutDashboard, label: "Dashboard", href: "/teacher/dashboard" },
        { icon: ScanLine, label: "Scan Sheet", href: "/teacher/scan" },
        { icon: KeySquare, label: "Answer Keys", href: "/teacher/answer-keys" },
        { icon: Table2, label: "TOS", href: "/teacher/tos" },
        { icon: Users, label: "Applicants", href: "/teacher/students" },
        { icon: FileSpreadsheet, label: "Results", href: "/teacher/results" },
      ]
    : [
        { icon: LayoutDashboard, label: "Dashboard", href: "/student/dashboard" },
        { icon: FileSpreadsheet, label: "My Results", href: "/student/results" },
        { icon: LineChart, label: "Performance", href: "/student/performance" },
        { icon: Bot, label: "AI Assistant", href: "/student/chat" },
      ];

  const subtitle = isTeacher ? "Teacher Portal" : "Shading Sheet Checker";

  return (
    <SidebarShell navItems={navItems} user={user} subtitle={subtitle} onLogout={logout}>
      {children}
    </SidebarShell>
  );
}
