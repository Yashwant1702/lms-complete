import createError from "../utils/error.js"
import Notification from "../models/notificationModel.js"

// Helper function to create notification
export const createNotification = async(userId, message, type, relatedId = null) => {
    try {
        const notification = await Notification.create({
            userId,
            message,
            type,
            relatedId
        })
        return notification
    } catch (error) {
        console.error("Error creating notification:", error)
        return null
    }
}

// Get user notifications
export const getNotifications = async(req, res, next) => {
    try {
        const userId = req.user.id
        const page = Number(req.query.page || 1)
        const limit = Math.min(Number(req.query.limit || 20), 50)
        const skip = (page - 1) * limit

        const filter = { userId }
        if (req.query.unread === 'true') {
            filter.isRead = false
        }

        const [notifications, total, unreadCount] = await Promise.all([
            Notification.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
            Notification.countDocuments(filter),
            Notification.countDocuments({ userId, isRead: false })
        ])

        res.status(200).json({
            success: true,
            message: "Notifications fetched successfully",
            notifications,
            unreadCount,
            page,
            total,
            totalPages: Math.ceil(total / limit)
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Mark notification as read
export const markAsRead = async(req, res, next) => {
    try {
        const { notificationId } = req.params
        const userId = req.user.id

        const notification = await Notification.findOneAndUpdate({ _id: notificationId, userId }, { isRead: true }, { new: true })

        if (!notification) {
            return next(createError(404, "Notification not found"))
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Mark all notifications as read
export const markAllAsRead = async(req, res, next) => {
    try {
        const userId = req.user.id

        await Notification.updateMany({ userId, isRead: false }, { isRead: true })

        res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Get unread count
export const getUnreadCount = async(req, res, next) => {
    try {
        const userId = req.user.id
        const unreadCount = await Notification.countDocuments({ userId, isRead: false })

        res.status(200).json({
            success: true,
            unreadCount
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}