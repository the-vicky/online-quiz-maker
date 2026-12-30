import { Router } from "express";
import Quiz from "../models/Quiz.js";
import Attempt from "../models/Attempt.js";
import auth from "../middleware/auth.js";

const router = Router();

// Public listing: correct answers are never sent to quiz takers.
router.get("/", async (_req, res) => {
  try {
    const quizzes = await Quiz.find().select("title description questions createdBy createdAt")
      .populate("createdBy", "name").sort({ createdAt: -1 });
    res.json(quizzes.map((q) => ({
      _id: q._id, title: q.title, description: q.description,
      questionCount: q.questions.length, creator: q.createdBy?.name || "Unknown",
      createdAt: q.createdAt
    })));
  } catch (err) { res.status(500).json({ message: "Could not load quizzes.", error: err.message }); }
});

router.post("/", auth, async (req, res) => {
  try {
    const { title, description = "", questions } = req.body;
    if (!title?.trim() || !Array.isArray(questions) || !questions.length) {
      return res.status(400).json({ message: "A title and at least one question are required." });
    }
    for (const [i, q] of questions.entries()) {
      if (!q.text?.trim() || !Array.isArray(q.options) || q.options.length < 2 ||
          q.options.some((o) => !String(o).trim()) ||
          !Number.isInteger(q.correctAnswer) || q.correctAnswer < 0 || q.correctAnswer >= q.options.length) {
        return res.status(400).json({ message: `Please check question ${i + 1} and its correct answer.` });
      }
    }
    const quiz = await Quiz.create({ title, description, questions, createdBy: req.user.id });
    res.status(201).json({ message: "Quiz created successfully.", quizId: quiz._id });
  } catch (err) { res.status(500).json({ message: "Could not create quiz.", error: err.message }); }
});

// Correct answers are only returned after a submitted attempt.
router.get("/:id", async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate("createdBy", "name");
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    res.json({
      _id: quiz._id, title: quiz.title, description: quiz.description,
      questions: quiz.questions.map((q) => ({ _id: q._id, text: q.text, options: q.options }))
    });
  } catch (err) { res.status(400).json({ message: "Invalid quiz ID.", error: err.message }); }
});

router.post("/:id/submit", auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    const { answers } = req.body;
    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
      return res.status(400).json({ message: "Please submit an answer for every question." });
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
  } catch (err) { res.status(500).json({ message: "Could not submit quiz.", error: err.message }); }
});

router.get("/user/my-attempts", auth, async (req, res) => {
  const attempts = await Attempt.find({ user: req.user.id }).populate("quiz", "title").sort({ createdAt: -1 });
  res.json(attempts);
});

export default router;