import { Outlet } from "react-router";
import House from  "../../../../public/eb59cab6-2d75-43b3-8180-20fa112612e8.jpg";
import shieldCheck from  "../../../../public/shield-check-svgrepo-com.svg";
import Footer from "./Footer";


const NavBar = () => {
  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <header className="fixed inset-x-0 top-0 z-[1000] flex min-h-16 w-full items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6 lg:px-16">
        <div className="flex min-w-0 items-center gap-2">
          <img src={House} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover sm:h-12 sm:w-12" />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-[#0f172a] sm:text-xl">
              Allô Mairie
            </h1>
            <p className="hidden text-xs font-medium text-[#64748b] sm:block">
              QuartierAlerte · Service Citoyen
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 rounded-xl bg-green-50 px-2.5 py-2 text-[#116534] sm:px-3">
          <img src={shieldCheck} alt="" className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
          <span className="hidden text-xs font-semibold sm:block sm:text-sm">
            Portail officiel sécurisé
          </span>
          <span className="sr-only sm:hidden">Portail officiel sécurisé</span>
        </div>
      </header>
      <main className="w-full flex-1 pt-16">
        <Outlet />
      </main>
      <Footer />

    </div>

  );
};

export default NavBar;
