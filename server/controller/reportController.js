import createError from "../utils/error.js"
import QuizAttempt from "../models/quizAttemptModel.js"
import Certificate from "../models/certificateModel.js"
import User from "../models/userModel.js"
import Course from "../models/courseModel.js"
import Progress from "../models/progressModel.js"
import { Payment } from "../models/paymentModel.js"
import { Types } from "mongoose"
import { Parser } from 'json2csv'

export const quizPerformanceReport = async(req, res, next) => {
    try {
        const match = {}
        if (req.query.quizId) {
            match.quiz = new Types.ObjectId(req.query.quizId)
        }

        const report = await QuizAttempt.aggregate([
            { $match: match },
            {
                $group: {
                    _id: "$quiz",
                    attempts: { $sum: 1 },
                    passCount: { $sum: { $cond: ["$passed", 1, 0] } },
                    avgScore: { $avg: "$score" },
                    avgMaxScore: { $avg: "$maxScore" }
                }
            },
            {
                $project: {
                    attempts: 1,
                    passCount: 1,
                    passRate: {
                        $cond: [
                            { $eq: ["$attempts", 0] },
                            0,
                            { $multiply: [{ $divide: ["$passCount", "$attempts"] }, 100] }
                        ]
                    },
                    avgScore: 1,
                    avgMaxScore: 1
                }
            },
            {
                $lookup: {
                    from: "quizzes",
                    localField: "_id",
                    foreignField: "_id",
                    as: "quiz"
                }
            },
            { $unwind: { path: "$quiz", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "courses",
                    localField: "quiz.course",
                    foreignField: "_id",
                    as: "course"
                }
            },
            { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    attempts: 1,
                    passCount: 1,
                    passRate: 1,
                    avgScore: 1,
                    avgMaxScore: 1,
                    quizTitle: "$quiz.title",
                    courseTitle: "$course.title"
                }
            }
        ])

        res.status(200).json({
            success: true,
            message: "Quiz performance report",
            report
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const certificateIssuanceReport = async(_req, res, next) => {
    try {
        const report = await Certificate.aggregate([{
                $group: {
                    _id: "$course",
                    issuedCount: { $sum: 1 }
                }
            },
            { $sort: { issuedCount: -1 } },
            {
                $lookup: {
                    from: "courses",
                    localField: "_id",
                    foreignField: "_id",
                    as: "course"
                }
            },
            { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    issuedCount: 1,
                    courseTitle: "$course.title"
                }
            }
        ])

        res.status(200).json({
            success: true,
            message: "Certificate issuance report",
            report
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const courseResultsReport = async(req, res, next) => {
    try {
        const { courseId } = req.params
        if (!courseId) {
            return next(createError(400, "courseId is required"))
        }

        const report = await QuizAttempt.aggregate([
            { $match: { course: new Types.ObjectId(courseId) } },
            {
                $group: {
                    _id: "$quiz",
                    attempts: { $sum: 1 },
                    passCount: { $sum: { $cond: ["$passed", 1, 0] } },
                    avgScore: { $avg: "$score" },
                    avgMaxScore: { $avg: "$maxScore" }
                }
            },
            {
                $project: {
                    attempts: 1,
                    passCount: 1,
                    passRate: {
                        $cond: [
                            { $eq: ["$attempts", 0] },
                            0,
                            { $multiply: [{ $divide: ["$passCount", "$attempts"] }, 100] }
                        ]
                    },
                    avgScore: 1,
                    avgMaxScore: 1
                }
            },
            {
                $lookup: {
                    from: "quizzes",
                    localField: "_id",
                    foreignField: "_id",
                    as: "quiz"
                }
            },
            { $unwind: { path: "$quiz", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    attempts: 1,
                    passCount: 1,
                    passRate: 1,
                    avgScore: 1,
                    avgMaxScore: 1,
                    quizTitle: "$quiz.title"
                }
            }
        ])

        res.status(200).json({
            success: true,
            message: "Course results report",
            report
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}