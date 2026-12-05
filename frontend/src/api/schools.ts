import { API_BASE_URL, getSchoolSlug } from "./base";
import { getAuthHeaders } from "./auth";
import type { ThemePreset } from "../theme";

export interface SchoolBranding {
  id?: string | null;
  slug: string;
  name: string;
  tagline: string;
  boardType: string;
  themePreset: ThemePreset;
  primaryColor?: string;
  accentColor?: string;
  contact: {
    phone: string;
    email: string;
    address: string;
  };
  logoUrl?: string | null;
  status?: string;
}

export const DEFAULT_SCHOOL_BRANDING: SchoolBranding = {
  id: null,
  slug: "ujaas",
  name: "EduX",
  tagline: "Modern School Management & Academic Excellence Platform",
  boardType: "CBSE / ICSE / State Board",
  themePreset: "emerald-scholar",
  primaryColor: "#114b38",
  accentColor: "#05b67a",
  contact: {
    phone: "+91 98765 43210",
    email: "admissions@edux.edu",
    address: "Central Academic Campus",
  },
  logoUrl: null,
  status: "active",
};

export async function fetchCurrentSchool(): Promise<SchoolBranding> {
  const slug = getSchoolSlug();
  const response = await fetch(`${API_BASE_URL}/api/schools/current?school=${encodeURIComponent(slug)}`, {
    credentials: "include",
    headers: {
      "X-School-Slug": slug,
    },
  });
  if (!response.ok) {
    return DEFAULT_SCHOOL_BRANDING;
  }
  const data = await response.json().catch(() => ({}));
  return {
    ...DEFAULT_SCHOOL_BRANDING,
    ...(data?.school || {}),
    contact: {
      ...DEFAULT_SCHOOL_BRANDING.contact,
      ...(data?.school?.contact || {}),
    },
  };
}

export async function updateCurrentSchool(payload: Partial<SchoolBranding>): Promise<SchoolBranding> {
  const slug = getSchoolSlug();
  const response = await fetch(`${API_BASE_URL}/api/schools/current`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-School-Slug": slug,
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to update school branding");
  }
  return data.school;
}
