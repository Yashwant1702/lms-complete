import createError from "../utils/error.js"
import Progress from "../models/progressModel.js"
import Lesson from "../models/lessonModel.js"

export const getProgress = async (req, res, next) => {
  try {
    const { courseId } = req.params
    const userId = req.user.id
    let progress = await Progress.findOne({ user: userId, course: courseId })

    if (!progress) {
      progress = await Progress.create({
        user: userId,
        course: courseId,
        completedLessonIds: [],
        completedQuizIds: []
      })
    }

    res.status(200).json({
      success: true,
      message: "Progress fetched successfully",
      progress
    })
  } catch (error) {
    return next(createError(500, error.message))
  }
}

export const completeLesson = async (req, res, next) => {
  try {
    const { courseId, lessonId } = req.body
    const userId = req.user.id

    if (!courseId || !lessonId) {
      return next(createError(400, "courseId and lessonId are required"))
    }

    const lesson = await Lesson.findById(lessonId)
    if (!lesson || lesson.course.toString() !== courseId) {
      return next(createError(404, "Lesson not found in this course"))
    }

    const progress = await Progress.findOneAndUpdate(
      { user: userId, course: courseId },
      {
        $addToSet: { completedLessonIds: lessonId },
        $setOnInsert: { status: "IN_PROGRESS" }
      },
      { new: true, upsert: true }
    )

    res.status(200).json({
      success: true,
      message: "Lesson marked as completed",
      progress
    })
  } catch (error) {
    return next(createError(500, error.message))
  }
}
