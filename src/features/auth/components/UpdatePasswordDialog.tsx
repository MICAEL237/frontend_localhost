import { useState, type FormEvent } from "react";
import { KeyRound, LoaderCircle, ShieldCheck, X } from "lucide-react";
import {
  requestPasswordUpdateCode,
  updatePassword,
  verifyPasswordUpdateCode,
} from "../services/password-update.service";

type Step = "request" | "verify" | "password" | "done";

const UpdatePasswordDialog = ({ onClose }: { onClose: () => void }) => {
  const [step, setStep] = useState<Step>("request");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sendCode = async () => {
    setError("");
    setFeedback("");
    setIsSubmitting(true);
    try {
      const message = await requestPasswordUpdateCode();
      setFeedback(message || "Un code de vérification a été envoyé à l’adresse associée à votre compte.");
      setStep("verify");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible d’envoyer le code de vérification.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setFeedback("");
    setIsSubmitting(true);
    try {
      const message = await verifyPasswordUpdateCode(code);
      setFeedback(message || "Code vérifié. Vous pouvez choisir un nouveau mot de passe.");
      setStep("password");
    } catch (verificationError) {
      setError(
        verificationError instanceof Error
          ? verificationError.message
          : "La vérification du code a échoué.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setFeedback("");

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== passwordConfirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setIsSubmitting(true);
    try {
      const message = await updatePassword(password);
      setStep("done");
      setCode("");
      setPassword("");
      setPasswordConfirmation("");
      setFeedback(message || "Votre mot de passe a été modifié avec succès.");
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Impossible de modifier le mot de passe.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const title =
    step === "request"
      ? "Sécuriser votre compte"
      : step === "verify"
        ? "Vérifier votre identité"
        : step === "password"
          ? "Choisir un nouveau mot de passe"
          : "Mot de passe modifié";

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-dialog-title"
        className="my-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl"
      >
        <div className="relative bg-gradient-to-br from-[#0f172a] to-[#116534] px-6 py-6 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Fermer"
          >
            <X size={19} />
          </button>
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-emerald-200">
            {step === "done" ? <ShieldCheck size={22} /> : <KeyRound size={22} />}
          </span>
          <h2 id="password-dialog-title" className="pr-10 text-xl font-black">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-green-50/80">
            {step === "request" &&
              "Un code à 6 chiffres sera envoyé à l’adresse e-mail associée à votre compte."}
            {step === "verify" &&
              "Saisissez le code reçu. Il expire après 5 minutes et le nombre d’essais est limité."}
            {step === "password" &&
              "Choisissez un mot de passe d’au moins 8 caractères."}
            {step === "done" &&
              "La sécurité de votre compte a été mise à jour."}
          </p>
        </div>

        <div className="space-y-4 p-6">
          {feedback && (
            <p
              role="status"
              className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
            >
              {feedback}
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {step === "request" && (
            <button
              type="button"
              onClick={() => void sendCode()}
              disabled={isSubmitting}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-wait disabled:opacity-70"
            >
              {isSubmitting && <LoaderCircle size={17} className="animate-spin" />}
              Envoyer le code
            </button>
          )}

          {step === "verify" && (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div>
                <label
                  htmlFor="password-update-code"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Code de vérification
                </label>
                <input
                  id="password-update-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  required
                  autoFocus
                  aria-describedby="password-update-code-help"
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-center text-lg font-bold tracking-[0.35em] text-slate-900 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />
                <p id="password-update-code-help" className="mt-2 text-xs text-slate-500">
                  Le code contient exactement 6 chiffres.
                </p>
              </div>
              <button
                type="submit"
                disabled={isSubmitting || code.length !== 6}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting && <LoaderCircle size={17} className="animate-spin" />}
                Vérifier le code
              </button>
              <button
                type="button"
                onClick={() => void sendCode()}
                disabled={isSubmitting}
                className="w-full rounded-xl px-4 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-50 disabled:opacity-60"
              >
                Renvoyer un code
              </button>
            </form>
          )}

          {step === "password" && (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label
                  htmlFor="password-update-new"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Nouveau mot de passe
                </label>
                <input
                  id="password-update-new"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />
              </div>
              <div>
                <label
                  htmlFor="password-update-confirm"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Confirmer le mot de passe
                </label>
                <input
                  id="password-update-confirm"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={passwordConfirmation}
                  onChange={(event) => setPasswordConfirmation(event.target.value)}
                  required
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting && <LoaderCircle size={17} className="animate-spin" />}
                Modifier le mot de passe
              </button>
            </form>
          )}

          {step === "done" && (
            <button
              type="button"
              onClick={onClose}
              className="h-12 w-full rounded-xl bg-green-700 px-4 text-sm font-bold text-white transition hover:bg-green-800"
            >
              Terminer
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

export default UpdatePasswordDialog;
