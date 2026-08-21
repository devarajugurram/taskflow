import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="navbar">
      <Link className="brand" to="/dashboard">
        TaskFlow
      </Link>

      <nav className="nav-links">
        {user && (
          <>
            <Link className={location.pathname === "/dashboard" ? "active" : ""} to="/dashboard">
              Dashboard
            </Link>
            <Link className={location.pathname === "/tasks" ? "active" : ""} to="/tasks">
              Tasks
            </Link>
          </>
        )}
      </nav>

      <div className="nav-actions">
        
        {user && (
          <>
            <span className="user-name">{user.name}</span>
            <button className="button button-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
        <button className="icon-button" onClick={toggleTheme} title="Toggle theme">
          {theme === "light" ? "Dark" : "Light"}
        </button>
      </div>
    </header>
  );
}
