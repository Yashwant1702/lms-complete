import express from "express";
import {
    changePassword,
    deleteProfile,
    forgotPassword,
    getProfile,
    login,
    logout,
    resetPassword,
    signup,
    updateProfile,
    getAllUsers,
    getUserById,
    updateUserRole,
    deactivateUser,
    activateUser,
    deleteUser,
    createUser,
    getUserStats,
    bulkUpdateUsers
} from "../controller/userController.js";
import { isLoggedIn, authorizedRole, authorizedPermission, checkAccountStatus } from "../middleware/authMiddleware.js";
import upload from "../middleware/multer.js";

const router = express.Router()

// Public routes
router.post("/signup", upload.single("avatar"), signup)
router.post("/login", login)
router.get("/logout", logout)
router.post("/forgot-password", forgotPassword)
router.post("/reset/:resetToken", resetPassword)

// Protected routes
router.get("/myprofile", isLoggedIn, checkAccountStatus, getProfile)
router.put("/change-password", isLoggedIn, checkAccountStatus, changePassword)
router.put("/update", isLoggedIn, checkAccountStatus, upload.single("avatar"), updateProfile)
router.delete("/delete-profile", isLoggedIn, checkAccountStatus, deleteProfile)

// Admin/HR Management Routes
router.get("/admin/all-users", isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR'), getAllUsers)
router.get("/admin/stats", isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR'), getUserStats)
router.post("/admin/create-user", isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR'), upload.single("avatar"), createUser)
router.get("/admin/user/:id", isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR'), getUserById)
router.put("/admin/user/:id/role", isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN'), updateUserRole)
router.put("/admin/user/:id/deactivate", isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR'), deactivateUser)
router.put("/admin/user/:id/activate", isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR'), activateUser)
router.delete("/admin/user/:id", isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN'), deleteUser)
router.put("/admin/bulk-update", isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR'), bulkUpdateUsers)

export default router