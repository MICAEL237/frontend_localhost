import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type Type = "password" | "text" | "file"| "number";

type Input = {
  type: Type;
  placeHolder: string;
  label?: string;
  accept?: string;
  ClassName?: string;
  error?: string | undefined;
  valeur?: string | number
  // onchange?: st
};

const Input = ({
  type,
  placeHolder,
  label,
  valeur,
  ClassName,
  error,
  ...props
}: Input) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputType = type === "password" && showPassword ? "text" : type;

  return (
    <div className="flex w-full flex-col items-start justify-center gap-2">
      {label && (
        <label className="text-xs font-semibold tracking-wide text-[#0f172a]">
          {label}
        </label>
      )}
      <div className="relative w-full">
        <input
          type={inputType}
          placeholder={placeHolder}
          value={valeur}
          className={`h-12 w-full rounded-xl border border-white/15 bg-white/[0.08] px-4 pr-12 text-sm text-[#0f172a] outline-none placeholder:text-slate-400 transition-all duration-300 hover:border-green-300/35 hover:bg-white/[0.11] focus:border-green-400/70 focus:bg-white/[0.13] focus:ring-4 focus:ring-green-400/10 ${ClassName ?? ""}`}
          {...props}
        />

        {type === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-300 transition-colors duration-200 hover:bg-white/10 hover:text-green-300 focus:outline-none focus:ring-2 focus:ring-green-400/40"
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {error && (
        <span className="min-h-3 text-[10px] text-red-300">{error}</span>
      )}
    </div>
  );
};


export default Input