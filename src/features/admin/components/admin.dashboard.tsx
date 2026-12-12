import { Link, Outlet } from "react-router";
import House from "../../../../public/eb59cab6-2d75-43b3-8180-20fa112612e8.jpg";

import {
  UserStar,
  LayoutDashboard,
  ClipboardList,
  Vote,
  UserPlus,
  MapPinned,
  Users,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
  KeyRound,
} from "lucide-react";

import { useState } from "react";
import Footer from "../../auth/layouts/Footer";
import UpdatePasswordDialog from "../../auth/components/UpdatePasswordDialog";

const AdminDashboard = () => {
  const [option, setoption] = useState<boolean>(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);

  const modOption = () => {
    setoption(!option);
    console.log(option);
  };

  const closeMenu = () => setoption(false);

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] flex flex-col overflow-x-hidden">
      {/* ================= NAVBAR ================= */}

      <header className="navbar fixed top-0 left-0 z-50 w-full min-h-16 px-4 sm:px-6 md:pl-56 lg:pl-64 2xl:pl-[290px] bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-sm transition-all duration-300">
        {/* LOGO */}
        <div className="flex-1 min-w-0">
          <Link to="/admin" className="flex items-center gap-3 group w-fit">
            <div className="relative">
              <img
                src={House}
                alt="Allô Mairie"
                className="w-11 h-11 rounded-xl object-cover shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:rotate-2"
              />

              <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-[#15803d] border-2 border-white" />
            </div>

            <div className="flex flex-col leading-tight">
              <h1 className="text-lg sm:text-xl font-bold text-[#0f172a] tracking-tight">
                Allô Mairie
              </h1>

              <p className="text-[10px] sm:text-xs font-medium text-[#64748b]">
                QuartierAlerte • Service Citoyen
              </p>
            </div>
          </Link>
        </div>

        {/* NAVIGATION DESKTOP */}
        <nav className="hidden xl:flex items-center gap-2 lg:gap-4">
          <Link
            to="/admin"
            className="group relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#64748b] hover:text-[#116534] hover:bg-green-50 transition-all duration-300"
          >
            <LayoutDashboard className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
            Mon espace
          </Link>

          <Link
            to="/mesign"
            className="group relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#116534] bg-green-50 transition-all duration-300 hover:bg-green-100"
          >
            <ClipboardList className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
            Mes signalements
          </Link>

          <Link
            to="/mesvotes"
            className="group relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#64748b] hover:text-[#116534] hover:bg-green-50 transition-all duration-300"
          >
            <Vote className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
            Mes votes
          </Link>

          <div className="w-px h-8 bg-slate-200 mx-2" />

          <button
            type="button"
            onClick={() => setPasswordDialogOpen(true)}
            className="group relative flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#64748b] transition-all duration-300 hover:bg-green-50 hover:text-[#116534]"
          >
            <KeyRound className="h-4 w-4" />
            Mot de passe
          </button>

          {/* ADMIN BADGE */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0f172a] text-white shadow-sm hover:shadow-md hover:shadow-green-900/10 transition-all duration-300">
            <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
              <UserStar className="w-4 h-4 text-green-400" />
            </div>

            <div className="flex flex-col">
              <span className="text-xs font-bold">Administration</span>

              <span className="text-[9px] text-green-400">PANEL ADMIN</span>
            </div>
          </div>
        </nav>

        {/* BURGER MOBILE */}
        <div className="xl:hidden">
          <button
            onClick={modOption}
            className="btn btn-ghost btn-square rounded-xl hover:bg-green-50 text-[#0f172a] transition-all duration-300"
            aria-label="Ouvrir le menu"
          >
            {option ? (
              <X className="w-6 h-6 transition-transform duration-300 rotate-90" />
            ) : (
              <Menu className="w-6 h-6 transition-transform duration-300" />
            )}
          </button>
        </div>
      </header>

      {/* ================= MOBILE DRAWER ================= */}

      <div
        className={`fixed inset-0 z-[60] xl:hidden transition-all duration-300 ${
          option
            ? "visible opacity-100"
            : "invisible opacity-0 pointer-events-none"
        }`}
      >
        {/* Overlay */}
        <div
          onClick={closeMenu}
          className={`absolute inset-0 bg-[#0f172a]/60 backdrop-blur-sm transition-opacity duration-300 ${
            option ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Drawer */}
        <aside
          className={`absolute top-0 left-0 h-full w-[85%] max-w-sm bg-[#0f172a] shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            option ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Drawer header */}
          <div className="flex items-center justify-between p-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <img
                src={House}
                alt=""
                className="w-11 h-11 rounded-xl object-cover"
              />

              <div>
                <h1 className="font-bold text-white">Allô Mairie</h1>

                <p className="text-xs text-green-400">Panel Administration</p>
              </div>
            </div>

            <button
              onClick={closeMenu}
              className="btn btn-ghost btn-square text-slate-300 hover:text-white hover:bg-white/10 rounded-xl"
              aria-label="Fermer le menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto p-5">
            <p className="text-[10px] uppercase tracking-[3px] text-slate-500 font-bold mb-4">
              Navigation principale
            </p>

            <div className="flex flex-col gap-2">
              {/* NAVBAR LINKS */}

              <Link
                to="/admin"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 rounded-xl text-slate-300 hover:bg-white/5 hover:text-green-400 transition-all duration-300 group"
              >
                <LayoutDashboard className="w-5 h-5 group-hover:scale-110 transition-transform" />

                <span className="font-medium text-sm">Mon espace</span>

                <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>

              <Link
                to="/mesign"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 text-green-400 border border-green-500/10 hover:bg-green-500/20 transition-all duration-300 group"
              >
                <ClipboardList className="w-5 h-5 group-hover:scale-110 transition-transform" />

                <span className="font-medium text-sm">Mes signalements</span>

                <ChevronRight className="w-4 h-4 ml-auto" />
              </Link>

              <Link
                to="/mesvotes"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 rounded-xl text-slate-300 hover:bg-white/5 hover:text-green-400 transition-all duration-300 group"
              >
                <Vote className="w-5 h-5 group-hover:scale-110 transition-transform" />

                <span className="font-medium text-sm">Mes votes</span>

                <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  setPasswordDialogOpen(true);
                }}
                className="group flex items-center gap-3 rounded-xl p-3 text-left text-slate-300 transition-all duration-300 hover:bg-white/5 hover:text-green-400"
              >
                <KeyRound className="h-5 w-5" />
                <span className="font-medium text-sm">Modifier le mot de passe</span>
                <ChevronRight className="ml-auto h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
              </button>

              {/* SEPARATOR */}
              <div className="flex items-center gap-3 mt-6 mb-3">
                <div className="h-px bg-white/10 flex-1" />

                <p className="text-[10px] uppercase tracking-[3px] text-green-400 font-bold">
                  Administration
                </p>

                <div className="h-px bg-white/10 flex-1" />
              </div>

              {/* SIDEBAR LINKS */}

              <Link
                to="/usercommune"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 rounded-xl text-slate-300 hover:bg-white/5 hover:text-green-400 transition-all duration-300 group"
              >
                <UserPlus className="w-5 h-5 group-hover:scale-110 transition-transform" />

                <span className="font-medium text-sm">Nommer un agent</span>

                <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>

              <Link
                to="/assigner"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 rounded-xl text-slate-300 hover:bg-white/5 hover:text-green-400 transition-all duration-300 group"
              >
                <ClipboardList className="w-5 h-5 group-hover:scale-110 transition-transform" />

                <span className="font-medium text-sm">
                  Assigner un signalement
                </span>

                <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>

              <Link
                to="/macommune"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 rounded-xl text-slate-300 hover:bg-white/5 hover:text-green-400 transition-all duration-300 group"
              >
                <MapPinned className="w-5 h-5 group-hover:scale-110 transition-transform" />

                <span className="font-medium text-sm">Ma commune</span>

                <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>

              <Link
                to="/agentsign"
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 rounded-xl text-slate-300 hover:bg-white/5 hover:text-green-400 transition-all duration-300 group"
              >
                <Users className="w-5 h-5 group-hover:scale-110 transition-transform" />

                <span className="font-medium text-sm">
                  Agents et signalements
                </span>

                <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </div>
          </div>

          {/* Drawer footer */}
          <div className="p-5 border-t border-white/10">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
              <ShieldCheck className="w-5 h-5 text-green-400" />

              <div>
                <p className="text-xs text-white font-semibold">
                  Espace sécurisé
                </p>

                <p className="text-[10px] text-slate-400">
                  Allô Mairie • QuartierAlerte
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ================= MAIN LAYOUT ================= */}

      <div className="flex w-full flex-1 pt-16">
        {/* ================= DESKTOP SIDEBAR ================= */}

        <aside className="hidden md:flex fixed top-16 left-0 h-[calc(100vh-4rem)] w-56 lg:w-64 2xl:w-[290px] bg-[#0f172a] flex-col items-center py-8 px-5 gap-10 shadow-xl shadow-slate-900/10 z-40">
          {/* Sidebar branding */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 shadow-lg shadow-green-950/20">
              <UserStar className="w-9 h-9 text-green-400" />

              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-4 border-[#0f172a]" />
            </div>

            <div className="text-center">
              <h1 className="text-2xl font-black text-white">Administration</h1>

              <p className="text-xs text-slate-400 mt-1">
                Gestion du portail citoyen
              </p>
            </div>
          </div>

          {/* Sidebar navigation */}
          <nav className="w-full flex flex-col gap-2">
            <p className="text-[10px] uppercase tracking-[3px] text-slate-500 font-bold px-3 mb-2">
              Gestion
            </p>

            <Link
              to="/usercommune"
              className="group flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-300 hover:text-green-400 hover:bg-white/5 transition-all duration-300"
            >
              <UserPlus className="w-5 h-5 group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-300" />

              <span className="text-sm font-medium">Nommer un agent</span>

              <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
            </Link>

            <Link
              to="/assigner"
              className="group flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-300 hover:text-green-400 hover:bg-white/5 transition-all duration-300"
            >
              <ClipboardList className="w-5 h-5 group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-300" />

              <span className="text-sm font-medium">
                Assigner un signalement
              </span>

              <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
            </Link>

            <Link
              to="/macommune"
              className="group flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-300 hover:text-green-400 hover:bg-white/5 transition-all duration-300"
            >
              <MapPinned className="w-5 h-5 group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-300" />

              <span className="text-sm font-medium">Ma commune</span>

              <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
            </Link>

            <Link
              to="/agentsign"
              className="group flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-300 hover:text-green-400 hover:bg-white/5 transition-all duration-300"
            >
              <Users className="w-5 h-5 group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-300" />

              <span className="text-sm font-medium">
                Agents et signalements
              </span>

              <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
            </Link>
          </nav>

          {/* Sidebar bottom */}
          <div className="mt-auto w-full">
            <div className="rounded-2xl border border-green-500/10 bg-green-500/5 p-4">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="w-4 h-4 text-green-400" />

                <span className="text-xs font-bold text-green-400">
                  Panel sécurisé
                </span>
              </div>

              <p className="text-[11px] leading-5 text-slate-400">
                Administration et gestion des services citoyens.
              </p>
            </div>
          </div>
        </aside>

        {/* ================= CONTENT ================= */}

        <main className="h-[calc(100vh-4rem)] min-h-0 flex-1 min-w-0 w-full overflow-y-auto overscroll-y-contain md:ml-56 lg:ml-64 2xl:ml-[290px] p-4 sm:p-6 lg:p-8 flex flex-col">
          <div className="w-full flex-1 rounded-2xl transition-all duration-300">
            <Outlet />
          </div>

          <Footer />
        </main>
      </div>
      {passwordDialogOpen && (
        <UpdatePasswordDialog onClose={() => setPasswordDialogOpen(false)} />
      )}
    </div>
  );
};

export default AdminDashboard;
