import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, CheckCircle2, RefreshCw } from "lucide-react";
import ApiSignId from "../../signalemments/services/signalement.id";
import type { TypeOSigna } from "../../signalemments/schemas/create.schema";
import UpdateSignalementStatus from "../services/update.signalement.status";

const statusOptions = [
  { value: "reçus", label: "Reçus" },
  { value: "en_cours", label: "En cours" },
  { value: "refusé", label: "Refusé" },
  { value: "rejeté", label: "Rejeté" },
  { value: "resolus", label: "Résolus" },
];

const isRejectedStatus = (status: string) =>
  status === "rejeté" || status === "refusé";

const UpdateSignalementStatusPageContent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [signal, setSignal] = useState<TypeOSigna>();
  const [status, setStatus] = useState("");
  const [motif, setMotif] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadSignal = async () => {
      if (!id) {
        setError("Identifiant de signalement manquant.");
        return;
      }

      try {
        const response = await ApiSignId(id);
        if (!response.ok) {
          throw new Error("Impossible de charger ce signalement.");
        }
        const result = await response.json();
        setSignal(result.data);
        setStatus(result.data?.status ?? "");
        setMotif(result.data?.motif ?? result.data?.commentaire ?? "");
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Une erreur est survenue lors du chargement du signalement.",
        );
      }
    };

    loadSignal();
  }, [id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id || !status.trim()) {
      setError("Veuillez sélectionner un statut.");
      return;
    }
    if (isRejectedStatus(status) && !motif.trim()) {
      setError("Le motif est obligatoire pour rejeter le signalement.");
      return;
    }

    try {
      setError("");
      setIsSaving(true);
      const response = await UpdateSignalementStatus(
        id,
        status,
        motif.trim() || undefined,
      );
      if (!response.ok) {
        const result = await response.json().catch(() => undefined);
        throw new Error(result?.message || "La mise à jour du statut a échoué.");
      }
      navigate(`/admin/sign/${id}`);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Une erreur est survenue pendant la mise à jour.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-3xl">
      <Link
        to="/macommune"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-green-800 hover:text-green-950"
      >
        <ArrowLeft size={17} /> Retour à ma commune
      </Link>
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="h-1.5 bg-gradient-to-r from-green-700 via-emerald-400 to-green-700" />
        <div className="p-6 sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">
            Gestion municipale
          </p>
          <h1 className="mt-2 text-2xl font-black text-slate-900">
            Modifier le statut
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {signal
              ? `${signal.lieu} — ${signal.description}`
              : "Chargement des informations du signalement…"}
          </p>

          {error && (
            <p
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label
              htmlFor="signalement-status"
              className="block text-sm font-bold text-slate-800"
            >
              Nouveau statut
              <select
                id="signalement-status"
                required
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
              >
                <option value="" disabled>
                  Sélectionner un statut
                </option>
                {!statusOptions.some((option) => option.value === status) &&
                  status && (
                  <option value={status}>{status}</option>
                )}
                {statusOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label
              htmlFor="signalement-motif"
              className="block text-sm font-bold text-slate-800"
            >
              Motif {isRejectedStatus(status) ? "du rejet (obligatoire)" : "(facultatif)"}
              <textarea
                id="signalement-motif"
                required={isRejectedStatus(status)}
                minLength={isRejectedStatus(status) ? 1 : undefined}
                value={motif}
                onChange={(event) => setMotif(event.target.value)}
                placeholder={
                  isRejectedStatus(status)
                    ? "Expliquez pourquoi ce signalement est rejeté."
                    : "Ajouter un motif (facultatif)."
                }
                rows={4}
                className="mt-2 block w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-green-600 focus:ring-4 focus:ring-green-100"
              />
            </label>
            <button
              type="submit"
              disabled={!signal || isSaving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#116534] px-5 py-3 font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <CheckCircle2 size={17} />
              )}
              {isSaving ? "Enregistrement…" : "Enregistrer le statut"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};

export default UpdateSignalementStatusPageContent;
