import { getSchoolBySlug } from "../services/schoolService.js";

function extractSlugFromHost(hostHeader = "") {
    const host = String(hostHeader || "").split(":")[0].trim().toLowerCase();
    if (!host || host === "localhost" || host === "127.0.0.1" || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
        return null;
    }

    const parts = host.split(".").filter(Boolean);
    if (parts.length >= 3 && parts[0] !== "www" && parts[0] !== "api") {
        return parts[0];
    }
    return null;
}

/**
 * Resolves the active school tenant from header (`X-School-Slug`), query (`?school=`),
 * or subdomain, falling back cleanly to the default school (`ujaas`) so existing
 * single-tenant deployments keep working without extra configuration.
 */
export async function resolveTenant(req, _res, next) {
    try {
        const headerSlug = req.headers["x-school-slug"];
        const querySlug = req.query?.school;
        const hostSlug = extractSlugFromHost(req.headers.host);
        const requestedSlug = headerSlug || querySlug || hostSlug || process.env.DEFAULT_SCHOOL_SLUG || "ujaas";

        const school = await getSchoolBySlug(String(requestedSlug));
        req.tenant = school;
        req.schoolId = school?.id || null;
        req.schoolSlug = school?.slug || "ujaas";
    } catch (error) {
        console.warn("Tenant resolution fallback:", error.message);
        req.tenant = {
            id: null,
            slug: "ujaas",
            name: "UJAAS",
            themePreset: "royal-indigo",
        };
        req.schoolId = null;
        req.schoolSlug = "ujaas";
    }
    next();
}
