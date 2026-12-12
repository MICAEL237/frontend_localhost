import { useEffect, useState } from "react";
import { z } from "zod";
import { useParams } from "react-router";
import ApiSignId from "../services/signalement.id";
import ApiCatId from "../../categorie/services/cat.id";
import type { CategrieType } from "../../categorie/types/read.type";
import ApiComId from "../../communes/services/service.comune.id";
import { formatDateFr } from "../../../services/formatdate";
import VoteButtons from "../../votes/components/vote.buttons";
import { Image as ImageIcon, Video } from "lucide-react";

const mediaReferenceSchema = z.union([
  z.string(),
  z
    .object({
      url: z.string().optional(),
      src: z.string().optional(),
      path: z.string().optional(),
      location: z.string().optional(),
      type: z.string().optional(),
      mime: z.string().optional(),
      mimeType: z.string().optional(),
      mimetype: z.string().optional(),
    })
    .passthrough(),
]);
const mediaValueSchema = z
  .union([mediaReferenceSchema, z.array(mediaReferenceSchema)])
  .nullable()
  .optional();

const signalementDetailsSchema = z.object({
  id: z.string(),
  user: z.string().optional(),
  description: z.string(),
  lieu: z.string().nullable().optional(),
  categorie: z.string(),
  commune: z.string(),
  image: mediaValueSchema,
  images: mediaValueSchema,
  photos: mediaValueSchema,
  video: mediaValueSchema,
  media: mediaValueSchema,
  creer_le: z.string(),
  mod_lw: z.string(),
});

const categorySchema = z.object({
  id: z.string(),
  nom: z.string(),
});

const communeSchema = z.object({
  nom: z.string(),
  nom_ville: z.string(),
});

type SignalementDetails = z.infer<typeof signalementDetailsSchema>;
type CommuneDetails = z.infer<typeof communeSchema>;
type SignalementMedia = {
  url: string;
  kind: "image" | "video";
};
type DetailData = {
  signalement: SignalementDetails;
  category: CategrieType;
  commune: CommuneDetails;
};
type DetailLoadState =
  | { id: string; data: DetailData }
  | { id: string; error: string };

const readApiData = async (
  response: Response,
  failureMessage: string,
): Promise<unknown> => {
  if (!response.ok) {
    throw new Error(failureMessage);
  }

  const result: unknown = await response.json();
  if (
    typeof result !== "object" ||
    result === null ||
    !("data" in result) ||
    result.data === null
  ) {
    throw new Error(failureMessage);
  }

  return result.data;
};

const mediaUrl = (path: string) => path.trim();

const collectMedia = (
  value: unknown,
  fallbackKind?: SignalementMedia["kind"],
): SignalementMedia[] => {
  if (Array.isArray(value)) {
    return value.flatMap((item) => collectMedia(item, fallbackKind));
  }

  if (typeof value === "string") {
    const path = value.trim();
    if (!path) return [];
    const kind = /\.(mp4|mov|webm)(?:$|[?#])/i.test(path)
      ? "video"
      : fallbackKind ?? "image";
    return [{ url: mediaUrl(path), kind }];
  }

  if (typeof value !== "object" || value === null) {
    return [];
  }

  const record = value as Record<string, unknown>;
  const path = ["url", "src", "path", "location"].find(
    (key) => typeof record[key] === "string" && record[key],
  );
  if (path) {
    const reference = record[path] as string;
    const mimeType = [record.mimeType, record.mimetype, record.mime, record.type]
      .find((item): item is string => typeof item === "string")
      ?.toLowerCase();
    const kind =
      mimeType?.startsWith("video/") || mimeType === "video"
        ? "video"
        : mimeType?.startsWith("image/") || mimeType === "image"
          ? "image"
          : /\.(mp4|mov|webm)(?:$|[?#])/i.test(reference)
            ? "video"
            : fallbackKind ?? "image";
    return [{ url: mediaUrl(reference), kind }];
  }

  return [
    "data",
    "attributes",
    "items",
    "files",
    "image",
    "images",
    "photos",
    "video",
    "media",
  ].flatMap((key) => collectMedia(record[key], fallbackKind));
};

const getSignalementMedia = (
  signalement: SignalementDetails,
): SignalementMedia[] => {
  const sources: Array<[unknown, SignalementMedia["kind"] | undefined]> = [
    [signalement.image, "image"],
    [signalement.images, "image"],
    [signalement.photos, "image"],
    [signalement.media, undefined],
    [signalement.video, "video"],
  ];

  return sources
    .flatMap(([source, kind]) => collectMedia(source, kind))
    .filter(
      (media, index, allMedia) =>
        allMedia.findIndex((candidate) => candidate.url === media.url) === index,
    );
};

const SignIdComponent = () => {
  const { id } = useParams();
  const [loadState, setLoadState] = useState<DetailLoadState>();
  const currentState = loadState?.id === id ? loadState : undefined;
  const detail = currentState && "data" in currentState
    ? currentState.data
    : undefined;
  const detailError = currentState && "error" in currentState
    ? currentState.error
    : undefined;
  const signId = detail?.signalement;
  const signCat = detail?.category;
  const signCom = detail?.commune;
  const signalementMedia = signId ? getSignalementMedia(signId) : [];
  const photos = signalementMedia
    .filter((media) => media.kind === "image")
    .slice(0, 2);
  const video = signalementMedia.find((media) => media.kind === "video");

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;

    const loadDetails = async () => {
      try {
        const signalementPayload = await readApiData(
          await ApiSignId(id),
          "Impossible de charger ce signalement.",
        );
        const signalementResult =
          signalementDetailsSchema.safeParse(signalementPayload);
        if (!signalementResult.success) {
          throw new Error("Les informations du signalement sont invalides.");
        }

        const signalement = signalementResult.data;
        const [categoryResponse, communeResponse] = await Promise.all([
          ApiCatId(signalement.categorie),
          ApiComId(signalement.commune),
        ]);
        const [categoryPayload, communePayload] = await Promise.all([
          readApiData(categoryResponse, "Impossible de charger la catégorie."),
          readApiData(communeResponse, "Impossible de charger la commune."),
        ]);
        const categoryResult = categorySchema.safeParse(categoryPayload);
        const communeResult = communeSchema.safeParse(communePayload);

        if (!categoryResult.success || !communeResult.success) {
          throw new Error(
            "Les informations de catégorie ou de commune sont invalides.",
          );
        }

        if (active) {
          setLoadState({
            id,
            data: {
              signalement,
              category: categoryResult.data,
              commune: communeResult.data,
            },
          });
        }
      } catch (error) {
        if (active) {
          setLoadState({
            id,
            error:
              error instanceof Error
                ? error.message
                : "Impossible de charger les détails du signalement.",
          });
        }
      }
    };

    void loadDetails();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="relative isolate min-h-screen w-full overflow-hidden bg-[#f8faf9] px-4 pb-8 pt-6 md:px-8 md:pb-10 md:pt-12">

      {/* BACKGROUND IMMERSIF */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">

        <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-green-200/40 blur-[100px] motion-safe:animate-pulse" />

        <div className="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-emerald-200/30 blur-[120px] motion-safe:animate-pulse" />

        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-green-100/70 blur-[100px]" />

        <div className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "radial-gradient(#15803d 1px, transparent 1px)",
            backgroundSize: "25px 25px",
          }}
        />
      </div>

      {/* CONTENU PRINCIPAL */}
      <main className="relative mx-auto mt-6 w-full max-w-5xl animate-[fade-in_0.7s_ease-out] md:mt-12">
        {detailError && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {detailError}
          </p>
        )}

        {/* EN-TÊTE */}
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#15803d] shadow-[0_0_12px_#15803d]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#15803d]">
                QuartierAlerte · Espace citoyen
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight text-[#0f172a] sm:text-3xl">
              Détails du signalement
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Retrouvez toutes les informations relatives à votre signalement.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full border border-green-200/70 bg-white/80 px-4 py-2 shadow-sm backdrop-blur-xl">
            <svg
              className="h-4 w-4 text-[#15803d]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>

            <span className="text-xs font-semibold text-[#15803d]">
              Espace sécurisé
            </span>
          </div>
        </div>

        {/* CARTE PRINCIPALE */}
        <section className="group relative overflow-hidden rounded-[28px] border border-white/80 bg-white/80 shadow-[0_20px_70px_-25px_rgba(15,23,42,0.18)] backdrop-blur-2xl transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_85px_-25px_rgba(21,128,61,0.22)]">

          {/* ACCENT SUPÉRIEUR */}
          <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#15803d] via-emerald-300 to-[#15803d]" />

          {/* BANDEAU */}
          <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-green-50/90 via-white to-emerald-50/70 px-5 py-6 sm:px-8">

            <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[25px] border-green-100/40 transition-transform duration-700 group-hover:scale-125" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-center gap-4">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#15803d] text-white shadow-lg shadow-green-800/20 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110">

                  <svg
                    className="h-7 w-7"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                    <path d="M12 8v4" />
                    <path d="M12 16h.01" />
                  </svg>

                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#15803d]">
                    Signalement citoyen
                  </p>

                  <h2 className="mt-1 text-lg font-black text-[#0f172a] sm:text-xl">
                    Informations générales
                  </h2>
                </div>

              </div>

              {signCat?.nom && (
                <div className="w-fit rounded-xl border border-green-200 bg-white/80 px-4 py-2 shadow-sm backdrop-blur-md">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Catégorie
                  </span>

                  <p className="mt-0.5 text-sm font-bold text-[#15803d]">
                    {signCat.nom}
                  </p>
                </div>
              )}

            </div>
          </div>

          {/* CORPS DE LA CARTE */}
          <div className="grid grid-cols-1 gap-7 p-5 sm:p-8 lg:grid-cols-2 lg:gap-10">

            {/* COLONNE GAUCHE : MÉDIAS */}
            <div className="flex flex-col gap-4">

              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#0f172a]">
                  Photos et vidéo
                </h3>

                <span className="rounded-full bg-green-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#15803d]">
                  {photos.length} photo(s)
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[0, 1].map((index) => {
                  const photo = photos[index];
                  return (
                    <figure
                      key={`photo-${index + 1}`}
                      className="overflow-hidden rounded-2xl border border-green-100 bg-gradient-to-br from-green-50 to-slate-100 shadow-inner"
                    >
                      <figcaption className="flex items-center gap-2 border-b border-green-100 bg-white/80 px-3 py-2 text-xs font-bold text-slate-700">
                        <ImageIcon size={15} className="text-green-700" />
                        Photo {index + 1}
                      </figcaption>
                      {photo ? (
                        <a
                          href={photo.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block aspect-[4/3]"
                          aria-label={`Ouvrir la photo ${index + 1} dans un nouvel onglet`}
                        >
                          <img
                            src={photo.url}
                            alt={`Photo ${index + 1} du signalement`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </a>
                      ) : (
                        <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 text-slate-400">
                          <ImageIcon size={28} />
                          <span className="text-xs">Aucune photo jointe</span>
                        </div>
                      )}
                    </figure>
                  );
                })}

                <figure className="overflow-hidden rounded-2xl border border-green-100 bg-gradient-to-br from-green-50 to-slate-100 shadow-inner sm:col-span-2">
                  <figcaption className="flex items-center gap-2 border-b border-green-100 bg-white/80 px-3 py-2 text-xs font-bold text-slate-700">
                    <Video size={15} className="text-green-700" />
                    Vidéo
                  </figcaption>
                  {video ? (
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      className="aspect-video w-full bg-black"
                    >
                      <source src={video.url} />
                      Votre navigateur ne peut pas lire cette vidéo.
                    </video>
                  ) : (
                    <div className="flex aspect-video flex-col items-center justify-center gap-2 text-slate-400">
                      <Video size={28} />
                      <span className="text-xs">Aucune vidéo jointe</span>
                    </div>
                  )}
                </figure>
              </div>

              {/* CATÉGORIE */}
              <div className="flex items-center gap-3 rounded-2xl border border-green-100 bg-green-50/60 p-4 transition-colors duration-300 hover:bg-green-50">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#15803d] shadow-sm">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
                  </svg>
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Catégorie du problème
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-[#0f172a]">
                    {signCat?.nom || "Chargement..."}
                  </p>
                </div>

              </div>

            </div>

            {/* COLONNE DROITE : INFORMATIONS */}
            <div className="flex flex-col gap-6">

              {/* DESCRIPTION */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-[#15803d]" />

                  <h3 className="text-sm font-extrabold text-[#0f172a]">
                    Description du problème
                  </h3>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/80 p-5 transition-all duration-300 hover:border-green-200 hover:bg-green-50/40">

                  <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-green-100/40 blur-2xl" />

                  <p className="relative whitespace-pre-wrap text-sm leading-7 text-slate-600">
                    {signId?.description || "Chargement de la description..."}
                  </p>

                </div>
              </div>

              {/* LOCALISATION */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-[#15803d]" />

                  <h3 className="text-sm font-extrabold text-[#0f172a]">
                    Localisation
                  </h3>
                </div>

                <div className="space-y-3">

                  {/* COMMUNE */}
                  <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-[#15803d]">
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Commune
                      </p>

                      <p className="mt-1 truncate text-sm font-bold text-[#0f172a]">
                        {signCom?.nom || "Chargement..."}
                      </p>
                    </div>

                  </div>

                  {/* VILLE */}
                  <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-[#15803d]">
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M3 21h18" />
                        <path d="M5 21V7l8-4v18" />
                        <path d="M19 21V11l-6-4" />
                        <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01M16 13v.01M16 16v.01M16 19v.01" />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Ville
                      </p>

                      <p className="mt-1 truncate text-sm font-bold text-[#0f172a]">
                        {signCom?.nom_ville || "Chargement..."}
                      </p>
                    </div>

                  </div>

                </div>
              </div>

              {/* DATES */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-[#15803d]" />

                  <h3 className="text-sm font-extrabold text-[#0f172a]">
                    Historique
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  {/* DATE DE CRÉATION */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:border-green-200 hover:shadow-md">

                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-[#15803d]">
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                    </div>

                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Date de création
                    </p>

                    <p className="mt-2 text-sm font-bold text-[#0f172a]">
                      {signId?.creer_le
                        ? formatDateFr(signId.creer_le)
                        : "Non disponible"}
                    </p>

                  </div>

                  {/* DATE DE MODIFICATION */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:border-green-200 hover:shadow-md">

                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 8v4l3 2" />
                        <circle cx="12" cy="12" r="10" />
                      </svg>
                    </div>

                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Dernière modification
                    </p>

                    <p className="mt-2 text-sm font-bold text-[#0f172a]">
                      {signId?.mod_lw
                        ? formatDateFr(signId.mod_lw)
                        : "Non disponible"}
                    </p>

                  </div>

                </div>
              </div>

            </div>

          </div>

          {/* BAS DE CARTE */}
          <div className="border-t border-slate-100 bg-gradient-to-r from-green-50/70 via-white to-emerald-50/70 px-5 py-5 sm:px-8">

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#15803d] shadow-sm">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#0f172a]">
                    Engagement citoyen
                  </p>

                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Chaque signalement contribue à améliorer votre quartier.
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-[#15803d]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#15803d]" />
                Allô Mairie
              </div>

            </div>

          </div>

        </section>

        {signId?.id && (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-bold text-slate-900">
              Vote citoyen
            </h2>
            <VoteButtons
              signalementId={signId.id}
              ownerId={signId.user}
              showCount
            />
          </section>
        )}

      </main>
    </div>
  );
};

export default SignIdComponent;