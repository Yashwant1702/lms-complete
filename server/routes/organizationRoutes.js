import express from "express";
import { getOrganization, updateOrganization } from "../controller/organizationController.js";
import { isLoggedIn, authorizedRole } from "../middleware/authMiddleware.js";
import upload from "../middleware/multer.js";

const router = express.Router()

router.get("/settings/organization", isLoggedIn, getOrganization)
router.put("/settings/organization", isLoggedIn, authorizedRole("SUPER_ADMIN"), upload.single("logo"), updateOrganization)

export default router