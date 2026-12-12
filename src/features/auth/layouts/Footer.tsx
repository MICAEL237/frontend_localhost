import House from "../../../../public/eb59cab6-2d75-43b3-8180-20fa112612e8.jpg";
import { ShieldCheck } from "lucide-react";

const Footer = () => (
  <footer className="relative z-10 mt-auto w-full border-t border-slate-200 bg-white/90 px-4 py-5 shadow-sm backdrop-blur-xl sm:px-6 lg:px-8">
    <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 sm:flex-row">
      <div className="flex items-center gap-2">
        <img
          src={House}
          alt="Allô Mairie"
          className="h-9 w-9 rounded-lg object-cover"
        />
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-bold text-[#0f172a]">Allô Mairie</span>
          <span className="text-[10px] text-[#64748b]">
            QuartierAlerte · Service citoyen
          </span>
        </div>
      </div>

      <p className="text-center text-xs text-[#64748b]">
        © {new Date().getFullYear()} Allô Mairie.
        <span className="font-medium text-[#116534]">
          {" "}
          Ensemble pour nos communes.
        </span>
      </p>

      <div className="flex items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3 py-2">
        <ShieldCheck className="h-4 w-4 text-[#15803d]" />
        <span className="text-xs font-semibold text-[#116534]">
          Plateforme sécurisée
        </span>
      </div>
    </div>
  </footer>
);

export default Footer;