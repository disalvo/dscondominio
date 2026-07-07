import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { useAuthStore } from "../../stores/authStore";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/signin", { state: { from: location }, replace: true });
    }
  }, [navigate, location, isAuthenticated]);

  return <>{isAuthenticated ? children : null}</>;
}
