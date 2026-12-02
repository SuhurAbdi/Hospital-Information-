import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Load saved notifications from Laravel
  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications");

      const notificationData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];

      setNotifications(notificationData);
    } catch (err) {
      console.error("Notifications API error:", err);

      if (err.response) {
        setError(err.response.data?.message || "Unable to load notifications.");
      } else {
        setError("Cannot connect to the Laravel server.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Load notifications whenever this page opens or refreshes
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Mark one notification as read
  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? {
                ...notification,
                read_at: new Date().toISOString(),
              }
            : notification,
        ),
      );

      return true;
    } catch (err) {
      console.error("Mark notification as read error:", err);
      setError("Unable to mark this notification as read.");
      return false;
    }
  };

  // Open the related consultation
  const handleNotificationClick = async (notification) => {
    if (!notification.read_at) {
      await markAsRead(notification.id);
    }

    const consultationId = notification.data?.consultation_id;

    if (consultationId) {
      navigate(`/consultations/${consultationId}`);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await api.put("/notifications/read-all");

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          read_at: notification.read_at || new Date().toISOString(),
        })),
      );

      setError("");
    } catch (err) {
      console.error("Mark all notifications as read error:", err);
      setError("Unable to mark all notifications as read.");
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.read_at,
  ).length;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          <div className="welcome-section">
            <h2>Notifications</h2>
            <p>View and manage your hospital system notifications.</p>
          </div>

          {error && (
            <div className="dashboard-error">
              {error}
              <button
                type="button"
                onClick={loadNotifications}
                style={{ marginLeft: "12px" }}
              >
                Try again
              </button>
            </div>
          )}

          <div className="dashboard-card notifications-page-card">
            <div className="card-header">
              <div>
                <h3>Notifications</h3>

                <span className="notification-summary">
                  {unreadCount > 0
                    ? `${unreadCount} unread notification${
                        unreadCount > 1 ? "s" : ""
                      }`
                    : "All notifications are read"}
                </span>
              </div>

              {unreadCount > 0 && (
                <button type="button" onClick={markAllAsRead}>
                  Mark all as read
                </button>
              )}
            </div>

            {loading && (
              <div className="empty-state">
                <div>⏳</div>
                <p>Loading notifications...</p>
              </div>
            )}

            {!loading && !error && notifications.length === 0 && (
              <div className="empty-state">
                <div>🔔</div>
                <p>No notifications found.</p>
              </div>
            )}

            {!loading && notifications.length > 0 && (
              <div className="notifications-list">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`notification-item ${
                      notification.read_at ? "read" : "unread"
                    }`}
                    role="button"
                    tabIndex={0}
                    title="Open related consultation"
                    onClick={() => handleNotificationClick(notification)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        handleNotificationClick(notification);
                      }
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="notification-icon">🔔</div>

                    <div className="notification-content">
                      <div className="notification-top">
                        <strong>
                          {notification.data?.title ||
                            notification.data?.message ||
                            "New Notification"}
                        </strong>

                        {!notification.read_at && (
                          <span className="unread-dot">New</span>
                        )}
                      </div>

                      <p>
                        {notification.data?.message ||
                          notification.data?.description ||
                          "You have a new notification."}
                      </p>

                      <span className="notification-date">
                        {notification.created_at
                          ? new Date(notification.created_at).toLocaleString()
                          : ""}
                      </span>
                    </div>

                    {!notification.read_at && (
                      <button
                        type="button"
                        className="read-button"
                        onClick={async (event) => {
                          event.stopPropagation();
                          await markAsRead(notification.id);
                        }}
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Notifications;
