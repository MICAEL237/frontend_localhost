import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  ClipboardList,
  Filter,
  MapPin,
  RotateCcw,
  Search,
} from "lucide-react";
import SignReadApi from "../services/read.api";
import type { TypeOSigna } from "../schemas/create.schema";
import { formatDateFr } from "../../../services/formatdate";
import VoteButtons from "../../votes/components/vote.buttons";
import ListCategorie from "../../categorie/services/service.cat";
import ListCommune from "../../communes/services/service.commune";
import type { CategrieType } from "../../categorie/types/read.type";
import type { CommuneType } from "../../communes/types";
import PaginationControls from "../../../components/PaginationControls";
import {
  DEFAULT_PAGE_SIZE,
  INITIAL_PAGINATION,
  readPaginationMetadata,
  type PaginationMetadata,
} from "../../../services/pagination";

type Report = TypeOSigna & { id: string; user?: string };

const PublicSignals = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<CategrieType[]>([]);
  const [communes, setCommunes] = useState<CommuneType[]>([]);
  const [error, setError] = useState("");
  const [filtersError, setFiltersError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] =
    useState<PaginationMetadata>(INITIAL_PAGINATION);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCommune, setSelectedCommune] = useState("");

  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await SignReadApi(page, DEFAULT_PAGE_SIZE);
        if (!response.ok) {
          throw new Error("Impossible de charger la liste des signalements.");
        }
        const result = await response.json();
        const allReports: Report[] = Array.isArray(result.data)
          ? result.data
          : [];
        const pageMetadata = readPaginationMetadata(result.pagination);
        if (!pageMetadata) {
          throw new Error("Les informations de pagination sont invalides.");
        }
        setPagination(pageMetadata);
        setReports(
          allReports.sort(
            (a, b) =>
              new Date(b.creer_le).getTime() - new Date(a.creer_le).getTime(),
          ),
        );
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Une erreur est survenue lors du chargement des signalements.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, [page]);

  useEffect(() => {
    let active = true;

    const loadFilterOptions = async () => {
      try {
        const [categoryOptions, communeOptions] = await Promise.all([
          ListCategorie(),
          ListCommune(),
        ]);
        if (!Array.isArray(categoryOptions) || !Array.isArray(communeOptions)) {
          throw new Error("Les options de filtre reçues sont invalides.");
        }
        if (active) {
          setCategories(categoryOptions);
          setCommunes(communeOptions);
        }
      } catch (loadError) {
        if (active) {
          setFiltersError(
            loadError instanceof Error
              ? loadError.message
              : "Impossible de charger les catégories et les communes.",
          );
        }
      }
    };

    void loadFilterOptions();
    return () => {
      active = false;
    };
  }, []);

  const statuses = Array.from(
    new Set(reports.map((report) => report.status || "À traiter")),
  );
  const filteredReports = reports.filter(
    (report) =>
      (!selectedStatus ||
        (report.status || "À traiter") === selectedStatus) &&
      (!selectedCategory || report.categorie === selectedCategory) &&
      (!selectedCommune || report.commune === selectedCommune),
  );

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 pb-14 pt-28 sm:px-6 lg:px-10">
      <header className="relative mb-9 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#123c2a] to-[#116534] p-7 text-white shadow-xl sm:p-10">
        <div className="absolute -right-8 -top-24 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="relative">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
            <Search size={14} /> Transparence citoyenne
          </p>
          <h1 className="text-3xl font-black sm:text-4xl">
            Tous les signalements
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-green-50/80">
            Retrouvez les signalements publiés dans l’application et consultez
            les informations de chaque situation.
          </p>
        </div>
      </header>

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
        {filtersError && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {filtersError}
          </p>
        )}
      </section>

      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">
          Liste des signalements
        </h2>
        <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">
          <ClipboardList size={14} />
          {filteredReports.length} résultat(s)
        </span>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          {error}
        </p>
      ) : loading ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Chargement des signalements…
        </p>
      ) : filteredReports.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredReports.map((report) => (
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
                  {report.lieu}
                </h3>
                <p className="mt-2 line-clamp-4 flex-1 text-sm leading-6 text-slate-600">
                  {report.description}
                </p>
                <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <MapPin size={14} className="shrink-0 text-green-700" />
                  <span className="truncate">{report.categorie}</span>
                </p>
                <div className="mt-4">
                  <VoteButtons
                    signalementId={report.id}
                    ownerId={report.user}
                  />
                </div>
                <Link
                  to={`/signalements/${report.id}`}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 px-4 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-50"
                >
                  Voir le détail <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          {reports.length
            ? "Aucun signalement ne correspond à ces filtres."
            : "Aucun signalement n’est encore disponible."}
        </p>
      )}
      {!error && !loading && pagination.totalPages > 1 && (
        <PaginationControls
          pagination={pagination}
          onPageChange={setPage}
          loading={loading}
        />
      )}
    </main>
  );
};

export default PublicSignals;
