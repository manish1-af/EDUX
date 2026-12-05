const rawApiBaseUrl = (import.meta as any).env?.VITE_API_URL?.trim();

export const API_BASE_URL =
  rawApiBaseUrl && rawApiBaseUrl.length > 0 ? rawApiBaseUrl.replace(/\/$/, "") : "";

const SCHOOL_SLUG_KEY = "edutechSchoolSlug";

export function getSchoolSlug(): string {
  if (typeof window === "undefined") return "ujaas";

  const params = new URLSearchParams(window.location.search);
  const querySlug = params.get("school")?.trim().toLowerCase();
  if (querySlug) {
    window.localStorage.setItem(SCHOOL_SLUG_KEY, querySlug);
    return querySlug;
  }

  const stored = window.localStorage.getItem(SCHOOL_SLUG_KEY)?.trim().toLowerCase();
  return stored || "ujaas";
}

export function setSchoolSlug(slug: string): void {
  if (typeof window === "undefined") return;
  const clean = slug.trim().toLowerCase();
  if (clean) {
    window.localStorage.setItem(SCHOOL_SLUG_KEY, clean);
  }
}
