import { Router } from "express"
import { certificateIssuanceReport, courseResultsReport, quizPerformanceReport } from "../controller/reportController.js"
import { authorizedRole, isLoggedIn, authorizedPermission } from "../middleware/authMiddleware.js"

const router = Router()

// Quiz performance report - Admin/Trainer/HR only
router.get("/quizzes",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'),
    authorizedPermission('report:view'),
    quizPerformanceReport
)

// Certificate issuance report - Admin/Trainer/HR only
router.get("/certificates",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'),
    authorizedPermission('report:view'),
    certificateIssuanceReport
)

// Course results report - Admin/Trainer/HR only
router.get("/course/:courseId",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'),
    authorizedPermission('report:view'),
    courseResultsReport
)

export default router