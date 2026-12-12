import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  MapPin,
  MapPinned,
  RefreshCw,
  Search,
  Tags,
} from "lucide-react";
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L, { type LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Link } from "react-router";
import { formatDateFr } from "../services/formatdate";
import SignReadApi from "../features/signalemments/services/read.api";
import ListCategorie from "../features/categorie/services/service.cat";
import ListCommune from "../features/communes/services/service.commune";
import type { TypeOSigna } from "../features/signalemments/schemas/create.schema";
import type { CategrieType } from "../features/categorie/types/read.type";
import type { CommuneType } from "../features/communes/types";
import { fetchAllPages, readDataArray } from "../services/pagination";
import { CAMEROON_BOUNDS } from "../services/geo";

type Relation =
  | string
  | { id?: string; nom?: string; nom_ville?: string }
  | null
  | undefined;

type DashboardReport = Omit<TypeOSigna, "commune" | "categorie"> & {
  id?: string;
  commune?: Relation;
  categorie?: Relation;
};

const CAMEROON_CENTER: LatLngExpression = [7.3697, 12.3547];

const relationId = (value: Relation) => {
  if (typeof value === "string") return value;
  return value?.id ?? "";
};

const normalized = (value: string) =>
  value
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("_", " ")
    .trim();

const relationName = (
  value: Relation,
  options: Array<{ id: string; nom: string }>,
) => {
  const id = relationId(value);
  const option = options.find((item) => item.id === id);
  if (typeof value === "object" && value) {
    return value.nom ?? value.nom_ville ?? option?.nom ?? (id || "Non renseigné");
  }
  return option?.nom ?? (value || "Non renseigné");
};

const getPosition = (report: DashboardReport): [number, number] | undefined => {
  if (
    report.latitude === undefined ||
    report.latitude === "" ||
    report.longitude === undefined ||
    report.longitude === ""
  ) {
    return undefined;
  }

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

const statusGroup = (status?: string) => {
  const value = normalized(status ?? "");
  if (value.includes("resol") || value.includes("termin") || value.includes("clos")) {
    return "Résolus";
  }
  if (value.includes("cours") || value.includes("traitement")) {
    return "En cours";
  }
  if (value.includes("refus")) {
    return "Refusés";
  }
  if (
    value.includes("recu") ||
    value.includes("nouveau") ||
    value.includes("attente") ||
    value.includes("traiter")
  ) {
    return "À traiter";
  }
  return status || "Non renseigné";
};

const timestamp = (date?: string) => {
  const value = date ? new Date(date).getTime() : 0;
  return Number.isFinite(value) ? value : 0;
};

const reportImageUrl = (image?: string) => image?.trim() || undefined;

const MapAutoFit = ({ positions }: { positions: [number, number][] }) => {
  const map = useMap();

  useEffect(() => {
    if (positions.length === 0) {
      map.setView(CAMEROON_CENTER, 6);
      return;
    }

    if (positions.length === 1) {
      map.setView(positions[0], 13);
      return;
    }

    map.fitBounds(L.latLngBounds(positions), {
      padding: [40, 40],
      maxZoom: 13,
    });
  }, [map, positions]);

  return null;
};

const Home = () => {
  const [reports, setReports] = useState<DashboardReport[]>([]);
  const [communes, setCommunes] = useState<CommuneType[]>([]);
  const [categories, setCategories] = useState<CategrieType[]>([]);
  const [selectedCommune, setSelectedCommune] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const [reportData, communeData, categoryData] = await Promise.all([
          fetchAllPages<DashboardReport>(
            (page, limit) => SignReadApi(page, limit),
            readDataArray,
            "Impossible de charger tous les signalements.",
          ),
          ListCommune(),
          ListCategorie(),
        ]);

        if (
          !Array.isArray(communeData) ||
          !Array.isArray(categoryData)
        ) {
          throw new Error("Les données du tableau de bord sont invalides.");
        }

        if (active) {
          setReports(reportData);
          setCommunes(communeData as CommuneType[]);
          setCategories(categoryData as CategrieType[]);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Une erreur est survenue pendant le chargement du tableau de bord.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const communeOptions = useMemo(
    () => communes.map(({ id, nom }) => ({ id, nom })),
    [communes],
  );
  const categoryOptions = useMemo(
    () => categories.map(({ id, nom }) => ({ id, nom })),
    [categories],
  );

  const communeStats = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    reports.forEach((report) => {
      const name = relationName(report.commune, communeOptions);
      if (name === "Non renseigné") return;
      const key = normalized(name);
      const entry = counts.get(key) ?? { name, count: 0 };
      entry.count += 1;
      counts.set(key, entry);
    });
    return [...counts.values()].sort((a, b) => b.count - a.count);
  }, [communeOptions, reports]);

  const categoryStats = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    categoryOptions.forEach(({ id, nom }) => {
      counts.set(id, { name: nom, count: 0 });
    });
    reports.forEach((report) => {
      const name = relationName(report.categorie, categoryOptions);
      const option = categoryOptions.find(
        (item) =>
          item.id === relationId(report.categorie) ||
          normalized(item.nom) === normalized(name),
      );
      const key = option?.id || relationId(report.categorie) || normalized(name);
      const entry = counts.get(key) ?? { name, count: 0 };
      entry.count += 1;
      counts.set(key, entry);
    });
    return [...counts.values()].sort((a, b) => b.count - a.count);
  }, [categoryOptions, reports]);

  const statusStats = useMemo(() => {
    const counts = new Map<string, number>();
    reports.forEach((report) => {
      const group = statusGroup(report.status);
      counts.set(group, (counts.get(group) ?? 0) + 1);
    });
    const groups = ["À traiter", "En cours", "Résolus", "Refusés"].map((name) => ({
      name,
      count: counts.get(name) ?? 0,
    }));
    const knownCount = groups.reduce((total, group) => total + group.count, 0);
    return [...groups, { name: "Autres statuts", count: reports.length - knownCount }];
  }, [reports]);

  const recentReports = useMemo(
    () =>
      [...reports]
        .sort((a, b) => timestamp(b.creer_le) - timestamp(a.creer_le))
        .slice(0, 5),
    [reports],
  );

  const filteredReports = useMemo(
    () =>
      reports.filter((report) => {
        if (selectedCommune) {
          const option = communeOptions.find(
            (item) => item.id === selectedCommune,
          );
          const reportId = relationId(report.commune);
          const reportName = relationName(report.commune, communeOptions);
          if (
            reportId !== selectedCommune &&
            normalized(reportName) !== normalized(option?.nom ?? "")
          ) {
            return false;
          }
        }
        if (selectedCategory) {
          const option = categoryOptions.find(
            (item) => item.id === selectedCategory,
          );
          const reportId = relationId(report.categorie);
          const reportName = relationName(report.categorie, categoryOptions);
          if (
            reportId !== selectedCategory &&
            normalized(reportName) !== normalized(option?.nom ?? "")
          ) {
            return false;
          }
        }
        return true;
      }),
    [
      categoryOptions,
      communeOptions,
      reports,
      selectedCategory,
      selectedCommune,
    ],
  );

  const positionedReports = useMemo(
    () =>
      filteredReports.flatMap((report) => {
        const position = getPosition(report);
        return position ? [{ report, position }] : [];
      }),
    [filteredReports],
  );
  const mapPositions = useMemo(
    () => positionedReports.map(({ position }) => position),
    [positionedReports],
  );
  const unpositionedReportCount =
    filteredReports.length - positionedReports.length;
  const selectedCommuneName =
    communeOptions.find(({ id }) => id === selectedCommune)?.nom;
  const selectedCategoryName =
    categoryOptions.find(({ id }) => id === selectedCategory)?.nom;

  const stats = [
    {
      label: "Signalements publiés",
      value: reports.length,
      icon: ClipboardList,
      color: "bg-green-50 text-green-700",
    },
    {
      label: "En cours de traitement",
      value: statusStats.find(({ name }) => name === "En cours")?.count ?? 0,
      icon: Activity,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Signalements résolus",
      value: statusStats.find(({ name }) => name === "Résolus")?.count ?? 0,
      icon: CheckCircle2,
      color: "bg-sky-50 text-sky-700",
    },
    {
      label: "Communes concernées",
      value: communeStats.filter(({ name }) => name !== "Non renseigné").length,
      icon: Building2,
      color: "bg-violet-50 text-violet-700",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pb-14 pt-24 sm:px-6 lg:px-10">
      <header className="relative mb-7 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0b211b] via-[#103e2b] to-[#116534] px-6 py-8 text-white shadow-xl sm:px-10 sm:py-10">
        <div className="absolute -right-16 -top-32 h-80 w-80 rounded-full border-[38px] border-white/[0.06]" />
        <div className="absolute -bottom-28 right-[24%] h-64 w-64 rounded-full bg-green-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-green-100">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.9)]" />
              Observatoire citoyen
            </p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              Votre ville,{" "}
              <span className="text-emerald-300">vue du terrain.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-green-50/80 sm:text-base">
              Explorez les signalements, suivez leur évolution et repérez les
              priorités de chaque commune sur une carte interactive.
            </p>
          </div>
          <div className="flex flex-col gap-3 min-[420px]:flex-row">
            <Link
              to="/Login"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#116534] shadow-lg transition hover:-translate-y-0.5 hover:bg-green-50"
            >
              Faire un signalement <ArrowRight size={17} />
            </Link>
            <Link
              to="/aide"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              En savoir plus
            </Link>
          </div>
        </div>
      </header>

      <section
        aria-label="Statistiques générales"
        className="mb-8 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map(({ label, value, icon: Icon, color }) => (
          <article
            key={label}
            className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
          >
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${color}`}>
              <Icon size={21} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-black tracking-tight text-slate-900">
                {loading ? "—" : value.toLocaleString("fr-FR")}
              </p>
            </div>
          </article>
        ))}
      </section>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-800"
        >
          {error}
        </div>
      )}

      <section className="mb-8 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-green-800">
                <MapPinned size={15} /> Cartographie citoyenne
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                Signalements sur la carte
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="home-commune-filter">
                Filtrer par commune
              </label>
              <select
                id="home-commune-filter"
                value={selectedCommune}
                onChange={(event) => setSelectedCommune(event.target.value)}
                className="min-w-36 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
              >
                <option value="">Toutes les communes</option>
                {communeOptions.map(({ id, nom }) => (
                  <option key={id} value={id}>
                    {nom}
                  </option>
                ))}
              </select>
              <label className="sr-only" htmlFor="home-category-filter">
                Filtrer par catégorie
              </label>
              <select
                id="home-category-filter"
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                className="min-w-36 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
              >
                <option value="">Toutes les catégories</option>
                {categoryOptions.map(({ id, nom }) => (
                  <option key={id} value={id}>
                    {nom}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="relative">
            <MapContainer
              center={CAMEROON_CENTER}
              zoom={6}
              minZoom={5}
              dragging
              scrollWheelZoom
              className="leaflet-map h-[420px] w-full cursor-grab bg-[#e8f5e9] active:cursor-grabbing sm:h-[560px]"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapAutoFit positions={mapPositions} />
              {positionedReports.map(({ report, position }, index) => (
                <CircleMarker
                  key={report.id ?? `${position[0]}-${position[1]}-${index}`}
                  center={position}
                  radius={8}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 2,
                    fillColor: "#16834a",
                    fillOpacity: 0.9,
                  }}
                >
                  <Popup>
                    <div className="min-w-48">
                      <p className="font-bold text-slate-900">
                        Lieu : {report.lieu || "Non renseigné"}
                      </p>
                      {report.image && (
                        <img
                          src={reportImageUrl(report.image)}
                          alt={`Photo du signalement ${report.lieu || ""}`}
                          loading="lazy"
                          className="mt-2 h-20 w-32 rounded-lg object-cover"
                        />
                      )}
                      <p className="mt-1 text-xs text-slate-600">
                        {report.description}
                      </p>
                      <div className="mt-2 space-y-1 text-xs text-slate-500">
                        <p>
                          {relationName(report.commune, communeOptions)}
                          {" · "}
                          {relationName(report.categorie, categoryOptions)}
                        </p>
                        <p>{statusGroup(report.status)}</p>
                      </div>
                      {report.id && (
                        <Link
                          to={`/signalements/${report.id}`}
                          className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-green-800 hover:text-green-950"
                        >
                          Voir le détail <ArrowRight size={13} />
                        </Link>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
            <div className="absolute left-3 top-3 z-[500] rounded-xl border border-white/80 bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow-md backdrop-blur">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <RefreshCw size={13} className="animate-spin text-green-700" />
                  Chargement…
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <MapPin size={14} className="text-green-700" />
                  {positionedReports.length} point(s) affiché(s)
                </span>
              )}
            </div>
          </div>
          <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            Glissez la carte avec la souris pour explorer les signalements hors
            de la zone visible.
          </p>
          <section
            aria-label="Liste des signalements affichés sur la carte"
            className="border-t border-slate-100 px-5 py-4 sm:px-6"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-800">
                Signalements sur la carte
              </h3>
              <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-800">
                {positionedReports.length}
              </span>
            </div>
            {unpositionedReportCount > 0 && (
              <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {unpositionedReportCount} signalement(s) non affiché(s) :
                coordonnées absentes ou hors de la zone du Cameroun.
              </p>
            )}
            {loading ? (
              <p role="status" className="text-xs text-slate-500">
                Chargement des signalements…
              </p>
            ) : positionedReports.length ? (
              <ul className="map-reports-scroll max-h-72 space-y-2 overflow-y-auto pr-2">
                {positionedReports.map(({ report, position }, index) => (
                  <li
                    key={report.id ?? `${position[0]}-${position[1]}-${index}`}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5"
                  >
                    <span className="flex items-start gap-2">
                      <MapPin
                        size={15}
                        className="mt-0.5 shrink-0 text-green-700"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-bold text-slate-800">
                          {report.id ? (
                            <Link
                              to={`/signalements/${report.id}`}
                              className="rounded outline-none transition hover:text-green-800 focus-visible:ring-2 focus-visible:ring-green-600"
                            >
                              {report.lieu || "Lieu non renseigné"}
                            </Link>
                          ) : (
                            report.lieu || "Lieu non renseigné"
                          )}
                        </span>
                        <span className="mt-1 line-clamp-2 block text-xs text-slate-500">
                          {report.description || "Aucune description"}
                        </span>
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">
                Aucun signalement géolocalisé ne correspond aux filtres choisis.
              </p>
            )}
          </section>
        </article>

        <aside className="flex flex-col gap-5">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  <Search size={14} className="text-green-700" /> Filtres actifs
                </p>
                <h2 className="mt-1 font-extrabold text-slate-900">
                  Vue de la carte
                </h2>
              </div>
              {(selectedCommune || selectedCategory) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCommune("");
                    setSelectedCategory("");
                  }}
                  className="text-xs font-bold text-green-800 hover:underline"
                >
                  Réinitialiser
                </button>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-xs">
                <span className="text-slate-500">Commune</span>
                <span className="max-w-[65%] truncate font-bold text-slate-800">
                  {selectedCommuneName ?? "Toutes"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-xs">
                <span className="text-slate-500">Catégorie</span>
                <span className="max-w-[65%] truncate font-bold text-slate-800">
                  {selectedCategoryName ?? "Toutes"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-green-50 px-3 py-2.5 text-xs">
                <span className="font-medium text-green-800">
                  Signalements correspondants
                </span>
                <span className="font-black text-green-900">
                  {filteredReports.length}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  <Tags size={14} className="text-green-700" /> Répartition
                </p>
                <h2 className="mt-1 font-extrabold text-slate-900">
                  Par catégorie
                </h2>
              </div>
            </div>
            {loading ? (
              <p className="text-sm text-slate-500">Chargement…</p>
            ) : categoryStats.length ? (
              <div className="space-y-4">
                {categoryStats.slice(0, 5).map(({ name, count }) => (
                  <div key={name}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-semibold text-slate-700">
                        {name}
                      </span>
                      <span className="shrink-0 font-bold text-slate-900">
                        {count}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green-700 to-emerald-400 transition-all duration-500"
                        style={{
                          width: `${reports.length ? (count / reports.length) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Aucune catégorie disponible.</p>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                  <RefreshCw size={14} className="text-green-700" /> Activité
                </p>
                <h2 className="mt-1 font-extrabold text-slate-900">
                  Signalements récents
                </h2>
              </div>
              <Link
                to="/signalements"
                aria-label="Voir tous les signalements"
                className="rounded-lg p-2 text-green-800 transition hover:bg-green-50"
              >
                <ArrowRight size={17} />
              </Link>
            </div>
            {loading ? (
              <p className="text-sm text-slate-500">Chargement…</p>
            ) : recentReports.length ? (
              <ul className="space-y-3">
                {recentReports.map((report, index) => (
                  <li
                    key={report.id ?? `${report.lieu}-${index}`}
                    className="border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                  >
                    {report.id ? (
                      <Link
                        to={`/signalements/${report.id}`}
                        className="block rounded-lg outline-none transition hover:bg-green-50/70 focus-visible:ring-2 focus-visible:ring-green-600"
                      >
                        <span className="block truncate text-sm font-bold text-slate-800">
                          {report.lieu || "Signalement"}
                        </span>
                        <span className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span className="truncate">
                            {relationName(report.commune, communeOptions)}
                          </span>
                          <span className="shrink-0">
                            {report.creer_le
                              ? formatDateFr(report.creer_le)
                              : "Date inconnue"}
                          </span>
                        </span>
                      </Link>
                    ) : (
                      <div>
                        <span className="block truncate text-sm font-bold text-slate-800">
                          {report.lieu || "Signalement"}
                        </span>
                        <span className="mt-1 text-[11px] text-slate-500">
                          {report.creer_le
                            ? formatDateFr(report.creer_le)
                            : "Date inconnue"}
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">
                Aucun signalement publié pour le moment.
              </p>
            )}
          </section>
        </aside>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                <Building2 size={14} className="text-green-700" /> Priorités locales
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                Les 5 communes les plus signalées
              </h2>
            </div>
            <MapPin className="hidden text-green-700 sm:block" size={20} />
          </div>
          {loading ? (
            <p className="text-sm text-slate-500">Calcul des statistiques…</p>
          ) : communeStats.length ? (
            <div className="space-y-4">
              {communeStats.slice(0, 5).map(({ name, count }, index) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-green-50 text-xs font-black text-green-800">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-bold text-slate-700">
                        {name}
                      </span>
                      <span className="shrink-0 font-extrabold text-slate-900">
                        {count}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#116534] to-emerald-400"
                        style={{
                          width: `${communeStats[0]?.count ? (count / communeStats[0].count) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Aucune statistique par commune n’est disponible.
            </p>
          )}
        </article>

        <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
              <Activity size={14} className="text-green-700" /> Suivi opérationnel
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900">
              État de traitement
            </h2>
          </div>
          {loading ? (
            <p className="text-sm text-slate-500">Calcul des statistiques…</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {statusStats.map(({ name, count }) => (
                <div
                  key={name}
                  className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
                >
                  <p className="text-xs font-semibold text-slate-500">{name}</p>
                  <p className="mt-2 text-2xl font-black text-slate-900">
                    {count.toLocaleString("fr-FR")}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {reports.length
                      ? `${Math.round((count / reports.length) * 100)} % du total`
                      : "Aucun signalement"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      {loading && (
        <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm font-medium text-slate-600">
          <RefreshCw size={17} className="animate-spin text-green-700" />
          Chargement des statistiques et de la carte…
        </div>
      )}
    </main>
  );
};

export default Home;
