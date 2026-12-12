type Type = "submit" | "button";

type button = {
  label?: string;
  type: Type;
  className?: string;
  isLoading?: boolean;
};

const Button = ({ label, type, isLoading, className }: button) => {
  return (
    <button
      type={type}
      className={`btn h-12 w-full border-0 bg-green-500 text-sm font-bold text-[#071b16] shadow-lg shadow-green-950/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-400 hover:shadow-xl hover:shadow-green-950/30 disabled:opacity-70 ${className ?? ""}`}
    >
      {isLoading ? "chargement..." : label}
    </button>
  );
};

export default Button;

// #f1f5f
