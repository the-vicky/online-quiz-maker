import { Link, useLocation, Navigate } from "react-router-dom";
import { Award, CheckCircle2, XCircle, RotateCcw } from "lucide-react";

export default function Results() {
  const { state } = useLocation();
  if (!state?.result) return <Navigate to="/quizzes" replace/>;
  const { result, title } = state;
  const excellent = result.percentage >= 70;
  return <main className="page-wrap narrow results-wrap"><section className="result-hero"><div className="result-award"><Award size={34}/></div><span className="eyebrow">QUIZ COMPLETED</span><h1>{excellent ? "Great work!" : "Keep practising!"}</h1><p>You have completed <b>{title}</b>.</p><div className="score-circle"><strong>{result.percentage}%</strong><span>YOUR SCORE</span></div><div className="score-stats"><div><b>{result.score}/{result.total}</b><span>Correct answers</span></div><div><b>{result.total - result.score}</b><span>Incorrect answers</span></div></div><Link to="/quizzes" className="btn btn-primary btn-large"><RotateCcw size={17}/> Try another quiz</Link></section>
    <section className="review-section"><div className="review-heading"><h2>Answer review</h2><p>See how you did on each question.</p></div>{result.review.map((item, i) => <article className="review-card" key={i}><div className="review-q-head"><b>Question {i + 1}</b>{item.isCorrect ? <span className="correct-label"><CheckCircle2 size={15}/> Correct</span> : <span className="wrong-label"><XCircle size={15}/> Incorrect</span>}</div><h3>{item.question}</h3><p className="review-line">Your answer: <b>{item.selectedAnswer >= 0 ? item.options[item.selectedAnswer] : "Not answered"}</b></p>{!item.isCorrect && <p className="review-correct">Correct answer: <b>{item.options[item.correctAnswer]}</b></p>}</article>)}</section>
  </main>;
}