import { model, Schema } from 'mongoose'

const courseSchema = new Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        minLength: [8, 'Title must be at least 8 character'],
        maxLength: [59, 'Title should be less than 60 character'],
        lowercase: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        minLength: [8, 'Description must be at least 8 character'],
        maxLength: [200, 'Description should be less than 200 character'],
        lowercase: true,
        trim: true
    },
    category: {
        type: String,
        required: [true, 'Category is required']
    },
    thumbnail: {
        public_id: {
            type: String,
            required: true
        },
        secure_url: {
            type: String,
            required: true
        }
    },
    lectures: [{
        title: String,
        description: String,
        lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson' },
        lecture: {
            public_id: {
                type: String,
                required: true
            },
            secure_url: {
                type: String,
                required: true
            }
        }
    }],
    numberOfLectures: {
        type: Number,
        default: 0
    },
    completionRule: {
        requiredLessonIds: [{ type: Schema.Types.ObjectId, ref: 'Lesson' }],
        requiredQuizIds: [{ type: Schema.Types.ObjectId, ref: 'Quiz' }]
    },
    createdBy: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['draft', 'published'],
        default: 'draft'
    },
    modules: [{
        title: {
            type: String,
            required: true
        },
        order: {
            type: Number,
            default: 0
        },
        lessons: [{
            title: {
                type: String,
                required: true
            },
            contentType: {
                type: String,
                enum: ['video', 'pdf', 'link'],
                required: true
            },
            contentUrl: {
                public_id: String,
                secure_url: String
            },
            externalLink: String,
            duration: Number, // in minutes
            order: {
                type: Number,
                default: 0
            },
            isFree: {
                type: Boolean,
                default: false
            }
        }]
    }]
}, { timestamps: true })

const Course = model('Course', courseSchema)

export default Course