import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Search, UserRound, Pencil, Trash2 } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Quizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const { user } = useAuth();
  useEffect(() => { api.get("/quizzes").then((r) => setQuizzes(r.data)).catch(() => setError("Unable to load quizzes. Is the server running?")); }, []);
  const filtered = quizzes.filter((q) => q.title.toLowerCase().includes(search.toLowerCase()));
  async function deleteQuiz(id) {
    if (!window.confirm("Are you sure you want to delete this quiz? This cannot be undone.")) return;
    setBusyId(id); setError("");
    try { await api.delete(`/quizzes/${id}`); setQuizzes((items) => items.filter((q) => q._id !== id)); }
    catch (err) { setError(err.response?.data?.message || "Could not delete quiz."); }
    finally { setBusyId(""); }
  }
  return <main className="page-wrap"><div className="page-heading"><div><span className="eyebrow">QUIZ LIBRARY</span><h1>Explore quizzes</h1><p>Find a topic you love and test your knowledge.</p></div>{user && <Link className="btn btn-primary" to="/create">＋ Create quiz</Link>}</div>
    <div className="search-box"><Search size={18}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search quizzes by title..."/></div>
    {error && <div className="alert">{error}</div>}
    {filtered.length ? <div className="quiz-grid">{filtered.map((q, i) => <article className="quiz-card" key={q._id}><div className={`quiz-card-icon tone-${i % 4}`}><BookOpen size={23}/></div><div className="quiz-card-body"><h3>{q.title}</h3><p>{q.description || "Test your knowledge with this quiz."}</p><div className="quiz-meta"><span><BookOpen size={14}/>{q.questionCount} questions</span><span><UserRound size={14}/>{q.creator}</span></div><Link className="btn btn-primary btn-full" to={`/quiz/${q._id}`}>Take quiz <span>→</span></Link>
      {user && String(user._id || user.id) === String(q.creatorId) && <div className="quiz-manage-actions"><Link className="btn btn-outline btn-small" to={`/edit/${q._id}`}><Pencil size={14}/> Edit</Link><button className="btn btn-light btn-small" onClick={() => deleteQuiz(q._id)} disabled={busyId === q._id}><Trash2 size={14}/>{busyId === q._id ? "Deleting..." : "Delete"}</button></div>}
    </div></article>)}</div> : !error && <div className="empty-state"><BookOpen size={34}/><h3>{search ? "No matching quizzes" : "No quizzes yet"}</h3><p>{search ? "Try a different search term." : "Be the first to create a quiz for everyone."}</p>{user && !search && <Link className="btn btn-primary" to="/create">Create the first quiz</Link>}</div>}
  </main>;
}