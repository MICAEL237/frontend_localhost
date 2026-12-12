import { useEffect, useState } from "react";
import CurrentUser from "../services/me.service";
import type { UseType } from "../schemas/userType";
import { Link, useNavigate } from "react-router";
import SignReadApi from "../../signalemments/services/read.api";
import type { TypeOSigna } from "../../signalemments/schemas/create.schema";
import { formatDateFr } from "../../../services/formatdate";
import {
  ArrowRight,
  ClipboardList,
  MapPin,
  MapPinned,
  PencilLine,
} from "lucide-react";
import { roleHomePath } from "../services/role.home";
// import { userStore } from "../../../stores/user.store";

const DasboardUser = () => {
  const nav = useNavigate()
  const [User, setUser] = useState<UseType>();
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [recentSignals, setRecentSignals] = useState<TypeOSigna[]>([]);
  const [recentlyModifiedSignals, setRecentlyModifiedSignals] = useState<
    TypeOSigna[]
  >([]);
  const [signalsError, setSignalsError] = useState("");
  // const userstore = userStore((state) => state.setUser)

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await CurrentUser();
        if (!response.ok) {
          nav("/Login");
          return;
        }
        const userjson = await response.json();
        if (
          userjson.user?.role === "admin" ||
          userjson.user?.role === "agent_municipale"
        ) {
          nav(roleHomePath(userjson.user.role), { replace: true });
          return;
        }
        setUser(userjson.user);
      } catch {
        nav("/Login");
      } finally {
        setIsUserLoading(false);
      }
    };

    loadUser();
  }, [nav]);

  useEffect(() => {
    const loadRecentSignals = async () => {
      try {
        const response = await SignReadApi();
        if (!response.ok) {
          throw new Error("Impossible de charger les derniers signalements.");
        }
        const result = await response.json();
        const signals = Array.isArray(result.data) ? result.data : [];
        signals.sort(
          (a: TypeOSigna, b: TypeOSigna) =>
            new Date(b.creer_le).getTime() - new Date(a.creer_le).getTime(),
        );
        setRecentSignals(signals.slice(0, 5));
        setRecentlyModifiedSignals(
          signals
            .filter(
              (signal: TypeOSigna) =>
                signal.mod_lw && !Number.isNaN(new Date(signal.mod_lw).getTime()),
            )
            .sort(
              (a: TypeOSigna, b: TypeOSigna) =>
                new Date(b.mod_lw).getTime() - new Date(a.mod_lw).getTime(),
            )
            .slice(0, 5),
        );
      } catch (error) {
        setSignalsError(
          error instanceof Error
            ? error.message
            : "Une erreur est survenue lors du chargement des signalements.",
        );
      }
    };

    loadRecentSignals();
  }, []);

  if (isUserLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center text-sm font-medium text-slate-500">
        Chargement de votre espace…
      </div>
    );
  }

  if (!User) return null;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 pb-12 pt-6 sm:px-6 sm:pt-10">
      <header className="w-full overflow-hidden rounded-3xl border border-green-100 bg-gradient-to-br from-white via-green-50 to-emerald-100 p-5 shadow-sm sm:p-8 lg:p-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-green-800">
            <span className="h-2 w-2 rounded-full bg-green-700" />
            Services municipaux connectés
          </div>
          <h1 className="flex flex-wrap items-center gap-x-2 text-3xl font-black tracking-tight text-[#0f172a] sm:text-4xl lg:text-5xl">
            Bonjour, <span>{User.last_name}</span>
            <span role="img" aria-label="salutation" className="text-3xl sm:text-4xl">
              👋
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            Un problème sur la voie publique ? Signalez-le en quelques secondes
            à vos services municipaux pour améliorer votre cadre de vie.
          </p>
          <Link
            to="/createsign"
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#15803d] px-4 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-green-800 sm:w-auto sm:px-5 sm:text-base"
          >
            <MapPinned size={19} />
            <span>Signaler un problème dans ma ville</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </header>

      <section className="mt-10 w-full sm:mt-14">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-green-700">
              <ClipboardList size={15} /> Vie de la commune
            </p>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Les 5 derniers signalements
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Suivez les problèmes récemment déclarés dans l’application.
            </p>
          </div>
          <Link
            to="/signalements"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-green-200 bg-white px-4 py-2.5 text-sm font-semibold text-green-800 shadow-sm transition hover:bg-green-50 sm:self-auto"
          >
            Voir tous les signalements <ArrowRight size={16} />
          </Link>
        </div>

        {signalsError ? (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {signalsError}
          </p>
        ) : recentSignals.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {recentSignals.map((signal, index) => (
              <Link
                key={signal.id ?? `${signal.creer_le}-${index}`}
                to={`/signalements/${signal.id}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-green-200 hover:shadow-lg"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                    {signal.status || "À traiter"}
                  </span>
                  <span className="text-xs text-slate-400">
                    {signal.creer_le ? formatDateFr(signal.creer_le) : ""}
                  </span>
                </div>
                <h3 className="line-clamp-2 font-bold text-slate-900 group-hover:text-green-800">
                  {signal.lieu}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                  {signal.description}
                </p>
                <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <MapPin size={14} /> {signal.categorie}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
            Aucun signalement récent à afficher.
          </p>
        )}
      </section>

      <section className="mt-10 w-full sm:mt-14">
        <div className="mb-6">
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-green-700">
            <PencilLine size={15} /> Suivi des mises à jour
          </p>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Les 5 derniers signalements modifiés
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Consultez les changements récents et la date précise de chaque
            dernière modification.
          </p>
        </div>

        {signalsError ? (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {signalsError}
          </p>
        ) : recentlyModifiedSignals.length ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <ul className="divide-y divide-slate-100">
              {recentlyModifiedSignals.map((signal, index) => (
                <li key={signal.id ?? `${signal.mod_lw}-${index}`}>
                  <Link
                    to={`/signalements/${signal.id}`}
                    className="flex flex-col gap-3 p-5 transition hover:bg-green-50/60 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">
                          {signal.lieu}
                        </h3>
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                          {signal.status || "Statut indisponible"}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                        {signal.description}
                      </p>
                    </div>
                    <time
                      dateTime={signal.mod_lw}
                      className="shrink-0 text-sm font-semibold text-green-800"
                    >
                      Modifié le {formatDateFr(signal.mod_lw)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
            Aucun signalement modifié récemment.
          </p>
        )}
      </section>
    </div>
  );
};

export default DasboardUser;
