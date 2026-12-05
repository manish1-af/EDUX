-- Incremental Multi-Tenant School Foundation Migration
-- Safe and idempotent: preserves existing UJAAS data under a default tenant.

CREATE TABLE IF NOT EXISTS public.schools (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    name text NOT NULL,
    tagline text DEFAULT 'Empowering Students for a Brighter Tomorrow',
    board_type text DEFAULT 'CBSE / ICSE / State Board',
    theme_preset text DEFAULT 'royal-indigo',
    primary_color text DEFAULT '#3730a3',
    accent_color text DEFAULT '#0f766e',
    contact_phone text DEFAULT '+91 98765 43210',
    contact_email text DEFAULT 'info@schoolportal.edu',
    contact_address text DEFAULT 'Main Campus Road',
    logo_url text,
    status text NOT NULL DEFAULT 'active',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.schools (slug, name, tagline, board_type, theme_preset)
VALUES (
    'ujaas',
    'EduX',
    'Modern School Management & Academic Excellence Platform',
    'CBSE / ICSE / State Board',
    'emerald-scholar'
)
ON CONFLICT (slug) DO NOTHING;

DO $$
DECLARE
    default_school_id uuid;
    tbl text;
    tenant_tables text[] := ARRAY[
        'users',
        'batches',
        'subjects',
        'tests',
        'dpps',
        'notes',
        'question_bank_files',
        'notifications',
        'landing_courses',
        'landing_faculty',
        'landing_achievers',
        'landing_visions',
        'prospect_queries'
    ];
BEGIN
    SELECT id INTO default_school_id FROM public.schools WHERE slug = 'ujaas' LIMIT 1;

    FOREACH tbl IN ARRAY tenant_tables LOOP
        IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = tbl
        ) THEN
            EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS school_id uuid REFERENCES public.schools(id)', tbl);
            EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_school_id ON public.%I (school_id)', tbl, tbl);
            IF default_school_id IS NOT NULL THEN
                EXECUTE format('UPDATE public.%I SET school_id = $1 WHERE school_id IS NULL', tbl) USING default_school_id;
            END IF;
        END IF;
    END LOOP;
END $$;
