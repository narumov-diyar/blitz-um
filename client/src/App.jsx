import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import QuizEditor from "./pages/QuizEditor";
import HostGame from "./pages/HostGame";
import PlayGame from "./pages/PlayGame";
import Profile from "./pages/Profile";
import GameResults from "./pages/GameResults";
import RequireAuth from "./RequireAuth";

function Index() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "ORGANIZER" ? "/dashboard" : "/profile"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<RequireAuth role="ORGANIZER"><Dashboard /></RequireAuth>} />
      <Route path="/quizzes/:id" element={<RequireAuth role="ORGANIZER"><QuizEditor /></RequireAuth>} />
      <Route path="/host/:code" element={<RequireAuth role="ORGANIZER"><HostGame /></RequireAuth>} />
      <Route path="/profile" element={<RequireAuth role="PARTICIPANT"><Profile /></RequireAuth>} />
      <Route path="/play/:code" element={<RequireAuth role="PARTICIPANT"><PlayGame /></RequireAuth>} />
      <Route path="/results/:gameId" element={<RequireAuth><GameResults /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
