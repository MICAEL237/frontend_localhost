import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  ClipboardList,
  Clock3,
  Filter,
  Plus,
  Search,
  ThumbsUp,
} from "lucide-react";
import { z } from "zod";
import { formatDateFr } from "../../../services/formatdate";
import { getVoteCount } from "../../votes/services/vote.api";
import AssignedSignals from "../services/assigned.signals";
import { userStore } from "../../../stores/user.store";
import PaginationControls from "../../../components/PaginationControls";
import {
  DEFAULT_PAGE_SIZE,
  INITIAL_PAGINATION,
  readPaginationMetadata,
  type PaginationMetadata,
} from "../../../services/pagination";

const assignedReportSchema = z.object({
  id: z.string().min(1),
  description: z.string(),
  lieu: z.string().nullable().optional(),
  categorieId: z
    .union([
      z.string(),
      z.object({
        id: z.string().optional(),
        nom: z.string().optional(),
      }),
    ])
    .optional(),
  image: z.string().nullable().optional(),
  status: z.string().optional(),
  creer_le: z.string().optional(),
  affecteLe: z.string().optional(),
  affectePar: z.string().optional(),
});

const assignedReportsResponseSchema = z.object({
  signalements: z.array(assignedReportSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

type AssignedReport = z.infer<typeof assignedReportSchema>;
type SortMode = "assignment" | "votes-desc" | "votes-asc";

const getErrorMessage = (payload: unknown) => {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }
};

const reportImageUrl = (image?: string | null) => image?.trim() || undefined;

const categoryName = (report: AssignedReport) =>
  typeof report.categorieId === "string"
    ? report.categorieId
    : report.categorieId?.nom ?? "Catégorie non renseignée";

const statusGroup = (status?: string) => {
  const normalized = (status ?? "").toLocaleLowerCase("fr");
  if (
    normalized.includes("resol") ||
    normalized.includes("termin") ||
    normalized.includes("clos")
  ) {
    return "Résolus";
  }
  if (normalized.includes("cours") || normalized.includes("traitement")) {
    return "En cours";
  }
  if (normalized.includes("refus")) {
    return "Refusés";
  }
  return "À traiter";
};

const AssignedSignalsPageContent = () => {
  const user = userStore((state) => state.user);
  const [reports, setReports] = useState<AssignedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("assignment");
  const [voteCountsRequested, setVoteCountsRequested] = useState(false);
  const [voteCounts, setVoteCounts] = useState<Record<string, number>>({});
  const [voteCountsLoaded, setVoteCountsLoaded] = useState(false);
  const [voteCountsLoading, setVoteCountsLoading] = useState(false);
  const [voteCountsError, setVoteCountsError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] =
    useState<PaginationMetadata>(INITIAL_PAGINATION);

  useEffect(() => {
    let active = true;

    const loadAssignedSignals = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await AssignedSignals(page, DEFAULT_PAGE_SIZE);
        let payload: unknown;
        try {
          payload = await response.json();
        } catch {
          throw new Error("La réponse des signalements assignés est invalide.");
        }

        if (!response.ok) {
          throw new Error(
            getErrorMessage(payload) ??
              "Impossible de charger vos signalements assignés.",
          );
        }

        const result = assignedReportsResponseSchema.safeParse(payload);
        if (!result.success) {
          throw new Error("La liste des signalements assignés est invalide.");
        }

        const pageMetadata = readPaginationMetadata(result.data.pagination);
        if (!pageMetadata) {
          throw new Error("Les informations de pagination sont invalides.");
        }

        if (active) {
          setReports(result.data.signalements);
          setPagination(pageMetadata);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Une erreur est survenue pendant le chargement des signalements.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadAssignedSignals();
    return () => {
      active = false;
    };
  }, [page]);

  useEffect(() => {
    if (!voteCountsRequested || voteCountsLoaded || reports.length === 0) {
      return;
    }

    let active = true;
    const loadCounts = async () => {
      setVoteCountsLoading(true);
      setVoteCountsError("");
      const results = await Promise.allSettled(
        reports.map(async (report) => {
          const result = await getVoteCount(report.id);
          return [report.id, result.data.count] as const;
        }),
      );

      if (!active) return;

      const counts: Record<string, number> = {};
      let failedCount = 0;
      for (const result of results) {
        if (result.status === "fulfilled") {
          counts[result.value[0]] = result.value[1];
        } else {
          failedCount += 1;
        }
      }

      setVoteCounts(counts);
      if (failedCount > 0) {
        setVoteCountsError(
          `Impossible de récupérer le nombre de votes pour ${failedCount} signalement(s).`,
        );
      }
      setVoteCountsLoaded(true);
      setVoteCountsLoading(false);
    };

    void loadCounts();
    return () => {
      active = false;
    };
  }, [reports, voteCountsLoaded, voteCountsRequested]);

  const statuses = useMemo(
    () =>
      Array.from(
        new Set(reports.map((report) => report.status).filter(Boolean)),
      ),
    [reports],
  );
  const filteredReports = useMemo(() => {
    const searchTerm = search.trim().toLocaleLowerCase("fr");
    return reports.filter((report) => {
      const matchesSearch =
        !searchTerm ||
        `${report.lieu ?? ""} ${report.description} ${categoryName(report)}`
          .toLocaleLowerCase("fr")
          .includes(searchTerm);
      return (
        matchesSearch &&
        (!selectedStatus || report.status === selectedStatus)
      );
    });
  }, [reports, search, selectedStatus]);

  const sortedReports = useMemo(() => {
    if (sortMode === "assignment" || voteCountsLoading) return filteredReports;
    return [...filteredReports].sort((left, right) => {
      const leftHasVotes = voteCounts[left.id] !== undefined;
      const rightHasVotes = voteCounts[right.id] !== undefined;
      if (leftHasVotes !== rightHasVotes) return leftHasVotes ? -1 : 1;
      if (!leftHasVotes || !rightHasVotes) return 0;
      const difference = voteCounts[left.id] - voteCounts[right.id];
      return sortMode === "votes-desc" ? -difference : difference;
    });
  }, [filteredReports, sortMode, voteCounts, voteCountsLoading]);

  const inProgressCount = reports.filter(
    (report) => statusGroup(report.status) === "En cours",
  ).length;
  const resolvedCount = reports.filter(
    (report) => statusGroup(report.status) === "Résolus",
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center text-sm font-medium text-slate-500">
        Chargement de vos signalements assignés…
      </div>
    );
  }

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
      >
        {error}
      </p>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-8 px-4 pb-14 pt-8 sm:px-6 lg:px-10">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#123c2a] to-[#116534] p-5 text-white shadow-xl sm:p-8 lg:p-10">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
              <ClipboardList size={15} /> Espace agent municipal
            </p>
            <h1 className="text-3xl font-black sm:text-4xl">
              Bonjour{user?.first_name ? `, ${user.first_name}` : ""}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-green-50/80">
              Retrouvez les signalements confiés par votre commune et suivez
              leur état d’avancement.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
            <Link
              to="/createsign"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-green-900 transition hover:bg-green-50 sm:w-auto"
            >
              <Plus size={16} /> Créer un signalement
            </Link>
            <Link
              to="/signalements"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15 sm:w-auto"
            >
              Signalements publics <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Signalements assignés", value: pagination.total },
          { label: "En cours (page affichée)", value: inProgressCount },
          { label: "Résolus (page affichée)", value: resolvedCount },
        ].map(({ label, value }) => (
          <article
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
              <ClipboardList size={17} className="text-green-700" />
              {label}
            </p>
            <p className="mt-3 text-3xl font-black text-slate-900">{value}</p>
          </article>
        ))}
      </section>

      <section
        aria-label="Filtres des signalements assignés"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-green-700" />
          <h2 className="font-bold text-slate-900">Retrouver un signalement</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Recherche
            <span className="relative mt-1.5 block">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Lieu, description ou catégorie"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </span>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Statut
            <select
              value={selectedStatus}
              onChange={(event) => {
                setSelectedStatus(event.target.value);
                setPage(1);
              }}
              className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            >
              <option value="">Tous les statuts</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="mt-4 block max-w-xs text-sm font-semibold text-slate-700">
          Trier les signalements
          <select
            value={sortMode}
            onChange={(event) => {
              const nextSortMode = event.target.value as SortMode;
              setSortMode(nextSortMode);
              setPage(1);
              if (nextSortMode !== "assignment") {
                setVoteCountsRequested(true);
              }
            }}
            className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          >
            <option value="assignment">Ordre d’affectation</option>
            <option value="votes-desc">Plus de votes</option>
            <option value="votes-asc">Moins de votes</option>
          </select>
        </label>
        {voteCountsLoading && (
          <p role="status" className="mt-3 text-sm text-slate-600">
            Chargement du nombre de votes…
          </p>
        )}
        {voteCountsError && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
          >
            {voteCountsError} Les signalements concernés sont placés après ceux
            dont le nombre de votes est disponible.
          </p>
        )}
      </section>

      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Mes signalements assignés
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {sortedReports.length} résultat(s) sur {reports.length}
            </p>
          </div>
        </div>

        {sortedReports.length ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {sortedReports.map((report) => (
              <article
                key={report.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                {report.image && (
                  <img
                    src={reportImageUrl(report.image)}
                    alt={`Photo du signalement ${report.lieu ?? ""}`}
                    loading="lazy"
                    className="h-44 w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                      {report.status || "Statut indisponible"}
                    </span>
                    <span className="text-xs text-slate-400">
                      {report.creer_le ? formatDateFr(report.creer_le) : ""}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">
                    {report.lieu || "Lieu non renseigné"}
                  </h3>
                  <p className="mt-2 line-clamp-4 flex-1 text-sm leading-6 text-slate-600">
                    {report.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <ClipboardList size={14} className="text-green-700" />
                      {categoryName(report)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 size={14} className="text-green-700" />
                      Affecté le{" "}
                      {report.affecteLe
                        ? formatDateFr(report.affecteLe)
                        : "date non renseignée"}
                    </span>
                    {voteCounts[report.id] !== undefined && (
                      <span className="inline-flex items-center gap-1.5">
                        <ThumbsUp size={14} className="text-green-700" />
                        {voteCounts[report.id]} vote(s)
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/mesign/${report.id}`}
                    className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl border border-green-200 px-4 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-50"
                  >
                    Voir le détail <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <ClipboardList className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 font-semibold text-slate-700">
              {reports.length
                ? "Aucun signalement ne correspond à ces filtres."
                : "Aucun signalement ne vous a encore été assigné."}
            </p>
          </div>
        )}
      </section>
      {pagination.totalPages > 1 && (
        <PaginationControls
          pagination={pagination}
          onPageChange={(nextPage) => {
            setVoteCountsLoaded(false);
            setPage(nextPage);
          }}
          loading={loading}
        />
      )}
    </main>
  );
};

export default AssignedSignalsPageContent;
