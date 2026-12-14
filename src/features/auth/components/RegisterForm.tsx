import { useForm } from "react-hook-form";
import { RegisterSchema, type RegisterType } from "../schemas/register.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import Input from "../../../components/Input";
import Button from "../../../components/Button";

import RegisterApi from "../services/register.service";
import { useNavigate } from "react-router";
import shieldCheck from "../../../../public/shield-check-svgrepo-com.svg";
import ListCommune from "../../communes/services/service.commune";
import type { CommuneType } from "../../communes/types";
import { AlertCircle, X } from "lucide-react";
import { Link } from "react-router";

const LoginFormData = () => {
  const navigate = useNavigate();
  const [Isloding, setLoding] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [commune, setCommune] = useState<CommuneType[]>([]);
  const { register, formState, handleSubmit } = useForm<RegisterType>({
    resolver: zodResolver(RegisterSchema),
  });

  // const Commune = async () => {
  //   const commune = await ListCommune();
  //   if (commune) {
  //     setCommune(commune);
  //   }
  // };

  useEffect(() => {
    const Commune = async () => {
      const commune = await ListCommune();
      if (commune) {
        setCommune(commune);
      }
    };
    Commune();
  }, []);

  if (!commune) {
    return;
  }

  const OnSubmit = async (data: RegisterType) => {
    try {
      setErrorMessage("");
      setLoding(true);
      const apiResponse = await RegisterApi(data);
      if (apiResponse) {
        navigate("/Login");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur inattendue est survenue.",
      );
    } finally {
      setLoding(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex items-center justify-center px-4 py-10 bg-[#071b16]">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_#15803d55,_transparent_55%),radial-gradient(ellipse_at_bottom_right,_#16a34a40,_transparent_50%)]" />
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-green-500/30 blur-[100px] animate-pulse" />
        <div className="absolute -bottom-40 -right-20 w-[500px] h-[500px] rounded-full bg-emerald-400/20 blur-[120px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-white/5 blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:45px_45px]" />
      </div>

      <div className="relative z-10 w-full max-w-5xl flex flex-col lg:flex-row items-stretch justify-center gap-5">
        <section className="relative hidden lg:flex lg:w-[42%] flex-col justify-between overflow-hidden rounded-3xl p-9 border border-white/15 bg-white/[0.07] backdrop-blur-2xl shadow-2xl shadow-black/20">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-green-500/10 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-20">
              <div className="w-11 h-11 rounded-xl bg-green-500/20 border border-green-300/30 flex items-center justify-center shadow-lg shadow-green-900/20">
                <span className="text-green-300 text-xl font-black">A</span>
              </div>
              <div>
                <h2 className="text-white font-extrabold text-lg">Allô Mairie</h2>
                <p className="text-green-300 text-[10px] tracking-[3px] font-bold">SERVICE CITOYEN</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 text-green-300 text-[11px] font-bold tracking-[3px] mb-5">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              PORTAIL CITOYEN
            </span>

            <h1 className="text-4xl xl:text-[42px] font-black text-white leading-[1.15] mb-5">
              Votre ville,
              <br />
              <span className="text-green-400">votre voix,</span>
              <br />
              votre avenir.
            </h1>

            <p className="text-sm leading-7 text-slate-300 max-w-sm">
              Créez votre compte citoyen pour suivre vos démarches, partager vos
              signalements et participer à l'amélioration de votre commune.
            </p>
          </div>

          <div className="relative z-10">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent mb-6" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/15 border border-green-300/20 flex items-center justify-center">
                <img src={shieldCheck} className="w-6 h-6" alt="" />
              </div>
              <div>
                <h3 className="text-white text-sm font-bold">Inscription sécurisée</h3>
                <p className="text-slate-400 text-xs mt-1">Vos informations restent protégées.</p>
              </div>
            </div>
            <p className="text-slate-500 text-[10px] mt-8 tracking-wider">
              QUARTIERALERTE · INSCRIPTION CITOYENNE
            </p>
          </div>

          <div className="absolute -right-20 top-1/3 w-56 h-56 rounded-full border border-green-400/10" />
          <div className="absolute -right-12 top-[38%] w-40 h-40 rounded-full border border-green-400/10" />
        </section>

        <form
          onSubmit={handleSubmit(OnSubmit)}
          className="relative w-full lg:w-[58%] max-w-xl mx-auto flex flex-col justify-center gap-5 p-6 sm:p-8 md:p-10 rounded-3xl border border-white/25 bg-white/[0.12] backdrop-blur-2xl shadow-[0_25px_80px_rgba(0,0,0,0.35)] transition-all duration-500 hover:border-green-300/40"
        >
          <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

          <div className="flex flex-col gap-2">
            <div className="lg:hidden flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 border border-green-300/30 flex items-center justify-center">
                <span className="text-green-300 font-black text-lg">A</span>
              </div>
              <div>
                <h2 className="text-white font-extrabold">Allô Mairie</h2>
                <p className="text-green-300 text-[9px] tracking-[2px] font-bold">SERVICE CITOYEN</p>
              </div>
            </div>

            <span className="text-green-300 text-[11px] font-bold tracking-[3px]">NOUVEAU COMPTE</span>
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              Inscription<span className="text-green-400">.</span>
            </h1>
            <p className="text-sm text-slate-300 leading-6">
              Rejoignez la communauté citoyenne et participez au quotidien de votre commune.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-300/25 bg-red-400/10 px-4 py-3 text-red-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
              <p className="flex-1 text-xs leading-5">{errorMessage}</p>
              <button
                type="button"
                onClick={() => setErrorMessage("")}
                className="rounded-md p-1 text-red-200 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Fermer le message d'erreur"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
            <Input
              placeHolder="Entrer votre nom"
              type="text"
              label="Nom"
              {...register("first_name")}
              error={formState.errors.first_name?.message}
            />
            <Input
              placeHolder="Entrer votre prénom"
              type="text"
              label="Prénom"
              {...register("last_name")}
              error={formState.errors.last_name?.message}
            />
            <Input
              placeHolder="Entrer votre email"
              type="text"
              label="Adresse e-mail"
              {...register("email")}
              error={formState.errors.email?.message}
            />
            <Input
              placeHolder="Entrer votre numéro"
              type="text"
              label="Téléphone"
              {...register("tel")}
              error={formState.errors.tel?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              placeHolder="Entrer votre mot de passe"
              type="password"
              label="Mot de passe"
              {...register("password")}
              error={formState.errors.password?.message}
            />
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold tracking-wide text-slate-200">Commune</label>
              <select
                {...register("communeId")}
                className="h-12 w-full cursor-pointer rounded-xl border border-white/15 bg-white/[0.08] px-4 text-sm text-white outline-none transition-all duration-300 hover:border-green-300/35 hover:bg-white/[0.11] focus:border-green-400/70 focus:ring-4 focus:ring-green-400/10"
              >
                <option value="" className="bg-[#071b16] text-slate-300">
                  Choisissez votre commune
                </option>
                {commune.map((com: CommuneType) => (
                  <option value={com.id} key={com.id} className="bg-[#071b16] text-white">
                    {com.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="w-full transition-transform duration-300 hover:-translate-y-1">
            <Button
              type="submit"
              isLoading={Isloding}
              label="Créer mon compte citoyen"
            />
          </div>

          <div className="flex items-center justify-center gap-2 pt-3 border-t border-white/15">
            <img src={shieldCheck} className="w-5 h-5 opacity-80" alt="" />
            <p className="text-[11px] text-slate-300 text-center">
              Inscription sécurisée · Allô Mairie
            </p>
          </div>

          <p className="text-center text-sm text-slate-300">
            Déjà un compte ?{" "}
            <Link
              to="/Login"
              className="font-semibold text-green-300 underline-offset-4 transition-colors hover:text-green-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-300"
            >
              Se connecter
            </Link>
          </p>

          <div className="absolute -bottom-20 -right-20 w-48 h-48 rounded-full bg-green-400/10 blur-[60px] pointer-events-none" />
        </form>
      </div>
    </main>
  );
};

export default LoginFormData;
