import { Router } from "express"
import { completeLesson, getProgress } from "../controller/progressController.js"
import { isLoggedIn } from "../middleware/authMiddleware.js"

const router = Router()

router.get("/:courseId", isLoggedIn, getProgress)
router.post("/lesson/complete", isLoggedIn, completeLesson)

export default router
