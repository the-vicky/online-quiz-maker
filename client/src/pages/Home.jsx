import { Link } from "react-router-dom";
import { ArrowRight, Brain, ChartNoAxesColumnIncreasing, CircleCheck, Plus, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  return <main>
    <section className="hero"><div className="hero-copy">
      <div className="eyebrow"><Sparkles size={15}/> LEARN. PLAY. GROW.</div>
      <h1>Make learning<br/><span>more exciting.</span></h1>
      <p>Create your own quizzes, challenge your friends, and see how much you know. Your next learning adventure starts here.</p>
      <div className="hero-buttons"><Link className="btn btn-primary btn-large" to={user ? "/create" : "/register"}>{user ? "Create a quiz" : "Get started"} <ArrowRight size={18}/></Link><Link className="btn btn-outline btn-large" to="/quizzes">Explore quizzes</Link></div>
      <div className="hero-proof"><span><CircleCheck size={16}/> Easy to create</span><span><CircleCheck size={16}/> Instant results</span></div>
    </div><div className="hero-art"><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div><div className="quiz-preview"><div className="preview-top"><span className="dot"></span><span className="dot"></span><span className="dot"></span><b>Quick challenge</b></div><div className="preview-icon"><Brain size={34}/></div><small>QUESTION 01 / 05</small><h3>Which planet is known as the Red Planet?</h3><div className="fake-option selected">A. Mars <CircleCheck size={16}/></div><div className="fake-option">B. Venus</div><div className="fake-option">C. Jupiter</div><div className="fake-option">D. Saturn</div><div className="preview-progress"><span></span></div></div><div className="floating-score"><ChartNoAxesColumnIncreasing size={20}/><div><b>100%</b><small>Your best score</small></div></div><div className="floating-plus"><Plus size={24}/></div></div></section>
    <section className="features section-wrap"><div className="section-heading"><span className="eyebrow">WHY QUIZZY?</span><h2>Everything you need to quiz smarter</h2><p>A simple space to create, share, and take quizzes.</p></div><div className="feature-grid"><article className="feature-card"><div className="feature-icon lavender"><Plus/></div><h3>Create your quiz</h3><p>Add questions, multiple-choice options, and choose the correct answer.</p></article><article className="feature-card"><div className="feature-icon blue"><Brain/></div><h3>Challenge yourself</h3><p>Explore quizzes created by others and answer one question at a time.</p></article><article className="feature-card"><div className="feature-icon green"><ChartNoAxesColumnIncreasing/></div><h3>See your results</h3><p>Get your score instantly and review the correct answers.</p></article></div></section>
  </main>;
}