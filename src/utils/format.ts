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
  return error instanceof Error ? error.message : "Wystąpił nieoczekiwany błąd.";
}
