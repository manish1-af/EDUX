# School SaaS Conversion & UI Overhaul Log

Living tracker built on top of `CODEBASE_NOTES.md` and `PROJECT_CHECKLIST.md` to document the transition from a single-institute coaching platform (**UJAAS**) to a multi-tenant, white-label school product (**EduX** default branding).

---

## 1. Multi-Tenant Backend Foundation (`backend/`)

- [x] **Additive Tenant Schema Migration (`backend/migrations/001_multi_tenant_schools.sql`):**
  - Added `public.schools` table (`id`, `slug`, `name`, `tagline`, `board_type`, `theme_preset`, `primary_color`, `accent_color`, `contact_*`, `logo_url`, `status`).
  - Seeded default tenant row (`slug = 'ujaas'`, display `name = 'EduX'`) with `ON CONFLICT (slug) DO NOTHING`.
  - Added `school_id uuid REFERENCES public.schools(id)` and indexes across core tables (`users`, `batches`, `subjects`, `tests`, `dpps`, `notes`, `question_bank_files`, `notifications`, `landing_courses`, `landing_faculty`, `landing_achievers`, `landing_visions`, `prospect_queries`) and backfilled existing records.
- [x] **Tenant Resolution Middleware (`backend/src/middleware/tenant.js`):**
  - Resolves school tenant via `X-School-Slug` header, `?school=` query parameter, or subdomain, with safe fallback to the default school so existing single-tenant DBs continue running cleanly.
- [x] **School Profile & Onboarding API (`backend/src/services/schoolService.js`, `backend/src/controllers/schoolController.js`, `backend/src/routes/schoolRoutes.js`):**
  - `GET /api/schools/current`: public school branding & theme metadata.
  - `PUT /api/schools/current`: admin update for school name, tagline, board type, theme preset, and contact details.
  - `GET /api/schools` & `POST /api/schools`: list and onboard new schools.
- [x] **JWT & Redis Tenant Isolation (`backend/src/services/authService.js`, `backend/src/controllers/authController.js`, `backend/src/middleware/redisCache.js`):**
  - Access and refresh JWT tokens carry `schoolId` when available.
  - `checkCache` and `invalidateCache` automatically namespace keys under `school:<slug>:...` via `tenantCacheKey(req, key)`.

---

## 2. Claymorphic Official UI/UX & Responsive Overhaul (`frontend/`)

- [x] **Official Multi-Theme & Claymorphism System (`frontend/src/theme.tsx`, `frontend/src/styles/globals.css`, `frontend/src/components/ThemeSwitcherPill.tsx`):**
  - Added 4 official school theme presets (`royal-indigo`, `emerald-scholar`, `warm-terracotta`, `sapphire-crest`) plus Light/Dark mode switching.
  - Added claymorphic utility classes (`.clay-card`, `.clay-card-tinted`, `.clay-card-interactive`, `.clay-pill`, `.clay-button-primary`, `.clay-button-secondary`, `.clay-input`) with dual inner highlights and soft outer depth.
  - Enforced `overflow-x: clip` and responsive container rules to prevent mobile element overlap.
- [x] **Rebranded Public Portal, Login & Footer (`frontend/src/components/GetStarted.tsx`, `frontend/src/components/Login.tsx`, `frontend/src/components/Footer.tsx`, `frontend/src/App.tsx`, `frontend/index.html`):**
  - Replaced coaching-specific branding with dynamic `schoolBranding` (default `EduTech`) fetched via `frontend/src/api/schools.ts`.
  - Replaced absolute-positioned desktop login buttons with a sticky claymorphic header (`Portal Login` + theme switcher + school emblem).
  - Stacked Vision cards vertically on `< 640px` mobile viewports, switched inquiry form grid to `grid-cols-1 sm:grid-cols-2`, and placed carousel controls in non-overlapping header/footer bars.
  - Enabled `<MotionConfig reducedMotion="user">` in `App.tsx` so smooth `motion/react` animations play cleanly.

---

## 3. Next Planned Steps

- [ ] Apply `001_multi_tenant_schools.sql` to target PostgreSQL instance and enforce `WHERE school_id = $schoolId` inside all remaining service queries (`batchService`, `studentService`, `testService`, `landingService`).
- [ ] Add `academic_years`, `classes`, `sections`, `attendance`, `fees`, and `parent` role modules.
- [ ] Upgrade internal dashboard sidebars and cards (`AdminDashboard`, `FacultyDashboard`, `StudentDashboard`) to match the claymorphic theme tokens.
