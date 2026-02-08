import { Router } from "express"
import { createLesson, deleteLesson, getLessonsByCourse, updateLesson } from "../controller/lessonController.js"
import { authorizedRole, isLoggedIn } from "../middleware/authMiddleware.js"
import upload from "../middleware/multer.js"

const router = Router()

router.post("/", isLoggedIn, authorizedRole("ADMIN", "TRAINER"), upload.single("video"), createLesson)
router.get("/course/:courseId", isLoggedIn, getLessonsByCourse)
router.put("/:lessonId", isLoggedIn, authorizedRole("ADMIN", "TRAINER"), upload.single("video"), updateLesson)
router.delete("/:lessonId", isLoggedIn, authorizedRole("ADMIN", "TRAINER"), deleteLesson)

export default router
