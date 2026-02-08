import { Schema, model } from "mongoose";

const questionSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["MCQ", "TRUE_FALSE"],
      required: true,
    },
    prompt: {
      type: String,
      required: true,
      trim: true,
    },
    options: [{ type: String, trim: true }],
    correctAnswer: { type: Schema.Types.Mixed, required: true },
    points: { type: Number, default: 1 },
  },
  { _id: true }
);

const quizSchema = new Schema(
  {
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    lesson: {
      type: Schema.Types.ObjectId,
      ref: "Lesson",
      default: null,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: { type: String, trim: true },
    isRequired: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: false },
    passingCriteria: {
      type: {
        type: String,
        enum: ["PERCENT", "POINTS"],
        default: "PERCENT",
      },
      value: { type: Number, default: 70 },
    },
    questions: [questionSchema],
  },
  { timestamps: true }
);

const Quiz = model("Quiz", quizSchema);

export default Quiz;
