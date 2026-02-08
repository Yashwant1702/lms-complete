import createError from "../utils/error.js"
import Lesson from "../models/lessonModel.js"
import Course from "../models/courseModel.js"
import { v2 } from "cloudinary"
import fs from "fs/promises"

export const createLesson = async (req, res, next) => {
  try {
    const { courseId, title, description, order, isRequired } = req.body
    const userId = req.user.id

    if (!courseId || !title || !description) {
      return next(createError(400, "courseId, title and description are required"))
    }

    const course = await Course.findById(courseId)
    if (!course) {
      return next(createError(404, "Course not found"))
    }

    if (!req.file) {
      return next(createError(400, "Lesson video is required"))
    }

    const uploadResult = await v2.uploader.upload(req.file.path, {
      resource_type: "video",
      folder: "lms-lessons"
    })

    const lesson = await Lesson.create({
      course: courseId,
      title,
      description,
      order: order || 0,
      isRequired: isRequired !== undefined ? isRequired : true,
      createdBy: userId,
      video: {
        public_id: uploadResult.public_id,
        secure_url: uploadResult.secure_url,
        duration: uploadResult.duration
      }
    })

    await fs.rm(`uploads/${req.file.filename}`)

    res.status(201).json({
      success: true,
      message: "Lesson created successfully",
      lesson
    })
  } catch (error) {
    return next(createError(500, error.message))
  }
}

export const getLessonsByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params
    const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 })

    res.status(200).json({
      success: true,
      message: "Lessons fetched successfully",
      lessons
    })
  } catch (error) {
    return next(createError(500, error.message))
  }
}

export const updateLesson = async (req, res, next) => {
  try {
    const { lessonId } = req.params
    const lesson = await Lesson.findById(lessonId)

    if (!lesson) {
      return next(createError(404, "Lesson not found"))
    }

    if (req.body.title) lesson.title = req.body.title
    if (req.body.description) lesson.description = req.body.description
    if (req.body.order !== undefined) lesson.order = req.body.order
    if (req.body.isRequired !== undefined) lesson.isRequired = req.body.isRequired

    if (req.file) {
      await v2.uploader.destroy(lesson.video.public_id, { resource_type: "video" })
      const uploadResult = await v2.uploader.upload(req.file.path, {
        resource_type: "video",
        folder: "lms-lessons"
      })
      lesson.video.public_id = uploadResult.public_id
      lesson.video.secure_url = uploadResult.secure_url
      lesson.video.duration = uploadResult.duration
      await fs.rm(`uploads/${req.file.filename}`)
    }

    await lesson.save()

    res.status(200).json({
      success: true,
      message: "Lesson updated successfully",
      lesson
    })
  } catch (error) {
    return next(createError(500, error.message))
  }
}

export const deleteLesson = async (req, res, next) => {
  try {
    const { lessonId } = req.params
    const lesson = await Lesson.findByIdAndDelete(lessonId)

    if (!lesson) {
      return next(createError(404, "Lesson not found"))
    }

    await v2.uploader.destroy(lesson.video.public_id, { resource_type: "video" })

    res.status(200).json({
      success: true,
      message: "Lesson deleted successfully"
    })
  } catch (error) {
    return next(createError(500, error.message))
  }
}
