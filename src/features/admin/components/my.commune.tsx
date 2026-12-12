import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ArrowUpRight,
  ClipboardList,
  MapPin,
  MapPinned,
  RefreshCw,
  Tags,
} from "lucide-react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L, { type LatLngExpression } from "leaflet";
import CurrentUser from "../../auth/services/me.service";
import type { UseType } from "../../auth/schemas/userType";
import ApiComId from "../../communes/services/service.comune.id";
import ListCategorie from "../../categorie/services/service.cat";
import type { CategrieType } from "../../categorie/types/read.type";
import { SignReadByCommune } from "../../signalemments/services/read.api";
import type { TypeOSigna } from "../../signalemments/schemas/create.schema";
import { formatDateFr } from "../../../services/formatdate";
import { CAMEROON_BOUNDS } from "../../../services/geo";
import PaginationControls from "../../../components/PaginationControls";
import {
  DEFAULT_PAGE_SIZE,
  fetchAllPages,
  INITIAL_PAGINATION,
  readDataArray,
  readPaginationMetadata,
  type PaginationMetadata,
} from "../../../services/pagination";

type Report = TypeOSigna & { id: string };
type CommuneDetails = Record<string, unknown> & { id?: string; nom?: string };

const CAMEROON_CENTER: LatLngExpression = [7.3697, 12.3547];

const relationId = (value: unknown) => {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "string" ? id : "";
  }
  return "";
};

const coordinates = (report: Report): [number, number] | undefined => {
  const latitude = Number(report.latitude);
  const longitude = Number(report.longitude);
  return Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= CAMEROON_BOUNDS[0][0] &&
    latitude <= CAMEROON_BOUNDS[1][0] &&
    longitude >= CAMEROON_BOUNDS[0][1] &&
    longitude <= CAMEROON_BOUNDS[1][1]
    ? [latitude, longitude]
    : undefined;
};

const valueLabel = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const reportImageUrl = (image?: string) => image?.trim() || undefined;

const isDateField = (key: string) =>
  /(date|cre[eé]|created|updated|modified|modif|_at$|_le$)/i.test(key);

const MapAutoFit = ({ positions }: { positions: [number, number][] }) => {
  const map = useMap();

  useEffect(() => {
    if (positions.length === 0) return;

    const bounds = L.latLngBounds(positions);
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
  }, [map, positions]);

  return null;
};

const MyCommune = () => {
  const [commune, setCommune] = useState<CommuneDetails>();
  const [communeId, setCommuneId] = useState("");
  const [reports, setReports] = useState<Report[]>([]);
  const [pageReports, setPageReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<CategrieType[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] =
    useState<PaginationMetadata>(INITIAL_PAGINATION);

  useEffect(() => {
    const loadCommune = async () => {
      try {
        setError("");
        const userResponse = await CurrentUser();
        if (!userResponse.ok) {
          throw new Error("Impossible de récupérer votre profil administrateur.");
        }

        const userResult: { user?: UseType } = await userResponse.json();
        const user = userResult.user;
        const communeId =
          user?.communeId ?? relationId(user?.commune);
        if (!communeId) {
          throw new Error("Aucune commune n’est associée à ce compte administrateur.");
        }

        setCommuneId(communeId);
        const [allReports, communeResponse, categoryData] =
          await Promise.all([
            fetchAllPages<Report>(
              (requestedPage, limit) =>
                SignReadByCommune(communeId, requestedPage, limit),
              readDataArray,
              "Impossible de charger tous les signalements de la commune.",
            ),
            ApiComId(communeId),
            ListCategorie(),
          ]);

        if (!communeResponse.ok) {
          throw new Error("Impossible de charger les données de la commune.");
        }

        const communeResult = await communeResponse.json();
        const communeData = communeResult.data;
        if (!communeData || typeof communeData !== "object") {
          throw new Error("Les informations de cette commune sont indisponibles.");
        }

        setCommune(communeData as CommuneDetails);
        setReports(allReports);
        setCategories(Array.isArray(categoryData) ? categoryData : []);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Une erreur est survenue lors du chargement de la commune.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadCommune();
  }, []);

  useEffect(() => {
    if (!communeId) return;

    let active = true;
    const loadPage = async () => {
      setPageLoading(true);
      setPageError("");
      try {
        const response = await SignReadByCommune(
          communeId,
          page,
          DEFAULT_PAGE_SIZE,
        );
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Impossible de charger les signalements.");
        }
        const pageMetadata = readPaginationMetadata(result.pagination);
        if (!Array.isArray(result.data) || !pageMetadata) {
          throw new Error("La liste paginée des signalements est invalide.");
        }
        if (active) {
          setPageReports(result.data);
          setPagination(pageMetadata);
        }
      } catch (loadError) {
        if (active) {
          setPageError(
            loadError instanceof Error
              ? loadError.message
              : "Impossible de charger les signalements.",
          );
        }
      } finally {
        if (active) setPageLoading(false);
      }
    };

    void loadPage();
    return () => {
      active = false;
    };
  }, [communeId, page]);

  const categoryCounts = useMemo(() => {
    const names = new Map(
      categories.map((category) => [category.id, category.nom]),
    );
    return reports.reduce<Record<string, number>>((counts, report) => {
      const categoryId = relationId(report.categorie);
      const name =
        names.get(categoryId) ??
        (typeof report.categorie === "string" ? report.categorie : "Autre");
      counts[name] = (counts[name] ?? 0) + 1;
      return counts;
    }, {});
  }, [categories, reports]);
  const categorySummaries = useMemo(() => {
    const summaries = categories.map(
      (category) =>
        [category.nom, categoryCounts[category.nom] ?? 0] as [string, number],
    );
    const knownNames = new Set(summaries.map(([name]) => name));
    return [
      ...summaries,
      ...Object.entries(categoryCounts).filter(([name]) => !knownNames.has(name)),
    ];
  }, [categories, categoryCounts]);

  const positionedReports = useMemo(
    () =>
      reports.flatMap((report) => {
        const position = coordinates(report);
        return position ? [{ report, position }] : [];
      }),
    [reports],
  );
  const mapPositions = useMemo(
    () => positionedReports.map(({ position }) => position),
    [positionedReports],
  );
  const mapCenter: LatLngExpression = mapPositions[0] ?? CAMEROON_CENTER;

  if (loading) {
    return (
      <div className="flex min-h-96 w-full items-center justify-center">
        <RefreshCw className="mr-3 h-5 w-5 animate-spin text-green-700" />
        <span className="text-sm font-medium text-slate-600">
          Chargement des données de votre commune…
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="w-full rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
      >
        {error}
      </div>
    );
  }

  return (
    <div className="w-full space-y-8">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#123c2a] to-[#116534] p-7 text-white shadow-xl sm:p-10">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
              <MapPinned size={15} /> Espace d’administration
            </p>
            <h1 className="text-3xl font-black sm:text-4xl">
              Ma commune{commune?.nom ? ` · ${commune.nom}` : ""}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-green-50/80">
              Consultez les informations communales, les signalements reçus et
              leur répartition géographique.
            </p>
          </div>
          <Link
            to="/signalements"
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#116534] transition hover:bg-green-50"
          >
            Liste publique <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <ClipboardList size={17} className="text-green-700" />
            Total des signalements
          </p>
          <p className="mt-3 text-3xl font-black text-slate-900">
            {reports.length}
          </p>
        </div>
        {categorySummaries.length ? (
          categorySummaries.map(([name, count]) => (
            <div
              key={name}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                <Tags size={17} className="text-green-700" />
                {name}
              </p>
              <p className="mt-3 text-3xl font-black text-slate-900">
                {count}
              </p>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
            Aucun signalement par catégorie pour le moment.
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-xl font-bold text-slate-900">
            Informations de la commune
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Données enregistrées dans le service communal.
          </p>
        </div>
        <dl className="grid gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(commune ?? {})
            .filter(([key]) => key.toLowerCase() !== "id")
            .map(([key, value]) => (
            <div key={key} className="bg-white px-6 py-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {key.replaceAll("_", " ")}
              </dt>
              <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
                {isDateField(key) &&
                (typeof value === "string" ||
                  typeof value === "number" ||
                  value instanceof Date)
                  ? formatDateFr(value)
                  : valueLabel(value)}
              </dd>
            </div>
            ))}
        </dl>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Carte des signalements
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {positionedReports.length} signalement(s) avec coordonnées
              cartographiables sur {reports.length}.
            </p>
          </div>
          <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <MapPin size={15} className="text-green-700" /> OpenStreetMap
          </span>
        </div>
        <div className="relative h-[420px] w-full">
          <MapContainer
            center={mapCenter}
            zoom={6}
            minZoom={6}
            maxZoom={19}
            dragging
            zoomControl
            scrollWheelZoom={false}
            doubleClickZoom={false}
            touchZoom={false}
            boxZoom={false}
            keyboard={false}
            className="leaflet-map h-full w-full cursor-grab active:cursor-grabbing"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapAutoFit positions={mapPositions} />
            {positionedReports.map(({ report, position }) => (
              <Marker key={report.id} position={position}>
                <Popup>
                  <strong>Lieu : {report.lieu || "Non renseigné"}</strong>
                  {report.image && (
                    <img
                      src={reportImageUrl(report.image)}
                      alt={`Photo du signalement ${report.lieu || ""}`}
                      loading="lazy"
                      className="mt-2 h-20 w-32 rounded-lg object-cover"
                    />
                  )}
                  <br />
                  {report.description}
                  <br />
                  {report.creer_le ? formatDateFr(report.creer_le) : ""}
                  <br />
                  <Link to={`/admin/sign/${report.id}`}>Voir le détail</Link>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
          {!positionedReports.length && (
            <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center">
              <p className="rounded-xl border border-slate-200 bg-white/95 px-4 py-3 text-center text-sm text-slate-600 shadow-md">
                Aucun signalement de cette commune ne dispose de coordonnées
                GPS.
              </p>
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Signalements de la commune
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Quatre fiches par ligne sur grand écran, avec accès aux détails et
              à la mise à jour du statut.
            </p>
          </div>
          <span className="text-sm font-semibold text-green-800">
            {pagination.total} résultat(s)
          </span>
        </div>
        {pageError ? (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {pageError}
          </p>
        ) : pageLoading ? (
          <p role="status" className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Chargement des signalements…
          </p>
        ) : pageReports.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pageReports.map((report) => (
              <article
                key={report.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-green-200 hover:shadow-lg"
              >
                <div className="h-1 w-full bg-gradient-to-r from-green-700 via-emerald-400 to-transparent" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                      {categories.find(
                        (category) =>
                          category.id === relationId(report.categorie),
                      )?.nom ??
                        (typeof report.categorie === "string"
                          ? report.categorie
                          : "Autre")}
                    </span>
                    <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      {report.status || "À traiter"}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">{report.lieu}</h3>
                  <p className="mt-2 line-clamp-4 flex-1 text-sm leading-6 text-slate-600">
                    {report.description}
                  </p>
                  <p className="mt-4 text-xs text-slate-400">
                    {report.creer_le ? formatDateFr(report.creer_le) : ""}
                  </p>
                  <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                    <Link
                      to={`/admin/sign/${report.id}`}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      Voir le détail
                    </Link>
                    <Link
                      to={`/admin/sign/${report.id}/status`}
                      className="rounded-lg bg-[#116534] px-3 py-2 text-center text-xs font-bold text-white transition hover:bg-green-800"
                    >
                      Modifier le statut
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            Aucun signalement n’a encore été publié pour cette commune.
          </p>
        )}
        {!pageError && !pageLoading && pagination.totalPages > 1 && (
          <PaginationControls
            pagination={pagination}
            onPageChange={setPage}
            loading={pageLoading}
          />
        )}
      </section>
    </div>
  );
};

export default MyCommune;
