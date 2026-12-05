import {
    createSchool,
    getSchoolBySlug,
    listSchools,
    updateSchoolBySlug,
} from "../services/schoolService.js";

export async function getCurrentSchool(req, res) {
    try {
        const requestedSlug = req.query?.school || req.headers["x-school-slug"] || req.schoolSlug || "ujaas";
        const school = await getSchoolBySlug(String(requestedSlug));
        return res.status(200).json({ school });
    } catch (error) {
        return res.status(500).json({ message: "failed to load school profile", error: error.message });
    }
}

export async function updateCurrentSchool(req, res) {
    try {
        const slug = req.schoolSlug || req.headers["x-school-slug"] || "ujaas";
        const updated = await updateSchoolBySlug(String(slug), req.body || {});
        return res.status(200).json({ school: updated });
    } catch (error) {
        return res.status(500).json({ message: "failed to update school profile", error: error.message });
    }
}

export async function handleListSchools(_req, res) {
    try {
        const schools = await listSchools();
        return res.status(200).json({ schools });
    } catch (error) {
        return res.status(500).json({ message: "failed to list schools", error: error.message });
    }
}

export async function handleCreateSchool(req, res) {
    try {
        const created = await createSchool(req.body || {});
        return res.status(201).json({ school: created });
    } catch (error) {
        return res.status(400).json({ message: error.message || "failed to create school" });
    }
}
