import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  ClipboardList,
  Filter,
  MapPin,
  RotateCcw,
  ThumbsUp,
} from "lucide-react";
import SignReadApi from "../../signalemments/services/read.api";
import ListCategorie from "../../categorie/services/service.cat";
import ListCommune from "../../communes/services/service.commune";
import type { CategrieType } from "../../categorie/types/read.type";
import type { CommuneType } from "../../communes/types";
import { formatDateFr } from "../../../services/formatdate";
import { getAbusiveReports, getMyVotes } from "../services/vote.api";
import PaginationControls from "../../../components/PaginationControls";
import {
  DEFAULT_PAGE_SIZE,
  fetchAllPages,
  INITIAL_PAGINATION,
  readPaginationMetadata,
  type PaginationMetadata,
} from "../../../services/pagination";

type Relation = string | { id?: string; nom?: string; nom_ville?: string };

type Report = {
  id: string;
  description?: string;
  lieu?: string | null;
  categorie?: Relation;
  commune?: Relation;
  status?: string;
  creer_le?: string;
  motif?: string;
  commentaire?: string;
};

type ViewMode = "votes" | "abusifs";

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : undefined;

const getCollection = (payload: unknown): unknown[] | undefined => {
  const root = asRecord(payload);
  const data = root?.data ?? root?.signalements ?? root?.votes;
  if (Array.isArray(data)) return data;

  const nested = asRecord(data);
  for (const key of ["votes", "signalements", "reports", "data"]) {
    if (Array.isArray(nested?.[key])) return nested[key];
  }
  return undefined;
};

const relationId = (value: unknown): string => {
  if (typeof value === "string") return value;
  const relation = asRecord(value);
  return typeof relation?.id === "string" ? relation.id : "";
};

const normalizeReport = (value: unknown): Report | undefined => {
  const report = asRecord(value);
  const id = typeof report?.id === "string" ? report.id : undefined;
  if (!report || !id) return undefined;

  return {
    id,
    description:
      typeof report.description === "string" ? report.description : undefined,
    lieu: typeof report.lieu === "string" ? report.lieu : undefined,
    categorie:
      typeof report.categorie === "string" ||
      typeof report.categorie === "object"
        ? (report.categorie as Relation)
        : undefined,
    commune:
      typeof report.commune === "string" || typeof report.commune === "object"
        ? (report.commune as Relation)
        : undefined,
    status: typeof report.status === "string" ? report.status : undefined,
    creer_le: typeof report.creer_le === "string" ? report.creer_le : undefined,
    motif: typeof report.motif === "string" ? report.motif : undefined,
    commentaire:
      typeof report.commentaire === "string"
        ? report.commentaire
        : undefined,
  };
};

const reportFromEntry = (
  entry: unknown,
  reportById: Map<string, Report>,
): Report | undefined => {
  const record = asRecord(entry);
  if (!record) return undefined;

  const nestedReport = normalizeReport(
    record.signalement ?? record.report ?? record.data,
  );
  if (nestedReport) return nestedReport;

  const isDirectReport = [
    "description",
    "lieu",
    "categorie",
    "commune",
    "status",
  ].some((key) => key in record);
  if (isDirectReport) {
    const directReport = normalizeReport(record);
    if (directReport) return directReport;
  }

  const idValue =
    record.signalementId ??
    record.signalement_id ??
    (typeof record.signalement === "string" ? record.signalement : undefined);
  return typeof idValue === "string" ? reportById.get(idValue) : undefined;
};

const responsePayload = async (response: Response, errorMessage: string) => {
  if (!response.ok) {
    let message = errorMessage;
    try {
      const payload: unknown = await response.json();
      const responseMessage = asRecord(payload)?.message;
      if (typeof responseMessage === "string") message = responseMessage;
    } catch {
      // Keep the endpoint-specific message when the response has no JSON body.
    }
    throw new Error(message);
  }
  return response.json() as Promise<unknown>;
};

const readReports = (entries: unknown[], reportById: Map<string, Report>) => {
  const reports = entries
    .map((entry) => reportFromEntry(entry, reportById))
    .filter((report): report is Report => report !== undefined);
  return { reports, unresolvedCount: entries.length - reports.length };
};

const relationLabel = (
  value: Relation | undefined,
  lookup: Map<string, string>,
) => {
  if (value && typeof value === "object") {
    return value.nom ?? value.nom_ville ?? lookup.get(value.id ?? "") ?? "—";
  }
  return value ? lookup.get(value) ?? value : "—";
};

const MyVotes = () => {
  const [viewMode, setViewMode] = useState<ViewMode>("votes");
  const [votes, setVotes] = useState<Report[]>([]);
  const [abusiveReports, setAbusiveReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<CategrieType[]>([]);
  const [communes, setCommunes] = useState<CommuneType[]>([]);
  const [votesError, setVotesError] = useState("");
  const [abusiveError, setAbusiveError] = useState("");
  const [optionsError, setOptionsError] = useState("");
  const [unresolvedVotes, setUnresolvedVotes] = useState(0);
  const [unresolvedAbusive, setUnresolvedAbusive] = useState(0);
  const [votesLoading, setVotesLoading] = useState(true);
  const [abusiveLoading, setAbusiveLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCommune, setSelectedCommune] = useState("");
  const [page, setPage] = useState(1);
  const [votesPagination, setVotesPagination] =
    useState<PaginationMetadata>(INITIAL_PAGINATION);
  const [abusivePagination, setAbusivePagination] =
    useState<PaginationMetadata>(INITIAL_PAGINATION);
  const publicReportsLookup = useRef<Promise<Map<string, Report>> | null>(null);

  const loadPublicReportsLookup = useCallback(() => {
    if (!publicReportsLookup.current) {
      publicReportsLookup.current = fetchAllPages<Report>(
        (requestedPage, limit) => SignReadApi(requestedPage, limit),
        getCollection,
        "Impossible de charger les signalements associés.",
      )
        .then((entries) => {
          const reports = readReports(entries, new Map()).reports;
          return new Map(reports.map((report) => [report.id, report]));
        })
        .catch((error: unknown) => {
          publicReportsLookup.current = null;
          throw error;
        });
    }

    return publicReportsLookup.current;
  }, []);

  useEffect(() => {
    let active = true;

    const loadLists = async () => {
      setVotesLoading(true);
      setAbusiveLoading(true);
      setVotesError("");
      setAbusiveError("");
      const [votesResult, abusiveResult, publicReportsResult] =
        await Promise.allSettled([
          getMyVotes(page, DEFAULT_PAGE_SIZE).then((response) =>
            responsePayload(response, "Impossible de charger vos votes."),
          ),
          getAbusiveReports(page, DEFAULT_PAGE_SIZE).then((response) =>
            responsePayload(
              response,
              "Impossible de charger les signalements jugés abusifs.",
            ),
          ),
          loadPublicReportsLookup(),
        ]);

      if (!active) return;

      let reportById = new Map<string, Report>();
      if (publicReportsResult.status === "fulfilled") {
        reportById = publicReportsResult.value;
      }

      if (votesResult.status === "fulfilled") {
        const entries = getCollection(votesResult.value);
        const pageMetadata = readPaginationMetadata(
          asRecord(votesResult.value)?.pagination,
        );
        if (!entries || !pageMetadata) {
          setVotesError("La réponse de la liste de vos votes est invalide.");
        } else {
          const result = readReports(entries, reportById);
          setVotes(result.reports);
          setVotesPagination(pageMetadata);
          setUnresolvedVotes(result.unresolvedCount);
        }
      } else {
        setVotesError(
          votesResult.reason instanceof Error
            ? votesResult.reason.message
            : "Une erreur est survenue lors du chargement de vos votes.",
        );
      }

      if (abusiveResult.status === "fulfilled") {
        const entries = getCollection(abusiveResult.value);
        const pageMetadata = readPaginationMetadata(
          asRecord(abusiveResult.value)?.pagination,
        );
        if (!entries || !pageMetadata) {
          setAbusiveError(
            "La réponse des signalements jugés abusifs est invalide.",
          );
        } else {
          const result = readReports(entries, reportById);
          setAbusiveReports(result.reports);
          setAbusivePagination(pageMetadata);
          setUnresolvedAbusive(result.unresolvedCount);
        }
      } else {
        setAbusiveError(
          abusiveResult.reason instanceof Error
            ? abusiveResult.reason.message
            : "Une erreur est survenue lors du chargement des signalements abusifs.",
        );
      }

      setVotesLoading(false);
      setAbusiveLoading(false);
    };

    const loadOptions = async () => {
      const [categoryResult, communeResult] = await Promise.allSettled([
        ListCategorie(),
        ListCommune(),
      ]);
      if (!active) return;

      const errors: string[] = [];
      if (categoryResult.status === "fulfilled" && Array.isArray(categoryResult.value)) {
        setCategories(categoryResult.value);
      } else {
        errors.push("les catégories");
      }
      if (communeResult.status === "fulfilled" && Array.isArray(communeResult.value)) {
        setCommunes(communeResult.value);
      } else {
        errors.push("les communes");
      }
      if (errors.length) {
        setOptionsError(`Impossible de charger ${errors.join(" et ")}.`);
      }
    };

    void loadLists();
    void loadOptions();
    return () => {
      active = false;
    };
  }, [loadPublicReportsLookup, page]);

  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.nom])),
    [categories],
  );
  const communeNames = useMemo(
    () => new Map(communes.map((commune) => [commune.id, commune.nom])),
    [communes],
  );
  const reports = viewMode === "votes" ? votes : abusiveReports;
  const isLoading = viewMode === "votes" ? votesLoading : abusiveLoading;
  const currentError = viewMode === "votes" ? votesError : abusiveError;
  const currentPagination =
    viewMode === "votes" ? votesPagination : abusivePagination;
  const statuses = Array.from(
    new Set(reports.map((report) => report.status || "À traiter")),
  );
  const filteredReports = reports.filter(
    (report) =>
      (!selectedStatus ||
        (report.status || "À traiter") === selectedStatus) &&
      (!selectedCategory ||
        relationId(report.categorie) === selectedCategory) &&
      (!selectedCommune || relationId(report.commune) === selectedCommune),
  );

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 pb-14 pt-28 sm:px-6 lg:px-10">
      <header className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#123c2a] to-[#116534] p-7 text-white shadow-xl sm:p-10">
        <div className="absolute -right-8 -top-24 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="relative">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
            <ThumbsUp size={14} /> Espace citoyen
          </p>
          <h1 className="text-3xl font-black sm:text-4xl">Mes votes</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-green-50/80">
            Retrouvez les signalements que vous avez soutenus et consultez ceux
            qui ont été jugés abusifs.
          </p>
        </div>
      </header>

      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Liste des signalements">
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "votes"}
          onClick={() => {
            setViewMode("votes");
            setPage(1);
          }}
          className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            viewMode === "votes"
              ? "bg-green-800 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-green-50"
          }`}
        >
          Mes votes ({votes.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "abusifs"}
          onClick={() => {
            setViewMode("abusifs");
            setPage(1);
          }}
          className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            viewMode === "abusifs"
              ? "bg-green-800 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-green-50"
          }`}
        >
          Jugés abusifs ({abusiveReports.length})
        </button>
      </div>

      <section
        aria-label="Filtres des signalements"
        className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-green-700" />
          <h2 className="font-bold text-slate-900">Filtrer les signalements</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
          <label className="text-sm font-semibold text-slate-700">
            Catégorie
            <select
              value={selectedCategory}
              onChange={(event) => {
                setSelectedCategory(event.target.value);
                setPage(1);
              }}
              className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.nom}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Commune
            <select
              value={selectedCommune}
              onChange={(event) => {
                setSelectedCommune(event.target.value);
                setPage(1);
              }}
              className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            >
              <option value="">Toutes les communes</option>
              {communes.map((commune) => (
                <option key={commune.id} value={commune.id}>
                  {commune.nom}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => {
                setSelectedStatus("");
                setSelectedCategory("");
                setSelectedCommune("");
                setPage(1);
              }}
              disabled={!selectedStatus && !selectedCategory && !selectedCommune}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={15} /> Réinitialiser
            </button>
          </div>
        </div>
        {(optionsError || unresolvedVotes > 0 || unresolvedAbusive > 0) && (
          <p role="status" className="mt-3 text-sm text-amber-800">
            {optionsError}
            {unresolvedVotes > 0 &&
              ` ${unresolvedVotes} vote(s) n’ont pas pu être associé(s) à un signalement.`}
            {unresolvedAbusive > 0 &&
              ` ${unresolvedAbusive} signalement(s) abusif(s) n’ont pas pu être affiché(s).`}
          </p>
        )}
      </section>

      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">
          {viewMode === "votes" ? "Signalements votés" : "Signalements jugés abusifs"}
        </h2>
        <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">
          <ClipboardList size={14} /> {filteredReports.length} résultat(s)
        </span>
      </div>

      {currentError ? (
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          {currentError}
        </p>
      ) : isLoading ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Chargement des signalements…
        </p>
      ) : filteredReports.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredReports.map((report) => {
            const isRejected =
              report.status === "rejeté" || report.status === "refusé";
            const categoryLabel = relationLabel(report.categorie, categoryNames);
            const communeLabel = relationLabel(report.commune, communeNames);

            return (
              <article
                key={report.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-green-200 hover:shadow-lg"
              >
                <div className="h-1 w-full bg-gradient-to-r from-green-700 via-emerald-400 to-transparent" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                      {report.status || "À traiter"}
                    </span>
                    <span className="text-right text-[11px] text-slate-400">
                      {report.creer_le ? formatDateFr(report.creer_le) : ""}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 group-hover:text-green-800">
                    {report.lieu || "Signalement"}
                  </h3>
                  <p className="mt-2 line-clamp-4 flex-1 text-sm leading-6 text-slate-600">
                    {report.description || "Aucune description disponible."}
                  </p>
                  <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <MapPin size={14} className="shrink-0 text-green-700" />
                    <span className="truncate">
                      {categoryLabel} · {communeLabel}
                    </span>
                  </p>
                  {isRejected && (
                    <p className="mt-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-800">
                      <span className="font-bold">Motif du rejet : </span>
                      {report.motif || report.commentaire || "Non renseigné"}
                    </p>
                  )}
                  <Link
                    to={`/signalements/${report.id}`}
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 px-4 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-50"
                  >
                    Voir le détail <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          {reports.length
            ? "Aucun signalement ne correspond à ces filtres."
            : viewMode === "votes"
              ? "Vous n’avez pas encore voté pour un signalement."
              : "Aucun signalement jugé abusif n’est disponible."}
        </p>
      )}
      {!currentError && !isLoading && currentPagination.totalPages > 1 && (
        <PaginationControls
          pagination={currentPagination}
          onPageChange={setPage}
          loading={isLoading}
        />
      )}
    </main>
  );
};

export default MyVotes;
