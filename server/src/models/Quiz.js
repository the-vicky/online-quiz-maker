import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  options: {
    type: [String],
    validate: {
      validator: (items) => items.length >= 2 && items.every((item) => item.trim()),
      message: "Each question needs at least two non-empty options."
    }
  },
  correctAnswer: { type: Number, required: true, min: 0 }
});

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  questions: { type: [questionSchema], validate: (items) => items.length > 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("Quiz", quizSchema);