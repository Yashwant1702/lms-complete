import createError from "../utils/error.js"
import QuizAttempt from "../models/quizAttemptModel.js"
import Certificate from "../models/certificateModel.js"
import User from "../models/userModel.js"
import Course from "../models/courseModel.js"
import Progress from "../models/progressModel.js"
import { Payment } from "../models/paymentModel.js"
import { Types } from "mongoose"
import { Parser } from 'json2csv'

// Analytics Endpoints
export const getSystemAnalytics = async(_req, res, next) => {
    try {
        const [totalUsers, totalCourses, totalCertificates, totalPayments] = await Promise.all([
            User.countDocuments({}),
            Course.countDocuments({}),
            Certificate.countDocuments({}),
            Payment.countDocuments({})
        ])

        const usersByRole = await User.aggregate([
            { $group: { _id: "$role", count: { $sum: 1 } } }
        ])

        const activeSubscriptions = await User.countDocuments({ "subscription.status": "active" })

        const recentUsers = await User.find({})
            .sort({ createdAt: -1 })
            .limit(5)
            .select("name email role createdAt")

        res.status(200).json({
            success: true,
            message: "System analytics",
            analytics: {
                totalUsers,
                totalCourses,
                totalCertificates,
                totalPayments,
                activeSubscriptions,
                usersByRole,
                recentUsers
            }
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getEnrollmentAnalytics = async(_req, res, next) => {
    try {
        const totalEnrollments = await Progress.countDocuments({})

        const enrollmentsByCourse = await Progress.aggregate([
            { $group: { _id: "$course", enrollments: { $sum: 1 } } },
            { $sort: { enrollments: -1 } },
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
                    courseTitle: "$course.title",
                    enrollments: 1
                }
            },
            { $limit: 10 }
        ])

        const completionStats = await Progress.aggregate([{
            $group: {
                _id: "$status",
                count: { $sum: 1 }
            }
        }])

        const completedCountData = completionStats.find(s => s._id === "COMPLETED")
        const completedCount = completedCountData ? completedCountData.count : 0
        const completionPercentage = totalEnrollments > 0 ?
            (completedCount / totalEnrollments) * 100 :
            0

        res.status(200).json({
            success: true,
            message: "Enrollment analytics",
            analytics: {
                totalEnrollments,
                enrollmentsByCourse,
                completionStats,
                completionPercentage: Math.round(completionPercentage * 100) / 100
            }
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getCourseProgressAnalytics = async(req, res, next) => {
    try {
        const { courseId } = req.params

        let match = {}
        if (courseId) {
            match.course = new Types.ObjectId(courseId)
        }

        const courseProgressStats = await Progress.aggregate([
            { $match: match },
            {
                $group: {
                    _id: "$course",
                    totalEnrollments: { $sum: 1 },
                    completed: { $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] } },
                    inProgress: { $sum: { $cond: [{ $eq: ["$status", "IN_PROGRESS"] }, 1, 0] } },
                    avgCompletionTime: { $avg: { $cond: [{ $ne: ["$completedAt", null] }, { $subtract: ["$completedAt", "$createdAt"] }, null] } }
                }
            },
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
                    courseTitle: "$course.title",
                    totalEnrollments: 1,
                    completed: 1,
                    inProgress: 1,
                    completionRate: {
                        $cond: [
                            { $eq: ["$totalEnrollments", 0] },
                            0,
                            { $multiply: [{ $divide: ["$completed", "$totalEnrollments"] }, 100] }
                        ]
                    },
                    avgCompletionDays: {
                        $cond: [
                            { $eq: ["$avgCompletionTime", null] },
                            null,
                            { $divide: ["$avgCompletionTime", 1000 * 60 * 60 * 24] }
                        ]
                    }
                }
            },
            { $sort: { totalEnrollments: -1 } }
        ])

        res.status(200).json({
            success: true,
            message: "Course progress analytics",
            analytics: courseProgressStats
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const exportAnalyticsToCSV = async(req, res, next) => {
    try {
        const { type } = req.query
        let data = []
        let fields = []

        switch (type) {
            case 'users':
                data = await User.find({}).select("name email role subscription.status createdAt")
                fields = ["name", "email", "role", "subscription.status", "createdAt"]
                break
            case 'courses':
                data = await Course.find({}).select("title description category status numberOfLectures createdBy")
                fields = ["title", "description", "category", "status", "numberOfLectures", "createdBy"]
                break
            case 'enrollments':
                const enrollmentData = await Progress.find({})
                    .populate("user", "name email")
                    .populate("course", "title")
                    .select("user course status completedAt createdAt")
                data = enrollmentData.map(item => ({
                    userName: item.user && item.user.name ? item.user.name : "N/A",
                    userEmail: item.user && item.user.email ? item.user.email : "N/A",
                    courseTitle: item.course && item.course.title ? item.course.title : "N/A",
                    status: item.status,
                    completedAt: item.completedAt,
                    enrolledAt: item.createdAt
                }))
                fields = ["userName", "userEmail", "courseTitle", "status", "completedAt", "enrolledAt"]
                break
            case 'certificates':
                const certificateData = await Certificate.find({})
                    .populate("user", "name email")
                    .populate("course", "title")
                    .select("user course certificateId issuedAt")
                data = certificateData.map(item => ({
                    userName: item.user && item.user.name ? item.user.name : "N/A",
                    userEmail: item.user && item.user.email ? item.user.email : "N/A",
                    courseTitle: item.course && item.course.title ? item.course.title : "N/A",
                    certificateId: item.certificateId,
                    issuedAt: item.issuedAt
                }))
                fields = ["userName", "userEmail", "courseTitle", "certificateId", "issuedAt"]
                break
            default:
                return next(createError(400, "Invalid export type. Supported types: users, courses, enrollments, certificates"))
        }

        const json2csvParser = new Parser({ fields })
        const csv = json2csvParser.parse(data)

        res.header("Content-Type", "text/csv")
        res.attachment(`analytics-${type}-${Date.now()}.csv`)
        res.send(csv)
    } catch (error) {
        return next(createError(500, error.message))
    }
}