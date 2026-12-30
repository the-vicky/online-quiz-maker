import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function TakeQuiz() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get(`/quizzes/${id}`).then((r) => { setQuiz(r.data); setAnswers(Array(r.data.questions.length).fill(null)); }).catch(() => setError("Quiz not found.")); }, [id]);
  if (error) return <main className="page-wrap"><div className="alert">{error}</div><Link to="/quizzes">Back to quizzes</Link></main>;
  if (!quiz) return <div className="loader">Loading quiz...</div>;
  const question = quiz.questions[index];
  async function finish() {
    if (!user) { navigate("/login"); return; }
    if (answers.some((a) => a === null)) { setError("Please answer every question before submitting."); return; }
    setBusy(true); setError("");
    try { const { data } = await api.post(`/quizzes/${id}/submit`, { answers }); navigate("/results", { state: { result: data, title: quiz.title } }); }
    catch (err) { setError(err.response?.data?.message || "Could not submit your quiz."); }
    finally { setBusy(false); }
  }
  return <main className="take-wrap"><div className="take-top"><Link to="/quizzes" className="back-link"><ArrowLeft size={17}/> All quizzes</Link><span>{quiz.title}</span></div>
    <section className="take-card"><div className="take-progress-row"><span>QUESTION {index + 1} OF {quiz.questions.length}</span><b>{Math.round((index + 1) / quiz.questions.length * 100)}%</b></div><div className="progress-track"><span style={{ width: `${(index + 1) / quiz.questions.length * 100}%` }}/></div>
      <h1>{question.text}</h1><p className="choose-hint">Choose one answer</p>
      <div className="answer-list">{question.options.map((option, i) => <button type="button" key={i} className={`answer-option ${answers[index] === i ? "answer-selected" : ""}`} onClick={() => setAnswers((all) => all.map((a, j) => j === index ? i : a))}><span className="answer-letter">{String.fromCharCode(65 + i)}</span><span>{option}</span>{answers[index] === i && <CheckCircle2 className="answer-check" size={19}/>}</button>)}</div>
      {error && <div className="alert">{error}</div>}
      <div className="take-controls"><button className="btn btn-light" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>{index < quiz.questions.length - 1 ? <button className="btn btn-primary" disabled={answers[index] === null} onClick={() => setIndex(index + 1)}>Next question <ArrowRight size={17}/></button> : <button className="btn btn-primary" disabled={busy || answers[index] === null} onClick={finish}>{busy ? "Submitting..." : "Submit quiz"} <CheckCircle2 size={17}/></button>}</div>
    </section><div className="question-dots">{answers.map((a, i) => <button key={i} className={`${i === index ? "dot-current" : ""} ${a !== null ? "dot-answered" : ""}`} onClick={() => setIndex(i)} aria-label={`Go to question ${i + 1}`}>{i + 1}</button>)}</div>
  </main>;
}