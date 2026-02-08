import { Schema, model } from "mongoose";

const notificationSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    message: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['enrollment', 'quiz_completion', 'course_completion', 'certificate', 'general'],
        default: 'general'
    },
    relatedId: {
        type: Schema.Types.ObjectId,
        default: null
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

notificationSchema.index({ userId: 1, createdAt: -1 });

const Notification = model('Notification', notificationSchema);

export default Notification;