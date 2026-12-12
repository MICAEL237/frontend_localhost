import { Outlet, useNavigate } from "react-router";
import type { UseType } from "../features/auth/schemas/userType";
import CurrentUser from "../features/auth/services/me.service";
import { useEffect, useState } from "react";
import { roleHomePath } from "../features/auth/services/role.home";

type ProtectedRole = "admin" | "agent_municipale";

const Protect = ({ requiredRole }: { requiredRole: ProtectedRole }) => {
  const [User, setUser] = useState<UseType>();
  const [isLoading, setIsLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    let active = true;

    const loadCurrentUser = async () => {
      try {
        const userApi = await CurrentUser();
        if (!userApi.ok) {
          nav("/Login", { replace: true });
          return;
        }
        const result = await userApi.json();
        const currentUser = result.user as UseType | undefined;
        if (!currentUser) {
          nav("/Login", { replace: true });
          return;
        }
        if (active) {
          setUser(currentUser);
        }
        if (currentUser.role !== requiredRole) {
          nav(roleHomePath(currentUser.role), { replace: true });
        }
      } catch {
        nav("/Login", { replace: true });
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadCurrentUser();
    return () => {
      active = false;
    };
  }, [nav, requiredRole]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm font-medium text-slate-500">
        Vérification de vos accès…
      </div>
    );
  }

  return User?.role === requiredRole ? <Outlet /> : null;
};

export default Protect;
