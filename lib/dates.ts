// Fixed locale: dates render on both server and client, and a visitor's own
// locale would format them differently from the prerendered HTML.
export function formatDate(iso?: string) {
  if (!iso) return null;
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
