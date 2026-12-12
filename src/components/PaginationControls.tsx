import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMetadata } from "../services/pagination";

type PaginationControlsProps = {
  pagination: PaginationMetadata;
  onPageChange: (page: number) => void;
  loading?: boolean;
};

const PaginationControls = ({
  pagination,
  onPageChange,
  loading = false,
}: PaginationControlsProps) => {
  const { page, limit, total, totalPages } = pagination;
  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);
  const safeTotalPages = Math.max(1, totalPages);

  return (
    <nav
      aria-label="Pagination de la liste"
      className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-slate-600" aria-live="polite">
        {total === 0
          ? "Aucun résultat"
          : `Résultats ${firstItem} à ${lastItem} sur ${total}`}
      </p>
      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={loading || page <= 1}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Précédent
        </button>
        <span className="min-w-20 text-center text-sm font-semibold text-slate-700">
          Page {Math.min(page, safeTotalPages)} / {safeTotalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={loading || page >= totalPages}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Suivant
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};

export default PaginationControls;
