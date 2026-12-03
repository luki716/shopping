export function formatProductCount(count: number): string {
  const lastTwoDigits = count % 100;
  const label = count === 1
    ? "produkt"
    : count % 10 >= 2 && count % 10 <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)
      ? "produkty"
      : "produktów";

  return `${count} ${label}`;
}

export function getErrorMessage(error: unknown): string {
  if (typeof error === "string" && error.trim()) return error;

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    const parts = [error.message];
    if ("details" in error && typeof error.details === "string" && error.details) {
      parts.push(error.details);
    }
    if ("hint" in error && typeof error.hint === "string" && error.hint) {
      parts.push(`Podpowiedź: ${error.hint}`);
    }
    if ("code" in error && typeof error.code === "string" && error.code) {
      parts.push(`Kod: ${error.code}`);
    }
    return parts.join(" ");
  }

  return "Wystąpił nieoczekiwany błąd.";
}
