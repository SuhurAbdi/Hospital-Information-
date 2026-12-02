import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";

function EmergencyCases() {
  const navigate = useNavigate();

  const [emergencyCases, setEmergencyCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchEmergencyCases = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/emergency-cases");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setEmergencyCases(data);
    } catch (err) {
      console.error("Failed to load emergency cases:", err);

      setError(
        err.response?.data?.message || "Failed to load emergency cases.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEmergencyCases();
  }, []);

  const getPriorityClass = (priority) => {
    switch (priority) {
      case "emergency":
        return "priority-emergency";

      case "critical":
        return "priority-critical";

      case "urgent":
        return "priority-urgent";

      default:
        return "";
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "active":
        return "status-active";

      case "acknowledged":
        return "status-acknowledged";

      case "resolved":
        return "status-resolved";

      default:
        return "";
    }
  };

  const formatPriority = (priority) => {
    if (!priority) {
      return "—";
    }

    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

  const formatStatus = (status) => {
    if (!status) {
      return "—";
    }

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (date) => {
    if (!date) {
      return "—";
    }

    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="dashboard-layout">
      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <main className="main-content">
        {/* NAVBAR */}
        <Navbar />

        {/* PAGE CONTENT */}
        <section className="dashboard-content">
          <div className="page-container">
            {/* PAGE HEADER */}
            <div className="page-header">
              <div>
                <h1>Emergency Cases</h1>

                <p>Monitor and manage emergency cases in your hospital.</p>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                }}
              >
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => fetchEmergencyCases(true)}
                  disabled={refreshing}
                >
                  {refreshing ? "Refreshing..." : "↻ Refresh"}
                </button>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => navigate("/emergency-cases/add")}
                >
                  + New Emergency Case
                </button>
              </div>
            </div>

            {/* ERROR */}
            {error && <div className="error-message">{error}</div>}

            {/* LOADING */}
            {loading ? (
              <div className="loading-message">Loading emergency cases...</div>
            ) : emergencyCases.length === 0 ? (
              /* EMPTY STATE */
              <div className="empty-state">
                <h3>No Emergency Cases</h3>

                <p>There are currently no emergency cases in your hospital.</p>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => navigate("/emergency-cases/add")}
                >
                  Create Emergency Case
                </button>
              </div>
            ) : (
              /* TABLE */
              <div className="table-card">
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Patient</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Description</th>
                        <th>Created</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {emergencyCases.map((emergencyCase) => (
                        <tr key={emergencyCase.id}>
                          {/* ID */}
                          <td>
                            <span className="emergency-id">
                              #{emergencyCase.id}
                            </span>
                          </td>

                          {/* PATIENT */}
                          <td>
                            <span className="emergency-patient">
                              {emergencyCase.patient?.name || "—"}
                            </span>
                          </td>

                          {/* PRIORITY */}
                          <td>
                            <span
                              className={`priority-badge ${getPriorityClass(
                                emergencyCase.priority,
                              )}`}
                            >
                              {formatPriority(emergencyCase.priority)}
                            </span>
                          </td>

                          {/* STATUS */}
                          <td>
                            <span
                              className={`status-badge ${getStatusClass(
                                emergencyCase.status,
                              )}`}
                            >
                              {formatStatus(emergencyCase.status)}
                            </span>
                          </td>

                          {/* DESCRIPTION */}
                          <td className="description-cell">
                            {emergencyCase.description || "—"}
                          </td>

                          {/* CREATED */}
                          <td>{formatDate(emergencyCase.created_at)}</td>

                          {/* ACTION */}
                          <td>
                            <button
                              type="button"
                              className="secondary-button"
                              onClick={() =>
                                navigate(`/emergency-cases/${emergencyCase.id}`)
                              }
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default EmergencyCases;
