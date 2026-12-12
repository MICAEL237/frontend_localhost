import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { userType } from "../schemas/user.schema";
import UserApi from "../services/admin.users";
// import Input from "../../../components/Input";
// import Button from "../../../components/Button";
import UpdateRole from "../services/update.role";
import PaginationControls from "../../../components/PaginationControls";
import {
  DEFAULT_PAGE_SIZE,
  INITIAL_PAGINATION,
  readPaginationMetadata,
  type PaginationMetadata,
} from "../../../services/pagination";

type OperationFeedback = {
  id: number;
  type: "success" | "error";
  message: string;
};

const UserApiComponent = () => {
  const [user, setuser] = useState<userType[] | undefined>();
  const [roles, setRoles] = useState<Record<string, string>>({});
  const [pendingEmail, setPendingEmail] = useState<string>();
  const [feedback, setFeedback] = useState<OperationFeedback | null>(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] =
    useState<PaginationMetadata>(INITIAL_PAGINATION);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const role = ["citoyen", "agent_municipale", "admin"];

  //

  useEffect(() => {
    const CallApi = async () => {
      setIsLoading(true);
      setLoadError("");
      try {
        const response = await UserApi(page, DEFAULT_PAGE_SIZE);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Impossible de charger les utilisateurs.");
        }
        const pageMetadata = readPaginationMetadata(data.pagination?.user);
        if (!pageMetadata || !Array.isArray(data.user)) {
          throw new Error("La liste paginée des utilisateurs est invalide.");
        }
        setuser(data.user);
        setPagination(pageMetadata);
      } catch (error) {
        setLoadError(
          error instanceof Error
            ? error.message
            : "Impossible de charger les utilisateurs.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    void CallApi();
  }, [page]);

  if (isLoading && !user) {
    return (
      <div className="flex min-h-[calc(100vh-10rem)] w-full items-center justify-center bg-[#f0f0f0]">
        <span className="loading loading-ball accent-accent"></span>
        <span className="loading loading-ball accent-accent"></span>
        <span className="loading loading-ball accent-accent"></span>
      </div>
    );
  }

  if (loadError && !user) {
    return (
      <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {loadError}
      </p>
    );
  }

  if (!user) return null;

  const showFeedback = (type: OperationFeedback["type"], message: string) => {
    setFeedback((previous) => ({
      id: (previous?.id ?? 0) + 1,
      type,
      message,
    }));
  };

  const updateUserRole = async (email: string, currentRole: string) => {
    const selectedRole = roles[email] ?? currentRole;
    setPendingEmail(email);

    try {
      const response = await UpdateRole({ email, role: selectedRole });
      if (!response.ok) {
        const result = await response.json().catch(() => undefined);
        throw new Error(
          result?.message || "La modification du rôle a échoué.",
        );
      }

      setuser((current) =>
        current?.map((item) =>
          item.email === email ? { ...item, role: selectedRole } : item,
        ),
      );
      showFeedback("success", `Le rôle de ${email} a été mis à jour.`);
    } catch (error) {
      showFeedback(
        "error",
        error instanceof Error
          ? error.message
          : "Impossible de modifier le rôle. Veuillez réessayer.",
      );
    } finally {
      setPendingEmail(undefined);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-10rem)] w-full flex-col items-center justify-center py-6">
      {feedback && (
        <div
          key={feedback.id}
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live={feedback.type === "error" ? "assertive" : "polite"}
          className={`mb-4 flex w-full max-w-6xl items-center gap-3 rounded-xl border p-4 text-sm font-semibold animate-[feedbackIn_0.35s_ease-out] ${
            feedback.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 aria-hidden="true" className="shrink-0 animate-bounce" />
          ) : (
            <XCircle aria-hidden="true" className="shrink-0 animate-pulse" />
          )}
          {feedback.message}
        </div>
      )}
      {loadError && (
        <p role="alert" className="mb-4 w-full max-w-6xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {loadError}
        </p>
      )}
      <div className="w-full max-w-6xl overflow-x-auto rounded-xl border border-[#787e8b]/30 shadow-[0_8px_30px_rgba(15,23,42,0.08)]">
        <table className="w-full min-w-[320px] table-fixed border-collapse sm:min-w-[850px] sm:table-auto">
          {/* HEADER */}
          <thead>
            <tr className="bg-[#0f172a]">
              <th className="hidden px-7 py-6 text-left text-xs font-semibold uppercase tracking-[0.15em] text-white sm:table-cell">
                Utilisateur
              </th>

              <th className="w-[45%] px-2 py-4 text-left text-[10px] font-semibold uppercase tracking-wide text-white sm:w-auto sm:px-7 sm:py-6 sm:text-xs sm:tracking-[0.15em]">
                Adresse email
              </th>

              <th className="hidden px-7 py-6 text-left text-xs font-semibold uppercase tracking-[0.15em] text-white sm:table-cell">
                Téléphone
              </th>

              <th className="w-[30%] px-2 py-4 text-left text-[10px] font-semibold uppercase tracking-wide text-white sm:w-auto sm:px-7 sm:py-6 sm:text-xs sm:tracking-[0.15em]">
                Rôle actuel
              </th>

              <th className="w-[25%] px-2 py-4 text-center text-[10px] font-semibold uppercase tracking-wide text-white sm:w-auto sm:px-7 sm:py-6 sm:text-xs sm:tracking-[0.15em]">
                Attribution
              </th>
            </tr>
          </thead>

          {/* BODY */}
          <tbody className="bg-white">
            {user.map((user: userType, index: number) => (
              <tr
                key={user.email}
                style={{
                  animation: `fadeSlide 0.5s ease ${index * 0.07}s both`,
                }}
                className="
            group
            border-b border-[#787e8b]/20
            transition-all duration-300 ease-out
            hover:bg-[#116534]/[0.04]
          "
              >
                {/* UTILISATEUR */}
                <td className="hidden px-7 py-6 sm:table-cell">
                  <div className="flex items-center gap-3">
                    <div
                      className="
                flex h-11 w-11 shrink-0 items-center justify-center
                rounded-xl bg-[#0f172a]
                text-white font-bold text-sm
                transition-all duration-300
                group-hover:bg-[#116534]
                group-hover:rounded-full
                group-hover:scale-105
              "
                    >
                      {user.first_name?.charAt(0)}
                      {user.last_name?.charAt(0)}
                    </div>

                    <div className="flex flex-col gap-1">
                      <span
                        className="
                  font-semibold text-[#0f172a]
                  transition-colors duration-300
                  group-hover:text-[#116534]
                "
                      >
                        {user.first_name} {user.last_name}
                      </span>

                      <span className="text-[11px] text-[#787e8b]">
                        Membre de la commune
                      </span>
                    </div>
                  </div>
                </td>

                {/* EMAIL */}
                <td className="break-all px-2 py-4 sm:px-7 sm:py-6">
                  <span className="text-xs text-[#787e8b] transition-colors duration-300 group-hover:text-[#0f172a] sm:text-sm">
                    {user.email}
                  </span>
                </td>

                {/* TELEPHONE */}
                <td className="hidden px-7 py-6 sm:table-cell">
                  <span className="text-sm font-medium text-[#0f172a]">
                    {user.tel || "Non renseigné"}
                  </span>
                </td>

                {/* ROLE */}
                <td className="px-2 py-4 sm:px-7 sm:py-6">
                  <select
                    value={roles[user.email] ?? user.role}
                    onChange={(e) =>
                      setRoles((current) => ({
                        ...current,
                        [user.email]: e.target.value,
                      }))
                    }
                    className="
                select select-accent
                w-full max-w-[110px] sm:max-w-[190px]
                rounded-lg
                border border-[#787e8b]/40
                text-[#0f172a]
                font-medium text-xs
                outline-none
                transition-all duration-300
                hover:border-[#116534]
                focus:border-[#116534]
                focus:ring-2 focus:ring-[#116534]/15
              "
                  >
                    <option value={user.role}>{user.role}</option>

                    {role.map((val) => (
                      <option key={val} value={val}>
                        {val}
                      </option>
                    ))}
                  </select>
                </td>

                {/* CONFIRMER */}
                <td className="px-2 py-4 text-center sm:px-7 sm:py-6">
                  <button
                    type="button"
                    disabled={Boolean(pendingEmail)}
                    className="btn btn-ghost btn-success h-10 w-full px-1 text-[10px] sm:h-12 sm:px-4 sm:text-sm"
                    onClick={() => updateUserRole(user.email, user.role)}
                  >
                    {pendingEmail === user.email ? "En cours…" : "confirmer"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>

          {/* FOOTER */}
          <tfoot>
            <tr className="hidden bg-[#116534] sm:table-row">
              <td colSpan={5} className="px-7 py-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="
                flex h-8 w-8 items-center justify-center
                rounded-lg bg-white/15
                text-white text-sm font-bold
              "
                    >
                      {pagination.total}
                    </span>

                    <span className="text-sm font-medium text-white">
                      Utilisateurs enregistrés
                    </span>
                  </div>

                  <span className="text-xs font-medium text-white/70">
                    Allô Mairie • Gestion des accès
                  </span>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>

        <PaginationControls
          pagination={pagination}
          onPageChange={setPage}
          loading={isLoading}
        />

        <style>
          {`
      @keyframes fadeSlide {
        from {
          opacity: 0;
          transform: translateY(12px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
        @keyframes feedbackIn {
          from {
            opacity: 0;
            transform: translateY(-8px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
    `}
        </style>
      </div>
    </div>
  );
};

export default UserApiComponent;
