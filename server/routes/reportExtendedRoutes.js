import express from "express";
import { getSystemAnalytics, getEnrollmentAnalytics, getCourseProgressAnalytics, exportAnalyticsToCSV } from "../controller/reportExtendedController.js";
import { isLoggedIn, authorizedRole } from "../middleware/authMiddleware.js";

const router = express.Router()

// Analytics endpoints (admin/superadmin only)
router.get("/analytics/system", isLoggedIn, authorizedRole("ADMIN", "SUPER_ADMIN"), getSystemAnalytics)
router.get("/analytics/enrollments", isLoggedIn, authorizedRole("ADMIN", "SUPER_ADMIN"), getEnrollmentAnalytics)
router.get("/analytics/course-progress", isLoggedIn, authorizedRole("ADMIN", "SUPER_ADMIN"), getCourseProgressAnalytics)
router.get("/analytics/course-progress/:courseId", isLoggedIn, authorizedRole("ADMIN", "SUPER_ADMIN"), getCourseProgressAnalytics)

// CSV export endpoint (admin/superadmin only)
router.get("/export", isLoggedIn, authorizedRole("ADMIN", "SUPER_ADMIN"), exportAnalyticsToCSV)

export default router