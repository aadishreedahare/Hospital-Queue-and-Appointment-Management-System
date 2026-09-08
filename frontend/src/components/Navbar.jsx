import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="bg-primary-700 text-white px-6 py-4 flex items-center justify-between">
      <Link to="/" className="font-bold text-lg">
        🏥 QueueCare
      </Link>
      <div className="flex items-center gap-4 text-sm">
        {user ? (
          <>
            <Link to="/">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
            {user.role === "staff" && <Link to="/staff/queue">Staff Queue</Link>}
            <span className="opacity-80">Hi, {user.name}</span>
            <button onClick={handleLogout} className="bg-primary-600 px-3 py-1 rounded hover:bg-primary-500">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
