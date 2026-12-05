import { pool } from "../db/index.js";

const DEFAULT_SLUG = (process.env.DEFAULT_SCHOOL_SLUG || "ujaas").toLowerCase();

export const DEFAULT_SCHOOL_PROFILE = {
    id: null,
    slug: DEFAULT_SLUG,
    name: "EduX",
    tagline: "Modern School Management & Academic Excellence Platform",
    boardType: "CBSE / ICSE / State Board",
    themePreset: "emerald-scholar",
    primaryColor: "#114b38",
    accentColor: "#05b67a",
    contact: {
        phone: "+91 98765 43210",
        email: "admissions@edux.edu",
        address: "Main Academic Campus",
    },
    logoUrl: null,
    status: "active",
};

function mapSchoolRow(row) {
    if (!row) return { ...DEFAULT_SCHOOL_PROFILE };
    return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        tagline: row.tagline || DEFAULT_SCHOOL_PROFILE.tagline,
        boardType: row.board_type || DEFAULT_SCHOOL_PROFILE.boardType,
        themePreset: row.theme_preset || DEFAULT_SCHOOL_PROFILE.themePreset,
        primaryColor: row.primary_color || DEFAULT_SCHOOL_PROFILE.primaryColor,
        accentColor: row.accent_color || DEFAULT_SCHOOL_PROFILE.accentColor,
        contact: {
            phone: row.contact_phone || DEFAULT_SCHOOL_PROFILE.contact.phone,
            email: row.contact_email || DEFAULT_SCHOOL_PROFILE.contact.email,
            address: row.contact_address || DEFAULT_SCHOOL_PROFILE.contact.address,
        },
        logoUrl: row.logo_url || null,
        status: row.status || "active",
    };
}

export async function schoolsTableExists() {
    try {
        const res = await pool.query(
            `SELECT EXISTS (
                SELECT 1
                FROM information_schema.tables
                WHERE table_schema = 'public' AND table_name = 'schools'
            ) AS exists`
        );
        return res.rows[0]?.exists === true;
    } catch {
        return false;
    }
}

export async function getSchoolBySlug(slug = DEFAULT_SLUG) {
    const normalized = String(slug || DEFAULT_SLUG).trim().toLowerCase() || DEFAULT_SLUG;
    if (!(await schoolsTableExists())) {
        return { ...DEFAULT_SCHOOL_PROFILE, slug: normalized };
    }

    const res = await pool.query(
        `SELECT id, slug, name, tagline, board_type, theme_preset, primary_color, accent_color,
                contact_phone, contact_email, contact_address, logo_url, status
         FROM schools
         WHERE slug = $1
         LIMIT 1`,
        [normalized]
    );

    if (res.rowCount > 0) {
        return mapSchoolRow(res.rows[0]);
    }

    const fallback = await pool.query(
        `SELECT id, slug, name, tagline, board_type, theme_preset, primary_color, accent_color,
                contact_phone, contact_email, contact_address, logo_url, status
         FROM schools
         ORDER BY created_at ASC
         LIMIT 1`
    );

    return fallback.rowCount > 0 ? mapSchoolRow(fallback.rows[0]) : { ...DEFAULT_SCHOOL_PROFILE, slug: normalized };
}

export async function listSchools() {
    if (!(await schoolsTableExists())) {
        return [{ ...DEFAULT_SCHOOL_PROFILE }];
    }

    const res = await pool.query(
        `SELECT id, slug, name, tagline, board_type, theme_preset, primary_color, accent_color,
                contact_phone, contact_email, contact_address, logo_url, status
         FROM schools
         ORDER BY created_at ASC`
    );
    return res.rows.map(mapSchoolRow);
}

export async function createSchool(payload) {
    if (!(await schoolsTableExists())) {
        throw new Error("schools table not migrated yet; run 001_multi_tenant_schools.sql");
    }

    const slug = String(payload.slug || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");

    if (!slug || !payload.name) {
        throw new Error("school slug and name are required");
    }

    const res = await pool.query(
        `INSERT INTO schools (
            slug, name, tagline, board_type, theme_preset, primary_color, accent_color,
            contact_phone, contact_email, contact_address, logo_url
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id, slug, name, tagline, board_type, theme_preset, primary_color, accent_color,
                  contact_phone, contact_email, contact_address, logo_url, status`,
        [
            slug,
            String(payload.name).trim(),
            payload.tagline || DEFAULT_SCHOOL_PROFILE.tagline,
            payload.boardType || DEFAULT_SCHOOL_PROFILE.boardType,
            payload.themePreset || DEFAULT_SCHOOL_PROFILE.themePreset,
            payload.primaryColor || DEFAULT_SCHOOL_PROFILE.primaryColor,
            payload.accentColor || DEFAULT_SCHOOL_PROFILE.accentColor,
            payload.contact?.phone || DEFAULT_SCHOOL_PROFILE.contact.phone,
            payload.contact?.email || DEFAULT_SCHOOL_PROFILE.contact.email,
            payload.contact?.address || DEFAULT_SCHOOL_PROFILE.contact.address,
            payload.logoUrl || null,
        ]
    );

    return mapSchoolRow(res.rows[0]);
}

export async function updateSchoolBySlug(slug, payload) {
    if (!(await schoolsTableExists())) {
        return {
            ...DEFAULT_SCHOOL_PROFILE,
            ...payload,
            slug: slug || DEFAULT_SLUG,
            contact: {
                ...DEFAULT_SCHOOL_PROFILE.contact,
                ...(payload.contact || {}),
            },
        };
    }

    const existing = await getSchoolBySlug(slug);
    if (!existing.id) {
        return createSchool({ slug: slug || DEFAULT_SLUG, ...payload });
    }

    const res = await pool.query(
        `UPDATE schools
         SET name = COALESCE($2, name),
             tagline = COALESCE($3, tagline),
             board_type = COALESCE($4, board_type),
             theme_preset = COALESCE($5, theme_preset),
             primary_color = COALESCE($6, primary_color),
             accent_color = COALESCE($7, accent_color),
             contact_phone = COALESCE($8, contact_phone),
             contact_email = COALESCE($9, contact_email),
             contact_address = COALESCE($10, contact_address),
             logo_url = COALESCE($11, logo_url),
             updated_at = now()
         WHERE id = $1
         RETURNING id, slug, name, tagline, board_type, theme_preset, primary_color, accent_color,
                   contact_phone, contact_email, contact_address, logo_url, status`,
        [
            existing.id,
            payload.name ?? null,
            payload.tagline ?? null,
            payload.boardType ?? null,
            payload.themePreset ?? null,
            payload.primaryColor ?? null,
            payload.accentColor ?? null,
            payload.contact?.phone ?? null,
            payload.contact?.email ?? null,
            payload.contact?.address ?? null,
            payload.logoUrl ?? null,
        ]
    );

    return mapSchoolRow(res.rows[0]);
}
