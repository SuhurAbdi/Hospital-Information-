import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  const [patients, setPatients] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [adminStats, setAdminStats] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    let cancelled = false;

    const getItems = (response) => {
      const data = response.data;

      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.data)) return data.data;

      return [];
    };

    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const results = await Promise.allSettled([
          api.get("/patients"),
          api.get("/consultations"),
          api.get("/medical-records"),
          api.get("/notifications"),
        ]);

        if (cancelled) return;

        if (results[0].status === "fulfilled") {
          setPatients(getItems(results[0].value));
        }

        if (results[1].status === "fulfilled") {
          setConsultations(getItems(results[1].value));
        }

        if (results[2].status === "fulfilled") {
          setMedicalRecords(getItems(results[2].value));
        }

        if (results[3].status === "fulfilled") {
          setNotifications(getItems(results[3].value));
        }

        const failedRequests = results.filter(
          (result) => result.status === "rejected",
        );

        if (failedRequests.length > 0) {
          console.error("Some dashboard requests failed:", failedRequests);
          setError("Some dashboard information could not be loaded.");
        }

        // Only administrators can load account statistics.
        if (isAdmin) {
          try {
            const response = await api.get("/admin/dashboard-stats");

            if (!cancelled) {
              setAdminStats(response.data);
            }
          } catch (adminError) {
            console.error("Administrator statistics error:", adminError);

            if (!cancelled) {
              setError(
                "Unable to load account statistics. Please check your administrator access.",
              );
            }
          }
        }
      } catch (err) {
        console.error("Dashboard API error:", err);

        if (!cancelled) {
          if (err.response) {
            setError(
              err.response.data.message || "Unable to load dashboard data.",
            );
          } else {
            setError("Cannot connect to the Laravel server.");
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          {/* Welcome Section */}

          <div className="welcome-section">
            <h2>Welcome to MediConnect 👋</h2>

            <p>
              Manage patients, consultations, medical records, and emergency
              cases from one place.
            </p>
          </div>

          {/* Error */}

          {error && <div className="dashboard-error">{error}</div>}

          {/* Administrator Account Statistics */}

          {isAdmin && (
            <>
              <div className="welcome-section">
                <h2>Staff and Account Overview</h2>

                <p>
                  View the number of registered accounts and staff members by
                  role.
                </p>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon blue">👥</div>
                  <div>
                    <span>Total Accounts</span>
                    <h3>{loading ? "..." : (adminStats?.total_users ?? 0)}</h3>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon red">🛡️</div>
                  <div>
                    <span>Administrators</span>
                    <h3>
                      {loading ? "..." : (adminStats?.administrators ?? 0)}
                    </h3>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">🩺</div>
                  <div>
                    <span>Doctors</span>
                    <h3>{loading ? "..." : (adminStats?.doctors ?? 0)}</h3>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon orange">👨‍⚕️</div>
                  <div>
                    <span>Specialists</span>
                    <h3>{loading ? "..." : (adminStats?.specialists ?? 0)}</h3>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">👩‍⚕️</div>
                  <div>
                    <span>Nurses</span>
                    <h3>{loading ? "..." : (adminStats?.nurses ?? 0)}</h3>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">📝</div>
                  <div>
                    <span>Receptionists</span>
                    <h3>
                      {loading ? "..." : (adminStats?.receptionists ?? 0)}
                    </h3>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Hospital Statistics */}

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue">👥</div>

              <div>
                <span>Total Patients</span>
                <h3>{loading ? "..." : patients.length}</h3>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">🩺</div>

              <div>
                <span>Consultations</span>
                <h3>{loading ? "..." : consultations.length}</h3>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">📋</div>

              <div>
                <span>Medical Records</span>
                <h3>{loading ? "..." : medicalRecords.length}</h3>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon red">🚑</div>

              <div>
                <span>Emergency Cases</span>
                <h3>—</h3>
              </div>
            </div>
          </div>

          {/* Dashboard Cards */}

          <div className="dashboard-grid">
            {/* Recent Notifications */}

            <div className="dashboard-card">
              <div className="card-header">
                <h3>Notifications</h3>

                <button
                  onClick={() => (window.location.href = "/notifications")}
                >
                  View All
                </button>
              </div>

              <div className="notifications-list">
                {loading && (
                  <div className="empty-state">
                    <div>⏳</div>
                    <p>Loading notifications...</p>
                  </div>
                )}

                {!loading && notifications.length === 0 && (
                  <div className="empty-state">
                    <div>🔔</div>
                    <p>No notifications found.</p>
                  </div>
                )}

                {!loading &&
                  notifications.length > 0 &&
                  notifications.slice(0, 5).map((notification) => (
                    <div
                      key={notification.id}
                      className={`notification-item ${
                        notification.read_at ? "read" : "unread"
                      }`}
                    >
                      <div className="notification-icon">🔔</div>

                      <div className="notification-content">
                        <div className="notification-top">
                          <strong>
                            {notification.data?.title || "New Notification"}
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
                    </div>
                  ))}
              </div>
            </div>

            {/* Notifications */}

            <div className="dashboard-card">
              <div className="card-header">
                <h3>Notifications</h3>

                <button
                  onClick={() => (window.location.href = "/notifications")}
                >
                  View All
                </button>
              </div>

              <div className="empty-state">
                <div>🔔</div>
                <p>Notification center will appear here.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
