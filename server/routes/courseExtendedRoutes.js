import express from "express";
import { updateCourseStatus, updateCourseModules, addModuleToCourse, addLessonToModule } from "../controller/courseExtendedController.js";
import { isLoggedIn, authorizedRole } from "../middleware/authMiddleware.js";

const router = express.Router()

// Course status management (admin/trainer only)
router.put("/:id/status", isLoggedIn, authorizedRole("ADMIN", "TRAINER", "SUPER_ADMIN"), updateCourseStatus)

// Course modules management (admin/trainer only)
router.put("/:id/modules", isLoggedIn, authorizedRole("ADMIN", "TRAINER", "SUPER_ADMIN"), updateCourseModules)
router.post("/:id/modules", isLoggedIn, authorizedRole("ADMIN", "TRAINER", "SUPER_ADMIN"), addModuleToCourse)
router.post("/:id/modules/:moduleIndex/lessons", isLoggedIn, authorizedRole("ADMIN", "TRAINER", "SUPER_ADMIN"), addLessonToModule)

export default router