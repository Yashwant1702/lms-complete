import express from "express";
import { getNotifications, markAsRead, markAllAsRead, getUnreadCount } from "../controller/notificationController.js";
import { isLoggedIn } from "../middleware/authMiddleware.js";

const router = express.Router()

router.get("/", isLoggedIn, getNotifications)
router.get("/unread-count", isLoggedIn, getUnreadCount)
router.put("/:notificationId/read", isLoggedIn, markAsRead)
router.put("/read-all", isLoggedIn, markAllAsRead)

export default router