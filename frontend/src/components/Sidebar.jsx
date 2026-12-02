import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <aside className="sidebar">
      {/* Logo */}

      <div className="sidebar-logo">
        <div className="logo-icon">🏥</div>

        <div className="logo-text">
          <h2>MediConnect</h2>
          <span>Hospital System</span>
        </div>
      </div>

      {/* Navigation */}

      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <span className="nav-icon">📊</span>
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/patients"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <span className="nav-icon">👥</span>
          <span>Patients</span>
        </NavLink>

        <NavLink
          to="/consultations"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <span className="nav-icon">🩺</span>
          <span>Consultations</span>
        </NavLink>

        <NavLink
          to="/medical-records"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <span className="nav-icon">📋</span>
          <span>Medical Records</span>
        </NavLink>

        <NavLink
          to="/notifications"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <span className="nav-icon">🔔</span>
          <span>Notifications</span>
        </NavLink>

        <NavLink
          to="/emergency-cases"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <span className="nav-icon">🚑</span>
          <span>Emergency Cases</span>
        </NavLink>

        <NavLink
          to="/emergency-cases/deleted"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <span className="nav-icon">🗂️</span>
          <span>Backup Cases</span>
        </NavLink>
      </nav>
      {/* Logout */}

      <div className="sidebar-bottom">
        <button className="logout-button" onClick={handleLogout}>
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
