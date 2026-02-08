import mongoose from 'mongoose'
import Course from '../models/courseModel.js'
import Lesson from '../models/lessonModel.js'

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lms'

const run = async () => {
  try {
    await mongoose.connect(MONGO_URI, {
      dbName: 'lms'
    })

    const courses = await Course.find({})
    let createdCount = 0
    let updatedCourses = 0

    for (const course of courses) {
      let changed = false
      for (const lecture of course.lectures) {
        if (!lecture.lessonId) {
          const lesson = await Lesson.create({
            course: course._id,
            title: lecture.title,
            description: lecture.description,
            createdBy: course.createdBy,
            video: {
              public_id: lecture.lecture.public_id,
              secure_url: lecture.lecture.secure_url
            },
            order: course.lectures.indexOf(lecture),
            isRequired: true
          })
          lecture.lessonId = lesson._id
          createdCount += 1
          changed = true
        }
      }

      if (changed) {
        course.numberOfLectures = course.lectures.length
        await course.save()
        updatedCourses += 1
      }
    }

    console.log(`Backfill complete. Lessons created: ${createdCount}. Courses updated: ${updatedCourses}.`)
    await mongoose.disconnect()
  } catch (error) {
    console.error('Backfill failed:', error)
    process.exit(1)
  }
}

run()
