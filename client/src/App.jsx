import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Quizzes from "./pages/Quizzes";
import CreateQuiz from "./pages/CreateQuiz";
import TakeQuiz from "./pages/TakeQuiz";
import Results from "./pages/Results";

export default function App() {
  return <><Navbar/><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/login" element={<Auth mode="login"/>}/>
    <Route path="/register" element={<Auth mode="register"/>}/>
    <Route path="/quizzes" element={<Quizzes/>}/>
    <Route path="/create" element={<ProtectedRoute><CreateQuiz/></ProtectedRoute>}/>
    <Route path="/edit/:id" element={<ProtectedRoute><CreateQuiz/></ProtectedRoute>}/>
    <Route path="/quiz/:id" element={<TakeQuiz/>}/>
    <Route path="/results" element={<ProtectedRoute><Results/></ProtectedRoute>}/>
    <Route path="*" element={<main className="page-wrap"><h1>Page not found</h1></main>}/>
  </Routes><footer className="footer">Made for curious minds. <b>Quizzy</b> © {new Date().getFullYear()}</footer></>;
}