import { Router } from "express";
import {
    getCurrentSchool,
    handleCreateSchool,
    handleListSchools,
    updateCurrentSchool,
} from "../controllers/schoolController.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { checkCache, invalidateCache } from "../middleware/redisCache.js";

const router = Router();

router.get("/current", checkCache((req) => `school:${req.schoolSlug || "ujaas"}:profile`, 300), getCurrentSchool);
router.put(
    "/current",
    authenticate,
    requireRole("admin"),
    invalidateCache((req) => [`school:${req.schoolSlug || "ujaas"}:profile`, `school:${req.schoolSlug || "ujaas"}:public:landing`]),
    updateCurrentSchool
);

router.get("/", authenticate, requireRole("admin"), handleListSchools);
router.post("/", authenticate, requireRole("admin"), handleCreateSchool);

export default router;
