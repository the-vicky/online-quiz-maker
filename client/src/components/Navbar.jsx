import { Link, NavLink, useNavigate } from "react-router-dom";
import { BookOpen, LogOut, PlusCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return <header className="topbar"><div className="nav-inner">
    <Link to="/" className="brand"><span className="brand-icon"><BookOpen size={21}/></span> Quizzy</Link>
    <nav><NavLink to="/quizzes">Explore quizzes</NavLink>{user && <NavLink to="/create"><PlusCircle size={16}/> Create quiz</NavLink>}</nav>
    <div className="nav-actions">{user ? <><span className="user-name">Hi, {user.name}</span><button className="btn btn-light btn-small" onClick={() => { logout(); navigate("/"); }}><LogOut size={15}/> Logout</button></> : <><Link className="nav-login" to="/login">Log in</Link><Link className="btn btn-primary btn-small" to="/register">Get started</Link></>}</div>
  </div></header>;
}