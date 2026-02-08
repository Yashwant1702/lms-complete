import { Router } from "express"
import { attemptQuiz, createQuiz, getMyQuizAttempts, getQuizForAttempt, getQuizStatus, getQuizzesByCourse } from "../controller/quizController.js"
import { authorizedRole, isLoggedIn, authorizedPermission } from "../middleware/authMiddleware.js"

const router = Router()

// Create quiz - Admin/Trainer only
router.post("/",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'),
    authorizedPermission('assessment:create'),
    createQuiz
)

// Get quizzes by course - All authenticated users can view
router.get("/course/:courseId", isLoggedIn, getQuizzesByCourse)

// Get my quiz attempts - Authenticated user
router.get("/attempts/me", isLoggedIn, getMyQuizAttempts)

// Get quiz for attempt - Learner/Trainer
router.get("/:quizId", isLoggedIn, getQuizForAttempt)

// Get quiz status - Authenticated user
router.get("/:quizId/status", isLoggedIn, getQuizStatus)

// Attempt quiz - Learner
router.post("/:quizId/attempt", isLoggedIn, attemptQuiz)

export default router