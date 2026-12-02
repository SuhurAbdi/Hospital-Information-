import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const loadUnreadCount = async () => {
      try {
        const response = await api.get("/notifications/unread-count");
        setUnreadCount(response.data.unread_count || 0);
      } catch (error) {
        console.error("Unread notification error:", error);
      }
    };

    loadUnreadCount();
  }, []);

  const handleNotificationClick = () => {
    navigate("/notifications");
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <h1>Dashboard</h1>
        <p>Hospital Management System</p>
      </div>

      <div className="navbar-right">
        {user?.role === "admin" && (
          <Link to="/create-account" className="navbar-create-account">
            + Create Account
          </Link>
        )}

        <button
          className="notification-button"
          onClick={handleNotificationClick}
          title="Notifications"
        >
          🔔
          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="user-profile">
          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="user-info">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.role || "User"}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
