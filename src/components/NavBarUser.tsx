import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { ChevronDown, KeyRound, Menu, X } from "lucide-react";
import House from "../../public/eb59cab6-2d75-43b3-8180-20fa112612e8.jpg";
import CurrentUser from "../features/auth/services/me.service";
import { userStore } from "../stores/user.store";
import Footer from "../features/auth/layouts/Footer";
import UpdatePasswordDialog from "../features/auth/components/UpdatePasswordDialog";

const NavBarUser = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = userStore((state) => state.user);
  const setUser = userStore((state) => state.setUser);
  const clearUser = userStore((state) => state.clearUser);
  const isAgent = user?.role === "agent_municipale";
  const homePath = isAgent ? "/agent" : "/DasboardUser";
  const homeLabel = isAgent ? "Espace agent" : "Mon espace";

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await CurrentUser();
        if (response.status === 401) {
          clearUser();
          return;
        }
        if (!response.ok) return;
        const data = await response.json();
        if (data.user) setUser(data.user);
      } catch {
        // La session reste utilisable même si l'API est temporairement indisponible.
      }
    };

    loadUser();
  }, [clearUser, setUser]);

  useEffect(() => {
    setMenuOpen(false);
    setAvatarOpen(false);
  }, [location.pathname]);

  const initials = user
    ? `${user.first_name?.charAt(0) ?? ""}${user.last_name?.charAt(0) ?? ""}`.toUpperCase()
    : "?";

  const navLinkClass = (path: string) =>
    `relative px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
      location.pathname === path
        ? "text-[#116534]"
        : "text-[#64748b] hover:text-[#116534]"
    }`;

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f8fafc]">
      <header className="fixed left-0 top-0 z-[150] w-full border-b border-slate-200/70 bg-white/95 px-4 shadow-sm backdrop-blur-xl sm:px-6 lg:px-12">
        <nav className="mx-auto flex h-20 max-w-[1440px] items-center justify-between">
          <Link to={homePath} className="flex min-w-0 items-center gap-3">
            <img src={House} alt="Allô Mairie" className="h-11 w-11 rounded-xl object-cover" />
            <div className="hidden min-w-0 flex-col sm:flex">
              <span className="text-base font-extrabold text-[#0f172a]">Allô Mairie</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748b]">
                QuartierAlerte · Service citoyen
              </span>
            </div>
          </Link>

          <div className="hidden items-center gap-1 xl:flex">
            <Link to={homePath} className={navLinkClass(homePath)}>
              {homeLabel}
            </Link>
            <Link to="/mesign" className={navLinkClass("/mesign")}>
              Mes signalements
            </Link>
            <Link to="/signalements" className={navLinkClass("/signalements")}>
              Tous les signalements
            </Link>
            <Link to="/aide" className={navLinkClass("/aide")}>
              En savoir plus
            </Link>
            <Link to="/mesvotes" className={navLinkClass("/mesvotes")}>
              Mes votes
            </Link>
            <Link to="/createsign" className={navLinkClass("/createsign")}>
              Créer un signalement
            </Link>

            <div className="mx-3 h-7 w-px bg-slate-200" />

            <div className="relative">
              <button
                type="button"
                onClick={() => setAvatarOpen((open) => !open)}
                className="flex items-center gap-2 rounded-xl p-1.5 pr-2 transition-colors hover:bg-slate-100"
                aria-expanded={avatarOpen}
                aria-label="Ouvrir le menu du profil"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#116534] text-sm font-black text-white shadow-sm ring-4 ring-green-50">
                  {initials}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform ${avatarOpen ? "rotate-180" : ""}`}
                />
              </button>

              {avatarOpen && (
                <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="rounded-xl bg-slate-50 px-3 py-3">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {user ? `${user.first_name} ${user.last_name}` : "Citoyen"}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user?.email ?? "Compte Allô Mairie"}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarOpen(false);
                      setPasswordDialogOpen(true);
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-green-50 hover:text-green-800"
                  >
                    <KeyRound size={16} />
                    Modifier le mot de passe
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearUser();
                      navigate("/Login");
                    }}
                    className="mt-1 w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                  >
                    Fermer la session
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:border-green-300 hover:text-[#116534] xl:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {menuOpen && (
          <div className="border-t border-slate-100 pb-4 xl:hidden">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-1 py-3">
              <Link to={homePath} className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-green-50 hover:text-[#116534]">
                {homeLabel}
              </Link>
              <Link to="/mesign" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-green-50 hover:text-[#116534]">
                Mes signalements
              </Link>
              <Link to="/signalements" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-green-50 hover:text-[#116534]">
                Tous les signalements
              </Link>
              <Link to="/aide" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-green-50 hover:text-[#116534]">
                En savoir plus
              </Link>
              <Link to="/mesvotes" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-green-50 hover:text-[#116534]">
                Mes votes
              </Link>
              <Link to="/createsign" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-green-50 hover:text-[#116534]">
                Créer un signalement
              </Link>
              <div className="mt-2 flex items-center gap-3 border-t border-slate-100 px-4 pt-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#116534] text-sm font-black text-white">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {user ? `${user.first_name} ${user.last_name}` : "Citoyen"}
                  </p>
                  <p className="truncate text-xs text-slate-500">{user?.email ?? "Compte Allô Mairie"}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setPasswordDialogOpen(true);
                }}
                className="mx-4 mt-2 flex items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-green-50 hover:text-green-800"
              >
                <KeyRound size={16} />
                Modifier le mot de passe
              </button>
              <button
                type="button"
                onClick={() => {
                  clearUser();
                  setMenuOpen(false);
                  navigate("/Login");
                }}
                className="mx-4 mt-1 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
              >
                Fermer la session
              </button>
            </div>
          </div>
        )}
      </header>

      {passwordDialogOpen && (
        <UpdatePasswordDialog onClose={() => setPasswordDialogOpen(false)} />
      )}

      <main className="w-full flex-1 pt-20">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default NavBarUser;
