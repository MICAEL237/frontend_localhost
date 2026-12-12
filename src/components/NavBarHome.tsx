import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router";
import { ArrowUpRight, House, LogIn, Menu, X } from "lucide-react";
import HouseImage from "../../public/eb59cab6-2d75-43b3-8180-20fa112612e8.jpg";
import Footer from "../features/auth/layouts/Footer";
import CurrentUser from "../features/auth/services/me.service";
import { userStore } from "../stores/user.store";

const NavBarHome = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const setUser = userStore((state) => state.setUser);
  const clearUser = userStore((state) => state.clearUser);

  useEffect(() => {
    let active = true;

    const loadCurrentUser = async () => {
      try {
        const response = await CurrentUser();
        if (response.status === 401) {
          clearUser();
          return;
        }
        if (!response.ok) {
          return;
        }

        const result = await response.json();
        if (active && result.user) {
          setUser(result.user);
        }
      } catch (error) {
        if (active) {
          console.error("Impossible de charger l’utilisateur connecté.", error);
        }
      }
    };

    void loadCurrentUser();
    return () => {
      active = false;
    };
  }, [clearUser, setUser]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-slate-50">
      <header className="fixed inset-x-0 top-0 z-[1000] border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <Link
            to="/"
            onClick={closeMenu}
            className="flex min-w-0 items-center gap-3"
          >
            <img
              src={HouseImage}
              alt=""
              className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm"
            />
            <span className="min-w-0">
              <span className="block truncate text-base font-extrabold tracking-tight text-[#0f172a] sm:text-lg">
                Allô Mairie
              </span>
              <span className="hidden text-[10px] font-medium text-slate-500 sm:block">
                QuartierAlerte · Service citoyen
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              to="/"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#116534] transition hover:bg-green-50"
            >
              Accueil
            </Link>
            <Link
              to="/signalements"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-green-50 hover:text-[#116534]"
            >
              Signalements
            </Link>
            <Link
              to="/aide"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-green-50 hover:text-[#116534]"
            >
              En savoir plus
            </Link>
            <Link
              to="/Login"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-green-50 hover:text-[#116534]"
            >
              Mes votes
            </Link>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              to="/Login"
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#116534]"
            >
              <LogIn size={16} /> Connexion
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#116534] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-800 hover:shadow-md"
            >
              Créer un compte <ArrowUpRight size={16} />
            </Link>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:border-green-200 hover:bg-green-50 hover:text-[#116534] md:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg md:hidden">
            <div className="mx-auto flex max-w-[1600px] flex-col gap-1">
              <Link
                to="/"
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-[#116534]"
              >
                <House size={17} /> Accueil
              </Link>
              <Link
                to="/signalements"
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-[#116534]"
              >
                Signalements
              </Link>
              <Link
                to="/aide"
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-[#116534]"
              >
                En savoir plus
              </Link>
              <Link
                to="/Login"
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-[#116534]"
              >
                Mes votes
              </Link>
              <div className="my-2 h-px bg-slate-100" />
              <Link
                to="/Login"
                onClick={closeMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="rounded-xl bg-[#116534] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-green-800"
              >
                Créer un compte
              </Link>
            </div>
          </nav>
        )}
      </header>

      <div className="w-full flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};

export default NavBarHome;
