/**
 * Returns a phrase that follows the word "Listed",
 * e.g. "just now", "5 minutes ago", "3 days ago", "on Nov 3, 2026".
 */
export function timeAgo(iso?: string | null): string {
  if (!iso) return "just now";

  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "just now";

  const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000));

  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;

  return `on ${new Date(then).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })}`;
}