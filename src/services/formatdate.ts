export function formatDateFr(
  dateInput: Date | string | number | null | undefined,
): string {
  if (dateInput === null || dateInput === undefined || dateInput === "") return "";

  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
