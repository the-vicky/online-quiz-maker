import { Router } from "express";
import mongoose from "mongoose";
import Quiz from "../models/Quiz.js";
import Attempt from "../models/Attempt.js";
import auth from "../middleware/auth.js";

const router = Router();

function validateQuiz(title, questions) {
  if (typeof title !== "string" || !title.trim() || title.trim().length > 100 ||
      !Array.isArray(questions) || questions.length < 1 || questions.length > 100) {
    return "A title (up to 100 characters) and 1 to 100 questions are required.";
  }
  for (const [i, q] of questions.entries()) {
    if (!q || typeof q.text !== "string" || !q.text.trim() || q.text.length > 1000 ||
        !Array.isArray(q.options) || q.options.length < 2 || q.options.length > 10 ||
        q.options.some((o) => typeof o !== "string" || !o.trim() || o.length > 300) ||
        !Number.isInteger(q.correctAnswer) || q.correctAnswer < 0 || q.correctAnswer >= q.options.length) {
      return `Please check question ${i + 1}, its options and correct answer.`;
    }
  }
  return null;
}

// Public listing: correct answers are never sent to quiz takers.
router.get("/", async (req, res) => {
  try {
    const page = req.query.page === undefined ? null : Number.parseInt(req.query.page, 10);
    const limit = 12;
    if (page !== null && (!Number.isInteger(page) || page < 1)) {
      return res.status(400).json({ message: "Page must be a positive integer." });
    }
    let query = Quiz.find().select("title description questions createdBy createdAt")
      .populate("createdBy", "name").sort({ createdAt: -1 });
    if (page !== null) query = query.skip((page - 1) * limit).limit(limit);
    const quizzes = await query;
    const items = quizzes.map((q) => ({
      _id: q._id, title: q.title, description: q.description,
      questionCount: q.questions.length, creator: q.createdBy?.name || "Unknown", creatorId: q.createdBy?._id?.toString() || null,
      createdAt: q.createdAt
    }));
    if (page === null) return res.json(items);
    const total = await Quiz.countDocuments();
    return res.json({ quizzes: items, total, pages: Math.ceil(total / limit), page });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load quizzes." });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { title, description = "", questions } = req.body;
    const error = validateQuiz(title, questions);
    if (error) return res.status(400).json({ message: error });
    if (typeof description !== "string" || description.length > 500) {
      return res.status(400).json({ message: "Description must be 500 characters or fewer." });
    }
    const quiz = await Quiz.create({ title: title.trim(), description: description.trim(), questions, createdBy: req.user.id });
    res.status(201).json({ message: "Quiz created successfully.", quizId: quiz._id });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Could not create quiz. Check the submitted details." });
  }
});

// Update and delete are restricted to the quiz creator.
router.patch("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid quiz ID." });
    const { title, description = "", questions } = req.body;
    const error = validateQuiz(title, questions);
    if (error) return res.status(400).json({ message: error });
    if (typeof description !== "string" || description.length > 500) {
      return res.status(400).json({ message: "Description must be 500 characters or fewer." });
    }
    const quiz = await Quiz.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user.id },
      { $set: { title: title.trim(), description: description.trim(), questions } },
      { new: true, runValidators: true }
    );
    if (!quiz) return res.status(404).json({ message: "Quiz not found or you do not own it." });
    res.json({ message: "Quiz updated successfully.", quizId: quiz._id });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Could not update quiz. Check the submitted details." });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid quiz ID." });
    const quiz = await Quiz.findOneAndDelete({ _id: req.params.id, createdBy: req.user.id });
    if (!quiz) return res.status(404).json({ message: "Quiz not found or you do not own it." });
    res.json({ message: "Quiz deleted successfully." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not delete quiz." });
  }
});

// Quiz creators can load the answer key in the editor; public users cannot.
router.get("/:id/manage", auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid quiz ID." });
    const quiz = await Quiz.findOne({ _id: req.params.id, createdBy: req.user.id });
    if (!quiz) return res.status(404).json({ message: "Quiz not found or you do not own it." });
    res.json({ _id: quiz._id, title: quiz.title, description: quiz.description, questions: quiz.questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load quiz for editing." });
  }
});

// Correct answers are only returned after a submitted attempt.
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid quiz ID." });
    const quiz = await Quiz.findById(req.params.id).populate("createdBy", "name");
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    res.json({
      _id: quiz._id, title: quiz.title, description: quiz.description,
      questions: quiz.questions.map((q) => ({ _id: q._id, text: q.text, options: q.options }))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load quiz." });
  }
});

router.post("/:id/submit", auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid quiz ID." });
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    const { answers } = req.body;
    if (!Array.isArray(answers) || answers.length !== quiz.questions.length ||
        answers.some((answer, index) => !Number.isInteger(answer) || answer < 0 || answer >= quiz.questions[index].options.length)) {
      return res.status(400).json({ message: "Please submit a valid option for every question." });
    }
    let score = 0;
    const review = quiz.questions.map((q, index) => {
      const selected = answers[index];
      const correct = selected === q.correctAnswer;
      if (correct) score++;
      return { question: q.text, options: q.options, selectedAnswer: selected,
        correctAnswer: q.correctAnswer, isCorrect: correct };
    });
    await Attempt.create({ user: req.user.id, quiz: quiz._id, answers, score, total: quiz.questions.length });
    res.json({ score, total: quiz.questions.length, percentage: Math.round(score / quiz.questions.length * 100), review });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not submit quiz." });
  }
});

router.get("/user/my-attempts", auth, async (req, res) => {
  try {
    const attempts = await Attempt.find({ user: req.user.id }).populate("quiz", "title").sort({ createdAt: -1 });
    res.json(attempts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load quiz attempts." });
  }
});

export default router;
