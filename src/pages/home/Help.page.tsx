import { Link } from "react-router";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CircleHelp,
  ClipboardList,
  Filter,
  Mail,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  ThumbsUp,
  UserRound,
} from "lucide-react";

const publicFeatures = [
  {
    icon: MapPin,
    title: "Explorer la carte et les signalements",
    description:
      "Parcourez les signalements publiés, ouvrez leur fiche et consultez leur lieu, leur description, leur catégorie et leur statut.",
  },
  {
    icon: Filter,
    title: "Trouver une information",
    description:
      "Filtrez la liste des signalements par commune, catégorie ou statut, puis ouvrez le détail qui vous intéresse.",
  },
  {
    icon: BarChart3,
    title: "Consulter les aperçus",
    description:
      "La page d’accueil présente une carte, des indicateurs et une sélection des signalements disponibles.",
  },
];

const accountFeatures = [
  {
    icon: MessageSquareText,
    title: "Envoyer un signalement",
    description:
      "Après connexion, décrivez le problème, choisissez sa catégorie et sa commune, puis ajoutez au moins une photo. Une vidéo peut aussi être jointe.",
  },
  {
    icon: ClipboardList,
    title: "Retrouver ses signalements",
    description:
      "Consultez les signalements associés à votre compte et vérifiez les informations de suivi publiées.",
  },
  {
    icon: ThumbsUp,
    title: "Participer par un vote",
    description:
      "Connectez-vous pour voter sur un signalement. Vous ne pouvez pas voter pour votre propre signalement.",
  },
];

const HelpPage = () => (
  <main className="mx-auto w-full max-w-[1200px] px-4 pb-14 pt-28 sm:px-6 lg:px-10">
    <header className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#123c2a] to-[#116534] p-7 text-white shadow-xl sm:p-10">
      <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[30px] border-white/5" />
      <div className="relative max-w-3xl">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
          <CircleHelp size={15} /> Guide public
        </p>
        <h1 className="text-3xl font-black sm:text-4xl">
          En savoir plus sur Allô Mairie
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-green-50/85 sm:text-base">
          Allô Mairie (QuartierAlerte) facilite le partage et le suivi des
          problèmes signalés dans les communes. Voici comment découvrir les
          informations et contribuer à votre tour.
        </p>
        <div className="mt-6 flex flex-col gap-3 min-[420px]:flex-row">
          <Link
            to="/signalements"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#116534] transition hover:bg-green-50"
          >
            Voir les signalements <ArrowRight size={17} />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
          >
            Créer un compte
          </Link>
        </div>
      </div>
    </header>

    <section className="mb-8 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-800">
            <CheckCircle2 size={21} />
          </span>
          <h2 className="text-xl font-extrabold text-slate-900">
            Commencer en quelques étapes
          </h2>
        </div>
        <ol className="space-y-4 text-sm leading-6 text-slate-600">
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-extrabold text-green-800">
              1
            </span>
            <span>
              <strong className="text-slate-900">Explorez sans compte.</strong>{" "}
              Ouvrez « Signalements » pour parcourir les publications et les
              filtrer par commune, catégorie ou statut.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-extrabold text-green-800">
              2
            </span>
            <span>
              <strong className="text-slate-900">
                Créez un compte citoyen pour contribuer.
              </strong>{" "}
              L’inscription demande votre nom, prénom, adresse e-mail,
              téléphone, commune et un mot de passe.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-extrabold text-green-800">
              3
            </span>
            <span>
              <strong className="text-slate-900">
                Connectez-vous pour les actions personnelles.
              </strong>{" "}
              Vous pourrez alors envoyer un signalement, retrouver les vôtres
                et participer aux votes.
            </span>
          </li>
        </ol>
      </article>

      <aside className="rounded-2xl border border-green-100 bg-green-50/70 p-6 sm:p-8">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-green-800 shadow-sm">
            <ShieldCheck size={21} />
          </span>
          <h2 className="text-xl font-extrabold text-slate-900">
            Accès aux fonctionnalités
          </h2>
        </div>
        <ul className="space-y-3 text-sm leading-6 text-slate-700">
          <li>
            <strong>Sans connexion :</strong> accueil, carte, liste publique,
            filtres et détails des signalements.
          </li>
          <li>
            <strong>Compte citoyen connecté :</strong> création d’un
            signalement, suivi de ses signalements et votes.
          </li>
          <li>
            <strong>Espaces professionnels :</strong> réservés aux comptes
            autorisés. Ils ne sont pas ouverts par l’inscription citoyenne.
          </li>
        </ul>
        <p className="mt-5 rounded-xl border border-green-100 bg-white px-4 py-3 text-xs leading-5 text-slate-600">
          Un signalement doit comporter au moins une photo. Vous pouvez joindre
          jusqu’à deux photos et une vidéo facultative.
        </p>
      </aside>
    </section>

    <section className="mb-10">
      <h2 className="mb-4 text-2xl font-black text-slate-900">
        Ce que vous pouvez faire
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {publicFeatures.map(({ icon: Icon, title, description }) => (
          <article
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-800">
              <Icon size={20} />
            </span>
            <h3 className="font-bold text-slate-900">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {description}
            </p>
            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-green-800">
              Accès public · sans connexion
            </p>
          </article>
        ))}
        {accountFeatures.map(({ icon: Icon, title, description }) => (
          <article
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-800">
              <Icon size={20} />
            </span>
            <h3 className="font-bold text-slate-900">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {description}
            </p>
            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-amber-700">
              Connexion requise
            </p>
          </article>
        ))}
      </div>
    </section>

    <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <UserRound className="text-green-800" size={21} />
            <h2 className="text-xl font-extrabold text-slate-900">
              À propos du créateur
            </h2>
          </div>
          <p className="text-lg font-bold  text-green-800">
            MICAEL LUTHER LIENOU
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Développeur full-stack web JavaScript et Python, et étudiant en
            Master Science des données (2026–2027).
          </p>
        </div>
        <a
          href="mailto:lienoumicael@gmail.com"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 px-4 py-3 text-sm font-bold text-green-800 transition hover:bg-green-50"
        >
          <Mail size={17} /> lienoumicael@gmail.com
        </a>
      </div>
    </section>

    <p className="text-center text-sm text-slate-500">
      Besoin de commencer ?{" "}
      <Link
        to="/register"
        className="font-bold text-green-800 underline-offset-4 hover:underline"
      >
        Créez votre compte
      </Link>{" "}
      ou{" "}
      <Link
        to="/signalements"
        className="font-bold text-green-800 underline-offset-4 hover:underline"
      >
        consultez les signalements publics
      </Link>
      .
    </p>
  </main>
);

export default HelpPage;
