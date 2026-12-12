import { useNavigate, Link } from "react-router";
import type { UseType } from "../../auth/schemas/userType";
import { useEffect, useState } from "react";
import CurrentUser from "../../auth/services/me.service";
import meApiSign from "../services/signalement.me";
import type { TypeSigna } from "../schemas/create.schema";

import {
  MapPin,
  ArrowUpRight,
  ClipboardList,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import PaginationControls from "../../../components/PaginationControls";
import {
  DEFAULT_PAGE_SIZE,
  INITIAL_PAGINATION,
  readPaginationMetadata,
  type PaginationMetadata,
} from "../../../services/pagination";

const MesSignComponent = () => {
  const nav = useNavigate();

  const [User, setUser] = useState<UseType>();
  const [sign, setsign] = useState<TypeSigna[]>();
  const [page, setPage] = useState(1);
  const [pagination, setPagination] =
    useState<PaginationMetadata>(INITIAL_PAGINATION);
  const [isLoadingSigns, setIsLoadingSigns] = useState(true);
  const [signError, setSignError] = useState("");

  // Récupération de l'utilisateur connecté
  useEffect(() => {
    const Currentuser = async () => {
      const user = await CurrentUser();
      const userjson = await user.json();

      setUser(userjson.user);
    };

    Currentuser();
  }, []);

  // Récupération des signalements
  useEffect(() => {
    const MeSign = async () => {
      setIsLoadingSigns(true);
      setSignError("");
      try {
        const response = await meApiSign(page, DEFAULT_PAGE_SIZE);
        const Api = await response.json();
        if (!response.ok) {
          throw new Error(Api.message || "Impossible de charger vos signalements.");
        }

        const pageMetadata = readPaginationMetadata(Api.pagination);
        if (!pageMetadata || !Array.isArray(Api.data)) {
          throw new Error("La liste paginée des signalements est invalide.");
        }

        setsign(Api.data);
        setPagination(pageMetadata);
      } catch (error) {
        setSignError(
          error instanceof Error
            ? error.message
            : "Impossible de charger vos signalements.",
        );
      } finally {
        setIsLoadingSigns(false);
      }
    };

    void MeSign();
  }, [page]);

  if (!User) {
    nav("/login");
  }

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden mt-12">

      {/* BACKGROUND */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-green-200/30 blur-3xl animate-pulse" />

        <div className="absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-emerald-200/20 blur-3xl" />

        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-blue-100/20 blur-3xl" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.035)_1px,transparent_0)] bg-[size:24px_24px]" />
      </div>

      {/* CONTENT */}

      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 pt-24 pb-10">

        <div className="mx-auto max-w-7xl space-y-8">

          {/* HEADER */}

          <section className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/60 p-6 shadow-sm ring-1 ring-slate-900/[0.04] backdrop-blur-xl sm:p-8">

            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-green-100/50 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">

              <div className="space-y-4">

                <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50/80 px-3 py-1.5 text-xs font-semibold text-green-700">
                  <Sparkles size={14} />
                  Espace citoyen
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                    Bonjour,{" "}
                    <span className="text-green-700">
                      {User?.first_name}
                    </span>
                  </h1>

                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
                    Retrouvez et suivez l'ensemble de vos signalements
                    effectués auprès de votre commune.
                  </p>
                </div>

              </div>

              {/* STATISTIQUE */}

              <div className="group relative shrink-0 overflow-hidden rounded-2xl border border-green-100 bg-gradient-to-br from-green-50 via-white to-emerald-50 p-5 shadow-sm ring-1 ring-green-900/[0.03] transition-all duration-300 hover:shadow-lg">

                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-green-200/30 blur-2xl transition-all duration-500 group-hover:scale-150" />

                <div className="relative flex items-center gap-4">

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-green-100 bg-white shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                    <ClipboardList
                      size={26}
                      className="text-green-700"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Mes signalements
                    </p>

                    <h2 className="mt-1 text-3xl font-bold text-slate-900">
                      {pagination.total}
                    </h2>
                  </div>

                </div>

                <div className="relative mt-4 border-t border-green-100/80 pt-3">
                  <p className="text-xs text-green-700">
                    Votre engagement citoyen
                  </p>
                </div>

              </div>

            </div>

          </section>

          {/* TITRE SECTION */}

          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

            <div>

              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-green-700">
                <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                Historique citoyen
              </div>

              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                Vos signalements
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Consultez les informations et détails de chaque signalement.
              </p>

            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-xl border border-white/70 bg-white/60 px-3 py-2 text-xs font-medium text-slate-500 shadow-sm ring-1 ring-slate-900/[0.04] backdrop-blur-sm sm:self-auto">
              <ClipboardList size={15} />
              {pagination.total} élément(s)
            </div>

          </section>

          {/* GRID */}

          {signError ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {signError}
            </p>
          ) : isLoadingSigns ? (
            <p role="status" className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Chargement de vos signalements…
            </p>
          ) : sign && sign.length > 0 ? (

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {sign.map((item, index) => (

                <Link
                  key={item.id}
                  to={`/mesign/${item.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/70 shadow-sm ring-1 ring-slate-900/[0.04] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-green-200 hover:shadow-xl hover:shadow-green-900/5"
                  style={{
                    animationDelay: `${index * 80}ms`,
                  }}
                >

                  {/* LIGNE DECORATIVE */}

                  <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-green-500 via-emerald-400 to-transparent opacity-70 transition-opacity group-hover:opacity-100" />

                  {/* HEADER CARD */}

                  <div className="flex items-center justify-between border-b border-slate-100/80 px-4 py-4">

                    <div className="flex items-center gap-2">

                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-green-100 bg-green-50 transition-transform duration-300 group-hover:scale-110">
                        <ClipboardList size={17} className="text-green-700" />
                      </div>

                      <span className="text-xs font-semibold text-slate-500">
                        Signalement
                      </span>

                    </div>

                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-100 bg-slate-50 text-xs font-bold text-slate-400 transition-all group-hover:border-green-200 group-hover:bg-green-50 group-hover:text-green-700">
                      {String((page - 1) * pagination.limit + index + 1).padStart(2, "0")}
                    </span>

                  </div>

                  {/* BODY CARD */}

                  <div className="flex flex-1 flex-col p-5">

                    {/* CATEGORIE */}

                    <div className="mb-3">

                      <span className="inline-flex max-w-full items-center rounded-lg border border-green-100 bg-green-50/80 px-2.5 py-1 text-xs font-semibold text-green-700">
                        <span className="mr-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />
                        <span className="truncate">
                          {item.categorie}
                        </span>
                      </span>

                    </div>

                    {/* DESCRIPTION */}

                    <h3 className="line-clamp-3 min-h-[4.5rem] text-sm font-semibold leading-relaxed text-slate-800 transition-colors group-hover:text-green-800">
                      {item.description}
                    </h3>

                    {/* LOCALISATION */}

                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-100/80 bg-slate-50/70 p-3 transition-colors group-hover:border-green-100 group-hover:bg-green-50/50">

                      <MapPin
                        size={16}
                        className="mt-0.5 shrink-0 text-green-600"
                      />

                      <div className="min-w-0">

                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Localisation
                        </p>

                        <p className="mt-0.5 truncate text-xs font-medium text-slate-600">
                          {item.lieu || "Localisation non précisée"}
                        </p>

                      </div>

                    </div>

                    {/* FOOTER CARD */}

                    <div className="mt-auto pt-5">

                      <div className="flex items-center justify-between border-t border-slate-100/80 pt-4">

                        <span className="text-xs font-medium text-slate-400 transition-colors group-hover:text-green-700">
                          Consulter les détails
                        </span>

                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm transition-all duration-300 group-hover:border-green-200 group-hover:bg-green-600 group-hover:text-white">

                          <ArrowUpRight
                            size={16}
                            className="transition-transform duration-300 group-hover:rotate-45"
                          />

                        </div>

                      </div>

                    </div>

                  </div>

                </Link>

              ))}

            </div>

          ) : (

            /* EMPTY STATE */

            <div className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/60 p-10 text-center shadow-sm ring-1 ring-slate-900/[0.04] backdrop-blur-xl sm:p-16">

              <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-green-100/50 blur-3xl" />

              <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-emerald-100/30 blur-3xl" />

              <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-green-100 bg-green-50 shadow-sm">
                <ClipboardList size={34} className="text-green-600" />
              </div>

              <h3 className="relative mt-6 text-xl font-bold text-slate-800">
                Aucun signalement pour le moment
              </h3>

              <p className="relative mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                Vous n'avez pas encore effectué de signalement.
                Participez à l'amélioration de votre quartier en signalant
                un problème rencontré.
              </p>

              <Link
                to="/signalement"
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-green-700 bg-green-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-green-700/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-800 hover:shadow-xl"
              >
                Faire un signalement

                <ChevronRight size={16} />
              </Link>

            </div>

          )}

        </div>
        {!signError && !isLoadingSigns && pagination.totalPages > 1 && (
          <PaginationControls
            pagination={pagination}
            onPageChange={setPage}
            loading={isLoadingSigns}
          />
        )}

      </main>

    </div>
  );
};

export default MesSignComponent;