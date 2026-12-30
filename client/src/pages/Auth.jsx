import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Auth({ mode }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try { await login(isRegister ? "register" : "login", form); navigate("/quizzes"); }
    catch (err) { setError(err.response?.data?.message || "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <div className="auth-logo"><BookOpen size={23}/></div><h1>{isRegister ? "Create your account" : "Welcome back"}</h1><p>{isRegister ? "Join Quizzy and start creating quizzes." : "Log in to continue your learning journey."}</p>
    {error && <div className="alert">{error}</div>}
    {isRegister && <label>Your name<input name="name" value={form.name} onChange={change} placeholder="Enter your name" required maxLength="60"/></label>}
    <label>Email address<input type="email" name="email" value={form.email} onChange={change} placeholder="you@example.com" required/></label>
    <label>Password<input type="password" name="password" value={form.password} onChange={change} placeholder="At least 6 characters" minLength="6" required/></label>
    <button className="btn btn-primary btn-full" disabled={busy}>{busy ? "Please wait..." : isRegister ? "Create account" : "Log in"}</button>
    <div className="auth-switch">{isRegister ? "Already have an account?" : "New to Quizzy?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link></div>
  </form></main>;
}