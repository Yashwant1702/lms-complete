import { Schema, model } from "mongoose";

const progressSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    completedLessonIds: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    completedQuizIds: [{ type: Schema.Types.ObjectId, ref: "Quiz" }],
    status: {
      type: String,
      enum: ["IN_PROGRESS", "COMPLETED"],
      default: "IN_PROGRESS",
    },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, course: 1 }, { unique: true });

const Progress = model("Progress", progressSchema);

export default Progress;
