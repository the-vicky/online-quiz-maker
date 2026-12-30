import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, Trash2, Save } from "lucide-react";
import api from "../api";

const blank = () => ({ text: "", options: ["", "", "", ""], correctAnswer: 0 });
export default function CreateQuiz() {
  const { id } = useParams();
  const editing = Boolean(id);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([blank()]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!editing) return;
    api.get(`/quizzes/${id}/manage`).then(({ data }) => {
      setTitle(data.title || "");
      setDescription(data.description || "");
      setQuestions(data.questions.map((q) => ({ text: q.text, options: [...q.options], correctAnswer: q.correctAnswer })));
    }).catch((err) => setError(err.response?.data?.message || "Could not load this quiz for editing."));
  }, [editing, id]);

  const updateQuestion = (index, patch) => setQuestions((all) => all.map((q, i) => i === index ? { ...q, ...patch } : q));
  const updateOption = (qi, oi, value) => setQuestions((all) => all.map((q, i) => i === qi ? { ...q, options: q.options.map((o, j) => j === oi ? value : o) } : q));
  const addOption = (qi) => updateQuestion(qi, { options: [...questions[qi].options, ""] });
  const removeOption = (qi, oi) => setQuestions((all) => all.map((q, i) => {
    if (i !== qi) return q;
    const options = q.options.filter((_, j) => j !== oi);
    let correctAnswer = q.correctAnswer;
    if (correctAnswer === oi) correctAnswer = 0;
    else if (correctAnswer > oi) correctAnswer--;
    return { ...q, options, correctAnswer };
  }));
  async function submit(e) {
    e.preventDefault(); setError("");
    const invalid = questions.findIndex((q) => !q.text.trim() || q.options.length < 2 || q.options.some((o) => !o.trim()));
    if (!title.trim()) { setError("Please enter a quiz title."); return; }
    if (invalid !== -1) { setError(`Complete the question and at least two options for question ${invalid + 1}.`); return; }
    setBusy(true);
    try {
      if (editing) await api.patch(`/quizzes/${id}`, { title, description, questions });
      else await api.post("/quizzes", { title, description, questions });
      navigate("/quizzes");
    } catch (err) { setError(err.response?.data?.message || "Could not save quiz. Please try again."); }
    finally { setBusy(false); }
  }
  return <main className="page-wrap narrow"><div className="page-heading"><div><span className="eyebrow">QUIZ BUILDER</span><h1>{editing ? "Edit your quiz" : "Create a new quiz"}</h1><p>Write your questions and select the correct answers.</p></div></div>
    <form onSubmit={submit} className="builder-form"><section className="form-panel"><label>Quiz title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. General Knowledge Challenge" required maxLength="100"/></label><label>Description <span className="optional">(optional)</span><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this quiz about?" rows="3" maxLength="300"/></label></section>
      {questions.map((q, qi) => <section className="form-panel question-panel" key={qi}><div className="question-panel-head"><h3>Question {qi + 1}</h3>{questions.length > 1 && <button type="button" className="icon-btn danger" onClick={() => setQuestions(questions.filter((_, i) => i !== qi))} aria-label="Remove question"><Trash2 size={17}/></button>}</div>
        <label>Question text<input value={q.text} onChange={(e) => updateQuestion(qi, { text: e.target.value })} placeholder="Type your question..." required/></label>
        <div className="options-label">Answer options <span>Select the radio button for the correct answer</span></div>
        {q.options.map((option, oi) => <div className="option-editor" key={oi}><input type="radio" name={`correct-${qi}`} checked={q.correctAnswer === oi} onChange={() => updateQuestion(qi, { correctAnswer: oi })} aria-label={`Mark option ${oi + 1} correct`}/><input value={option} onChange={(e) => updateOption(qi, oi, e.target.value)} placeholder={`Option ${oi + 1}`} required/><button type="button" className="icon-btn" onClick={() => removeOption(qi, oi)} disabled={q.options.length <= 2} aria-label="Remove option"><Trash2 size={16}/></button></div>)}
        <button type="button" className="text-btn" onClick={() => addOption(qi)} disabled={q.options.length >= 10}><Plus size={16}/> Add option</button>
      </section>)}
      {error && <div className="alert">{error}</div>}
      <button type="button" className="btn btn-outline btn-full add-question" onClick={() => setQuestions([...questions, blank()])} disabled={questions.length >= 100}><Plus size={17}/> Add another question</button>
      <button className="btn btn-primary btn-full btn-large" disabled={busy}><Save size={18}/>{busy ? "Saving..." : editing ? "Save changes" : "Publish quiz"}</button>
    </form>
  </main>;
}