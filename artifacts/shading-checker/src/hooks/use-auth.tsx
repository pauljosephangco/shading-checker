import { createContext, useContext, ReactNode, useEffect } from "react";
import { useGetMe, User } from "@workspace/api-client-react";
import { useLocation } from "wouter";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { data: user, isLoading, error } = useGetMe({
    query: {
      retry: false,
      staleTime: 5 * 60 * 1000,
    }
  });

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        isLoading,
        isAuthenticated: !!user && !error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

// Guard hooks
export const useRequireAuth = (allowedRoles?: User["role"][]) => {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        setLocation("/");
      } else if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        if (user.role === "admin") setLocation("/admin/dashboard");
        else if (user.role === "student") setLocation("/student/dashboard");
        else setLocation("/teacher/dashboard");
      }
    }
  }, [isLoading, isAuthenticated, user, allowedRoles, setLocation]);

  return { user, isLoading };
};
