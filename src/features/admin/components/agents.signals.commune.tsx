import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  CalendarDays,
  ClipboardList,
  MapPin,
  ShieldCheck,
  ThumbsUp,
  UserRound,
  Users,
} from "lucide-react";
import CurrentUser from "../../auth/services/me.service";
import type { UseType } from "../../auth/schemas/userType";
import AgentsSignalsCommune from "../services/agents.signals.commune";
import { formatDateFr } from "../../../services/formatdate";
import { getVoteCount } from "../../votes/services/vote.api";
import PaginationControls from "../../../components/PaginationControls";
import {
  DEFAULT_PAGE_SIZE,
  INITIAL_PAGINATION,
  readPaginationMetadata,
  type PaginationMetadata,
} from "../../../services/pagination";

type AssignedReport = {
  id?: string;
  signalementId?: string;
  signalement?: AssignedReport;
  lieu?: string;
  description?: string;
  status?: string;
  categorie?: string | { nom?: string };
  categorieId?: string | { nom?: string };
  creer_le?: string;
  date?: string;
  date_affectation?: string;
  assignedAt?: string;
  affecteLe?: string;
  auteur?: string | { first_name?: string; last_name?: string; email?: string };
  assignedBy?: string | { first_name?: string; last_name?: string; email?: string };
  affectePar?: string | { first_name?: string; last_name?: string; email?: string };
};

type MunicipalAgent = {
  id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  tel?: string;
  signalements?: AssignedReport[];
  assignments?: AssignedReport[];
  signalementsPagination?: PaginationMetadata;
};

type CommuneAssignments = {
  id?: string;
  nom?: string;
  nom_ville?: string;
  agents?: MunicipalAgent[];
  pagination?: PaginationMetadata;
};

type SortMode = "assignment" | "votes-desc" | "votes-asc";

const formatPerson = (
  person:
    | AssignedReport["auteur"]
    | AssignedReport["assignedBy"]
    | AssignedReport["affectePar"],
) => {
  if (typeof person === "string") return person;
  if (!person) return "Non renseigné";
  const name = [person.first_name, person.last_name].filter(Boolean).join(" ");
  return name || person.email || "Non renseigné";
};

const getAssignmentDate = (report: AssignedReport) =>
  report.affecteLe ??
  report.date_affectation ??
  report.assignedAt ??
  report.date;

const getReport = (assignment: AssignedReport) =>
  assignment.signalement ?? assignment;

const AgentsSignalsCommunePageContent = () => {
  const [data, setData] = useState<CommuneAssignments>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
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
    const loadAssignments = async () => {
      setLoading(true);
      setError("");
      try {
        const userResponse = await CurrentUser();
        if (!userResponse.ok) {
          throw new Error("Impossible de récupérer votre profil administrateur.");
        }

        const userResult: { user?: UseType } = await userResponse.json();
        const user = userResult.user;
        const communeId =
          user?.communeId ??
          (typeof user?.commune === "string"
            ? user.commune
            : user?.commune?.id);

        if (!communeId) {
          throw new Error("Aucune commune n’est associée à ce compte administrateur.");
        }

        const response = await AgentsSignalsCommune(
          communeId,
          page,
          DEFAULT_PAGE_SIZE,
        );
        if (!response.ok) {
          throw new Error("Impossible de charger les agents et leurs signalements.");
        }

        const result = await response.json();
        const commune = result?.commune;
        if (!commune || typeof commune !== "object") {
          throw new Error("La réponse des affectations communales est invalide.");
        }
        const pageMetadata = readPaginationMetadata(commune.pagination);
        if (!pageMetadata) {
          throw new Error("Les informations de pagination des agents sont invalides.");
        }
        if (active) {
          setVoteCounts({});
          setVoteCountsLoaded(false);
          setData(commune as CommuneAssignments);
          setPagination(pageMetadata);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Une erreur est survenue pendant le chargement des affectations.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadAssignments();
    return () => {
      active = false;
    };
  }, [page]);

  useEffect(() => {
    if (!voteCountsRequested || voteCountsLoaded || !data) {
      return;
    }

    const reportIds = Array.from(
      new Set(
        (data.agents ?? [])
          .flatMap((agent) => agent.signalements ?? agent.assignments ?? [])
          .map((assignment) => {
            const report = getReport(assignment);
            return report.id ?? assignment.signalementId;
          })
          .filter((id): id is string => Boolean(id)),
      ),
    );

    if (reportIds.length === 0) return;

    let active = true;

    const loadVoteCounts = async () => {
      setVoteCountsLoading(true);
      setVoteCountsError("");
      const results = await Promise.allSettled(
        reportIds.map(async (reportId) => {
          const result = await getVoteCount(reportId);
          return [reportId, result.data.count] as const;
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

    void loadVoteCounts();
    return () => {
      active = false;
    };
  }, [data, voteCountsRequested, voteCountsLoaded]);

  if (loading) {
    return (
      <div className="flex min-h-96 w-full items-center justify-center text-sm font-medium text-slate-500">
        Chargement des agents et de leurs signalements…
      </div>
    );
  }

  if (error) {
    return (
      <p
        role="alert"
        className="w-full rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
      >
        {error}
      </p>
    );
  }

  const agents = data?.agents ?? [];
  const totalAssignments = agents.reduce(
    (total, agent) =>
      total +
      (agent.signalementsPagination?.total ??
        (agent.signalements ?? agent.assignments ?? []).length),
    0,
  );

  const sortAssignments = (assignments: AssignedReport[]) => {
    if (sortMode === "assignment" || voteCountsLoading) return assignments;

    return [...assignments].sort((left, right) => {
      const leftReport = getReport(left);
      const rightReport = getReport(right);
      const leftId = leftReport.id ?? left.signalementId;
      const rightId = rightReport.id ?? right.signalementId;
      const leftHasVotes = leftId !== undefined && voteCounts[leftId] !== undefined;
      const rightHasVotes =
        rightId !== undefined && voteCounts[rightId] !== undefined;

      if (leftHasVotes !== rightHasVotes) return leftHasVotes ? -1 : 1;
      if (!leftHasVotes || !rightHasVotes || !leftId || !rightId) return 0;

      const difference = voteCounts[leftId] - voteCounts[rightId];
      return sortMode === "votes-desc" ? -difference : difference;
    });
  };

  return (
    <div className="w-full space-y-8">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#123c2a] to-[#116534] p-7 text-white shadow-xl sm:p-10">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="relative">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
            <ShieldCheck size={15} /> Administration communale
          </p>
          <h1 className="text-3xl font-black sm:text-4xl">
            Agents et signalements
          </h1>
          <p className="mt-2 text-sm text-green-50/80">
            {data?.nom
              ? `Suivi des affectations de ${data.nom}.`
              : "Suivi des signalements affectés aux agents de votre commune."}
          </p>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <Users size={17} className="text-green-700" />
            Agents municipaux
          </p>
          <p className="mt-3 text-3xl font-black text-slate-900">
            {pagination.total}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <ClipboardList size={17} className="text-green-700" />
            Signalements des agents affichés
          </p>
          <p className="mt-3 text-3xl font-black text-slate-900">
            {totalAssignments}
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-bold text-slate-900">Trier les signalements</h2>
          <p className="mt-1 text-sm text-slate-500">
            Le tri par votes s’applique aux signalements de chaque agent.
          </p>
        </div>
        <label className="text-sm font-semibold text-slate-700">
          Ordre
          <select
            value={sortMode}
            onChange={(event) => {
              const nextSortMode = event.target.value as SortMode;
              setSortMode(nextSortMode);
              if (nextSortMode !== "assignment") {
                setVoteCountsRequested(true);
              }
            }}
            className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 sm:min-w-56"
          >
            <option value="assignment">Ordre d’affectation</option>
            <option value="votes-desc">Plus de votes</option>
            <option value="votes-asc">Moins de votes</option>
          </select>
        </label>
      </section>

      {voteCountsLoading && (
        <p role="status" className="text-sm text-slate-600">
          Chargement du nombre de votes…
        </p>
      )}
      {voteCountsError && (
        <p
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          {voteCountsError} Les signalements concernés sont placés après ceux
          dont le nombre de votes est disponible.
        </p>
      )}

      {agents.length ? (
        <section className="space-y-5">
          {agents.map((agent, index) => {
            const assignments = sortAssignments(
              agent.signalements ?? agent.assignments ?? [],
            );
            const displayName =
              [agent.first_name, agent.last_name]
                .filter(Boolean)
                .join(" ") || `Agent municipal ${index + 1}`;

            return (
              <article
                key={agent.id ?? agent.email ?? displayName}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
              >
                <header className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-green-50 to-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-800">
                      <UserRound size={23} />
                    </span>
                    <div>
                      <h2 className="font-bold text-slate-900">
                        {displayName}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        {[agent.email, agent.tel].filter(Boolean).join(" · ") ||
                          "Agent municipal"}
                      </p>
                    </div>
                  </div>
                  <span className="w-fit rounded-full border border-green-200 bg-white px-3 py-1.5 text-xs font-bold text-green-800">
                    {assignments.length} signalement(s)
                  </span>
                </header>

                {assignments.length ? (
                  <div className="divide-y divide-slate-100">
                    {assignments.map((assignment, assignmentIndex) => {
                      const report = getReport(assignment);
                      const reportId = report.id ?? assignment.signalementId;
                      const category =
                        typeof report.categorieId === "string"
                          ? report.categorieId
                          : report.categorieId?.nom ??
                            (typeof report.categorie === "string"
                              ? report.categorie
                              : report.categorie?.nom);

                      return (
                        <div
                          key={reportId ?? `${agent.id}-${assignmentIndex}`}
                          className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:px-7"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-slate-900">
                                {report.lieu || "Signalement affecté"}
                              </h3>
                              {report.status && (
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                                  {report.status}
                                </span>
                              )}
                            </div>
                            {report.description && (
                              <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                                {report.description}
                              </p>
                            )}
                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                              {category && (
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin size={14} className="text-green-700" />
                                  {category}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays
                                  size={14}
                                  className="text-green-700"
                                />
                                Affecté le{" "}
                                {formatDateFr(getAssignmentDate(assignment)) ||
                                  "date non renseignée"}
                              </span>
                              <span>
                                Par{" "}
                                {formatPerson(
                                  assignment.affectePar ??
                                    assignment.auteur ??
                                    assignment.assignedBy,
                                )}
                              </span>
                              {reportId &&
                                voteCounts[reportId] !== undefined && (
                                  <span className="inline-flex items-center gap-1.5">
                                    <ThumbsUp
                                      size={14}
                                      className="text-green-700"
                                    />
                                    {voteCounts[reportId]} vote(s)
                                  </span>
                                )}
                            </div>
                          </div>
                          {reportId && (
                            <Link
                              to={`/admin/sign/${reportId}`}
                              className="w-fit shrink-0 rounded-xl border border-green-200 px-4 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-50"
                            >
                              Voir le détail
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="p-6 text-sm text-slate-500">
                    Aucun signalement affecté à cet agent.
                  </p>
                )}
              </article>
            );
          })}
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Users className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-semibold text-slate-700">
            Aucun agent municipal trouvé
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Les agents et leurs affectations apparaîtront ici.
          </p>
        </div>
      )}
      {pagination.totalPages > 1 && (
        <PaginationControls
          pagination={pagination}
          onPageChange={setPage}
          loading={loading}
        />
      )}
    </div>
  );
};

export default AgentsSignalsCommunePageContent;
