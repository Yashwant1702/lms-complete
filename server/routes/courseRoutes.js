import { Router } from 'express'
import { addLecturesToCourse, createCourse, deleteCourse, deleteLectures, getAllCourses, getLectures, updateCourse, updateLectures } from '../controller/courseController.js'
import { authorizedRole, isLoggedIn, verifySubscription, authorizedPermission } from "../middleware/authMiddleware.js";
import upload from '../middleware/multer.js'
const router = Router()

// Public route - anyone can view courses
router.get('/', getAllCourses)

// Course management routes
router.post('/newcourse',
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'),
    authorizedPermission('course:create'),
    upload.single("thumbnail"),
    createCourse
)

router.put('/:id',
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'),
    authorizedPermission('course:update'),
    upload.single("thumbnail"),
    updateCourse
)

router.delete('/:id',
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN'),
    authorizedPermission('course:delete'),
    deleteCourse
)

// Course content routes
router.get("/:id",
    isLoggedIn,
    verifySubscription,
    getLectures
)

router.post('/:id',
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'),
    authorizedPermission('course:update'),
    upload.single("lecture"),
    addLecturesToCourse
)

router.put('/lectures/:id/:lectureId',
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'),
    authorizedPermission('course:update'),
    upload.single("lecture"),
    updateLectures
)

router.delete('/lectures/:id/:lectureId',
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'),
    authorizedPermission('course:update'),
    deleteLectures
)

export default router