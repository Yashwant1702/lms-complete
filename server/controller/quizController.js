import createError from "../utils/error.js"
import Quiz from "../models/quizModel.js"
import Course from "../models/courseModel.js"
import Lesson from "../models/lessonModel.js"
import Progress from "../models/progressModel.js"
import QuizAttempt from "../models/quizAttemptModel.js"
import CertificateTemplate from "../models/certificateTemplateModel.js"
import Certificate from "../models/certificateModel.js"
import { generateCertificatePdf } from "../utils/generateCertificate.js"
import { createNotification } from "../controller/notificationController.js"
import { v2 } from "cloudinary"
import fs from "fs/promises"
import path from "path"
import crypto from "crypto"

const getOrCreateProgress = async(userId, courseId) => {
    let progress = await Progress.findOne({ user: userId, course: courseId })
    if (!progress) {
        progress = await Progress.create({
            user: userId,
            course: courseId,
            completedLessonIds: [],
            completedQuizIds: []
        })
    }
    return progress
}

const getRequiredLessonIds = async(course) => {
    if (course.completionRule && course.completionRule.requiredLessonIds && course.completionRule.requiredLessonIds.length) {
        return course.completionRule.requiredLessonIds.map((id) => id.toString())
    }
    const lessons = await Lesson.find({ course: course._id, isRequired: true })
    return lessons.map((l) => l._id.toString())
}

const getRequiredQuizIds = async(course) => {
    if (course.completionRule && course.completionRule.requiredQuizIds && course.completionRule.requiredQuizIds.length) {
        return course.completionRule.requiredQuizIds.map((id) => id.toString())
    }
    const quizzes = await Quiz.find({ course: course._id, isRequired: true, isPublished: true })
    return quizzes.map((q) => q._id.toString())
}

const issueCertificateIfEligible = async({ userId, courseId, progress }) => {
    const existing = await Certificate.findOne({ user: userId, course: courseId })
    if (existing) return existing

    const template = await CertificateTemplate.findOne({ isActive: true })
    if (!template) {
        throw new Error("No active certificate template found")
    }

    const response = await fetch(template.file.secure_url)
    if (!response.ok) {
        throw new Error("Failed to fetch certificate template")
    }
    const buffer = Buffer.from(await response.arrayBuffer())
    const templateExt = path.extname(template.file.secure_url.split("?")[0]).toLowerCase() || ".png"
    const templatePath = path.join("uploads", `template-${Date.now()}${templateExt}`)
    await fs.writeFile(templatePath, buffer)

    const certificateId = crypto.randomUUID()
    const completionDate = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
    })

    const pdfPath = await generateCertificatePdf({
        templatePath,
        templateExt,
        fields: template.fields,
        data: {
            learnerName: (progress.user && progress.user.name) || "Learner",
            courseName: (progress.course && progress.course.title) || "Course",
            completionDate,
            certificateId
        }
    })

    const uploadResult = await v2.uploader.upload(pdfPath, {
        resource_type: "raw",
        folder: "lms-certificates"
    })

    await fs.rm(templatePath)
    await fs.rm(pdfPath)

    const certificate = await Certificate.create({
        user: userId,
        course: courseId,
        template: template._id,
        certificateId,
        file: {
            public_id: uploadResult.public_id,
            secure_url: uploadResult.secure_url
        }
    })

    return certificate
}

export const createQuiz = async(req, res, next) => {
    try {
        const { courseId, lessonId, title, description, isRequired, isPublished, passingCriteria, questions } = req.body

        if (!courseId || !title || !questions || !Array.isArray(questions) || questions.length === 0) {
            return next(createError(400, "courseId, title and questions are required"))
        }

        const course = await Course.findById(courseId)
        if (!course) {
            return next(createError(404, "Course not found"))
        }

        const quiz = await Quiz.create({
            course: courseId,
            lesson: lessonId || null,
            title,
            description,
            isRequired: isRequired !== undefined ? isRequired : true,
            isPublished: isPublished !== undefined ? isPublished : false,
            passingCriteria: passingCriteria || { type: "PERCENT", value: 70 },
            questions
        })

        res.status(201).json({
            success: true,
            message: "Quiz created successfully",
            quiz
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getQuizzesByCourse = async(req, res, next) => {
    try {
        const { courseId } = req.params
        const role = req.user.role
        const filter = { course: courseId }
        if (role !== "ADMIN" && role !== "TRAINER") {
            filter.isPublished = true
        }

        const quizzes = await Quiz.find(filter).select(
            "title description lesson isRequired isPublished passingCriteria"
        )

        res.status(200).json({
            success: true,
            message: "Quizzes fetched successfully",
            quizzes
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getQuizForAttempt = async(req, res, next) => {
    try {
        const { quizId } = req.params
        const quiz = await Quiz.findById(quizId)
        if (!quiz || !quiz.isPublished) {
            return next(createError(404, "Quiz not found"))
        }

        const sanitized = {
            _id: quiz._id,
            course: quiz.course,
            lesson: quiz.lesson,
            title: quiz.title,
            description: quiz.description,
            isRequired: quiz.isRequired,
            isPublished: quiz.isPublished,
            passingCriteria: quiz.passingCriteria,
            questions: quiz.questions.map((q) => ({
                _id: q._id,
                type: q.type,
                prompt: q.prompt,
                options: q.options,
                points: q.points
            }))
        }

        res.status(200).json({
            success: true,
            message: "Quiz fetched successfully",
            quiz: sanitized
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getQuizStatus = async(req, res, next) => {
    try {
        const { quizId } = req.params
        const userId = req.user.id

        const quiz = await Quiz.findById(quizId)
        if (!quiz || !quiz.isPublished) {
            return next(createError(404, "Quiz not found"))
        }

        const course = await Course.findById(quiz.course)
        if (!course) {
            return next(createError(404, "Course not found"))
        }

        const progress = await getOrCreateProgress(userId, course._id)
        const completedLessons = progress.completedLessonIds.map((id) => id.toString())

        let unlocked = false
        if (quiz.lesson) {
            unlocked = completedLessons.includes(quiz.lesson.toString())
        } else {
            const requiredLessonIds = await getRequiredLessonIds(course)
            unlocked = requiredLessonIds.every((id) => completedLessons.includes(id))
        }

        const alreadyPassed = progress.completedQuizIds.map((id) => id.toString()).includes(quizId)

        res.status(200).json({
            success: true,
            message: "Quiz status fetched",
            status: unlocked ? "unlocked" : "locked",
            alreadyPassed
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const attemptQuiz = async(req, res, next) => {
    try {
        const { quizId } = req.params
        const { answers } = req.body
        const userId = req.user.id

        if (!answers || !Array.isArray(answers)) {
            return next(createError(400, "answers are required"))
        }

        const quiz = await Quiz.findById(quizId)
        if (!quiz || !quiz.isPublished) {
            return next(createError(404, "Quiz not found"))
        }

        const course = await Course.findById(quiz.course)
        if (!course) {
            return next(createError(404, "Course not found"))
        }

        const progress = await getOrCreateProgress(userId, course._id)
        const completedLessons = progress.completedLessonIds.map((id) => id.toString())

        let unlocked = false
        if (quiz.lesson) {
            unlocked = completedLessons.includes(quiz.lesson.toString())
        } else {
            const requiredLessonIds = await getRequiredLessonIds(course)
            unlocked = requiredLessonIds.every((id) => completedLessons.includes(id))
        }

        if (!unlocked) {
            return next(createError(403, "Quiz is locked. Complete required lessons first."))
        }

        const maxScore = quiz.questions.reduce((sum, q) => sum + (q.points || 1), 0)
        let score = 0

        quiz.questions.forEach((q) => {
            const answer = answers.find((a) => a.questionId === q._id.toString() || a.questionId === q._id)
            if (!answer) return

            if (q.type === "TRUE_FALSE") {
                const correct = Boolean(q.correctAnswer)
                const given = Boolean(answer.answer)
                if (correct === given) {
                    score += q.points || 1
                }
            } else {
                if (String(q.correctAnswer) === String(answer.answer)) {
                    score += q.points || 1
                }
            }
        })

        let passed = false
        if (quiz.passingCriteria.type === "POINTS") {
            passed = score >= quiz.passingCriteria.value
        } else {
            const percent = maxScore === 0 ? 0 : (score / maxScore) * 100
            passed = percent >= quiz.passingCriteria.value
        }

        const attempt = await QuizAttempt.create({
            quiz: quiz._id,
            user: userId,
            course: course._id,
            answers,
            score,
            maxScore,
            passed
        })

        if (passed) {
            await Progress.findOneAndUpdate({ user: userId, course: course._id }, { $addToSet: { completedQuizIds: quiz._id } }, { new: true })

            // Create notification for quiz completion
            await createNotification(
                userId,
                `Congratulations! You passed the quiz "${quiz.title}" with a score of ${score}/${maxScore}`,
                'quiz_completion',
                quiz._id
            )
        }

        const updatedProgress = await Progress.findOne({ user: userId, course: course._id })

        let certificate = null
        if (passed) {
            const requiredLessonIds = await getRequiredLessonIds(course)
            const requiredQuizIds = await getRequiredQuizIds(course)

            const completedLessonsNow = updatedProgress.completedLessonIds.map((id) => id.toString())
            const completedQuizzesNow = updatedProgress.completedQuizIds.map((id) => id.toString())

            const lessonsComplete = requiredLessonIds.every((id) => completedLessonsNow.includes(id))
            const quizzesComplete = requiredQuizIds.every((id) => completedQuizzesNow.includes(id))

            if (lessonsComplete && quizzesComplete) {
                updatedProgress.status = "COMPLETED"
                updatedProgress.completedAt = new Date()
                await updatedProgress.save()

                // Create notification for course completion
                await createNotification(
                    userId,
                    `🎉 Congratulations! You have completed the course "${course.title}"!`,
                    'course_completion',
                    course._id
                )

                const populatedProgress = await Progress.findOne({ user: userId, course: course._id })
                    .populate("user", "name")
                    .populate("course", "title")

                try {
                    certificate = await issueCertificateIfEligible({
                        userId,
                        courseId: course._id,
                        progress: populatedProgress
                    })

                    // Create notification for certificate issuance
                    if (certificate) {
                        await createNotification(
                            userId,
                            `🏆 Amazing! Your certificate for completing "${course.title}" has been generated!`,
                            'certificate',
                            certificate._id
                        )
                    }
                } catch (certError) {
                    return next(createError(500, certError.message))
                }
            }
        }

        res.status(200).json({
            success: true,
            message: "Quiz submitted successfully",
            attempt,
            certificate
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getMyQuizAttempts = async(req, res, next) => {
    try {
        const userId = req.user.id
        const page = Number(req.query.page || 1)
        const limit = Math.min(Number(req.query.limit || 10), 50)
        const skip = (page - 1) * limit

        const filter = { user: userId }
        if (req.query.passed === 'true') {
            filter.passed = true
        }
        if (req.query.passed === 'false') {
            filter.passed = false
        }
        if (req.query.courseId) {
            filter.course = req.query.courseId
        }

        const [attempts, total] = await Promise.all([
            QuizAttempt.find(filter)
            .populate("quiz", "title")
            .populate("course", "title")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
            QuizAttempt.countDocuments(filter)
        ])

        res.status(200).json({
            success: true,
            message: "Quiz attempts fetched",
            attempts,
            page,
            total,
            totalPages: Math.ceil(total / limit)
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}