import createError from "../utils/error.js"
import Course from "../models/courseModel.js"
import { myCache } from "../app.js"

export const updateCourseStatus = async(req, res, next) => {
    try {
        const { id } = req.params
        const { status } = req.body

        if (!status || !['draft', 'published'].includes(status)) {
            return next(createError(400, "Invalid status. Status must be 'draft' or 'published'"))
        }

        const course = await Course.findById(id)
        if (!course) {
            return next(createError(404, "Course not found"))
        }

        course.status = status
        await course.save()
        myCache.del("courses")

        res.status(200).json({
            success: true,
            message: `Course ${status === 'published' ? 'published' : 'unpublished'} successfully`,
            course
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const updateCourseModules = async(req, res, next) => {
    try {
        const { id } = req.params
        const { modules } = req.body

        const course = await Course.findById(id)
        if (!course) {
            return next(createError(404, "Course not found"))
        }

        course.modules = modules
        await course.save()
        myCache.del("courses")

        res.status(200).json({
            success: true,
            message: "Course modules updated successfully",
            course
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const addModuleToCourse = async(req, res, next) => {
    try {
        const { id } = req.params
        const { title, lessons } = req.body

        if (!title) {
            return next(createError(400, "Module title is required"))
        }

        const course = await Course.findById(id)
        if (!course) {
            return next(createError(404, "Course not found"))
        }

        const newModule = {
            title,
            order: course.modules.length,
            lessons: lessons || []
        }

        course.modules.push(newModule)
        await course.save()
        myCache.del("courses")

        res.status(200).json({
            success: true,
            message: "Module added successfully",
            course
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const addLessonToModule = async(req, res, next) => {
    try {
        const { id, moduleIndex } = req.params
        const { title, contentType, contentUrl, externalLink, duration, isFree } = req.body

        if (!title || !contentType) {
            return next(createError(400, "Title and content type are required"))
        }

        if (!['video', 'pdf', 'link'].includes(contentType)) {
            return next(createError(400, "Content type must be 'video', 'pdf', or 'link'"))
        }

        const course = await Course.findById(id)
        if (!course) {
            return next(createError(404, "Course not found"))
        }

        if (!course.modules || moduleIndex >= course.modules.length) {
            return next(createError(404, "Module not found"))
        }

        const newLesson = {
            title,
            contentType,
            contentUrl: contentUrl || {},
            externalLink: externalLink || null,
            duration: duration || 0,
            isFree: isFree || false,
            order: course.modules[moduleIndex].lessons.length
        }

        course.modules[moduleIndex].lessons.push(newLesson)
        await course.save()
        myCache.del("courses")

        res.status(200).json({
            success: true,
            message: "Lesson added to module successfully",
            course
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}