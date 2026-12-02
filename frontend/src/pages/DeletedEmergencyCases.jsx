import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function DeletedEmergencyCases() {
  const navigate = useNavigate();

  const [deletedCases, setDeletedCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [restoringId, setRestoringId] = useState(null);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);

  const fetchDeletedCases = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/emergency-cases/deleted");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setDeletedCases(data);
    } catch (err) {
      console.error("Failed to load deleted emergency cases:", err);

      setError(
        err.response?.data?.message || "Failed to load backup emergency cases.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeletedCases();
  }, []);

  const handleRestoreClick = (emergencyCase) => {
    setSelectedCase(emergencyCase);
    setShowRestoreConfirm(true);
  };

  const handleRestore = async () => {
    if (!selectedCase) {
      return;
    }

    try {
      setRestoringId(selectedCase.id);
      setError("");

      await api.post(`/emergency-cases/${selectedCase.id}/restore`);

      setDeletedCases((previousCases) =>
        previousCases.filter(
          (emergencyCase) => emergencyCase.id !== selectedCase.id,
        ),
      );

      setShowRestoreConfirm(false);
      setSelectedCase(null);
    } catch (err) {
      console.error("Failed to restore emergency case:", err);

      setError(
        err.response?.data?.message || "Failed to restore emergency case.",
      );
    } finally {
      setRestoringId(null);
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

    return new Date(date).toLocaleString();
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="page-container">
          {/* PAGE HEADER */}

          <div className="page-header">
            <div>
              <h1>Backup Cases</h1>

              <p>
                View and restore emergency cases that were previously deleted.
              </p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={() => navigate("/emergency-cases")}
            >
              ← Emergency Cases
            </button>
          </div>

          {/* ERROR */}

          {error && <div className="error-message">{error}</div>}

          {/* LOADING */}

          {loading ? (
            <div className="loading-message">Loading backup cases...</div>
          ) : deletedCases.length === 0 ? (
            /* EMPTY STATE */

            <div className="empty-state backup-empty-state">
              <div className="backup-icon">🗂️</div>

              <h3>No Deleted Cases</h3>

              <p>
                There are currently no deleted emergency cases in the backup.
              </p>

              <button
                type="button"
                className="primary-button"
                onClick={() => navigate("/emergency-cases")}
              >
                Back to Emergency Cases
              </button>
            </div>
          ) : (
            /* TABLE */

            <div className="table-card backup-table-card">
              <div className="backup-header">
                <div>
                  <h3>Deleted Emergency Cases</h3>

                  <p>
                    {deletedCases.length} deleted case
                    {deletedCases.length !== 1 ? "s" : ""}
                  </p>
                </div>

                <span className="backup-label">🗂️ Backup</span>
              </div>

              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Patient</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Description</th>
                      <th>Deleted At</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {deletedCases.map((emergencyCase) => (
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
                          <span className="priority-badge priority-backup">
                            {formatPriority(emergencyCase.priority)}
                          </span>
                        </td>

                        {/* STATUS */}

                        <td>
                          <span className="status-badge status-backup">
                            {formatStatus(emergencyCase.status)}
                          </span>
                        </td>

                        {/* DESCRIPTION */}

                        <td className="description-cell">
                          {emergencyCase.description || "—"}
                        </td>

                        {/* DELETED DATE */}

                        <td>{formatDate(emergencyCase.deleted_at)}</td>

                        {/* RESTORE */}

                        <td>
                          <button
                            type="button"
                            className="restore-button"
                            onClick={() => handleRestoreClick(emergencyCase)}
                            disabled={restoringId === emergencyCase.id}
                          >
                            {restoringId === emergencyCase.id
                              ? "Restoring..."
                              : "↩ Restore"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* RESTORE CONFIRMATION MODAL */}

          {showRestoreConfirm && selectedCase && (
            <div className="restore-modal-overlay">
              <div className="restore-modal">
                <div className="restore-modal-icon">✓</div>

                <h3>Restore Emergency Case?</h3>

                <p>Are you sure you want to restore this emergency case?</p>

                <div className="restore-modal-actions">
                  <button
                    type="button"
                    className="restore-cancel-btn"
                    onClick={() => {
                      setShowRestoreConfirm(false);
                      setSelectedCase(null);
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="restore-confirm-btn"
                    onClick={handleRestore}
                    disabled={restoringId === selectedCase.id}
                  >
                    {restoringId === selectedCase.id
                      ? "Restoring..."
                      : "Yes, Restore"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default DeletedEmergencyCases;
