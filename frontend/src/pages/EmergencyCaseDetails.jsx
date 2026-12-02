import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";

function EmergencyCaseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [emergencyCase, setEmergencyCase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const fetchEmergencyCase = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/emergency-cases/${id}`);

      setEmergencyCase(response.data);
    } catch (err) {
      console.error("Failed to load emergency case:", err);

      setError(err.response?.data?.message || "Failed to load emergency case.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmergencyCase();
  }, [id]);

  const formatText = (value) => {
    if (!value) {
      return "—";
    }

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const formatDate = (date) => {
    if (!date) {
      return "—";
    }

    return new Date(date).toLocaleString();
  };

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

  const handleDelete = async () => {
    try {
      setDeleting(true);
      setError("");

      await api.delete(`/emergency-cases/${id}`);

      navigate("/emergency-cases");
    } catch (err) {
      setDeleting(false);

      setError(
        err.response?.data?.message || "Failed to delete emergency case.",
      );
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

  /*
  |--------------------------------------------------------------------------
  | Attachment URL
  |--------------------------------------------------------------------------
  */

  const getAttachmentUrl = () => {
    if (!emergencyCase?.attachment) {
      return null;
    }

    return `http://127.0.0.1:8000/storage/${emergencyCase.attachment}`;
  };

  const getAttachmentName = () => {
    if (!emergencyCase?.attachment) {
      return "";
    }

    return emergencyCase.attachment.split("/").pop();
  };

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <section className="dashboard-content">
            <div className="page-container">
              <div className="loading-message">Loading emergency case...</div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <section className="dashboard-content">
            <div className="page-container">
              <div className="error-message">{error}</div>

              <button
                type="button"
                className="secondary-button"
                onClick={() => navigate("/emergency-cases")}
              >
                Back to Emergency Cases
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (!emergencyCase) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <section className="dashboard-content">
            <div className="page-container">
              <div className="empty-state">
                <h3>Emergency Case Not Found</h3>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => navigate("/emergency-cases")}
                >
                  Back to Emergency Cases
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const attachmentUrl = getAttachmentUrl();
  const attachmentName = getAttachmentName();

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
                <h1>Emergency Case Details</h1>

                <p>View emergency case #{emergencyCase.id}</p>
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
                  onClick={() => navigate("/emergency-cases")}
                >
                  Back
                </button>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() =>
                    navigate(`/emergency-cases/${emergencyCase.id}/edit`)
                  }
                >
                  Edit Case
                </button>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={deleting}
                >
                  Delete Case
                </button>
              </div>
            </div>

            {showDeleteConfirm && (
              <div className="delete-confirmation">
                <div className="delete-confirmation-content">
                  <h3>Are you sure?</h3>

                  <p>
                    Are you sure you want to delete emergency case #
                    {emergencyCase.id}?
                  </p>

                  <p className="delete-warning">
                    This action cannot be undone.
                  </p>

                  <div className="delete-confirmation-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={deleting}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={handleDelete}
                      disabled={deleting}
                    >
                      {deleting ? "Deleting..." : "Yes, Delete Case"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* DETAILS CARD */}

            <div className="details-card">
              {/* CASE INFORMATION */}

              <div className="details-section">
                <h2>Case Information</h2>

                <div className="details-grid">
                  <div>
                    <strong>Case ID</strong>

                    <p>#{emergencyCase.id}</p>
                  </div>

                  <div>
                    <strong>Priority</strong>

                    <p>
                      <span
                        className={`priority-badge ${getPriorityClass(
                          emergencyCase.priority,
                        )}`}
                      >
                        {formatText(emergencyCase.priority)}
                      </span>
                    </p>
                  </div>

                  <div>
                    <strong>Status</strong>

                    <p>
                      <span
                        className={`status-badge ${getStatusClass(
                          emergencyCase.status,
                        )}`}
                      >
                        {formatText(emergencyCase.status)}
                      </span>
                    </p>
                  </div>

                  <div>
                    <strong>Created</strong>

                    <p>{formatDate(emergencyCase.created_at)}</p>
                  </div>

                  <div>
                    <strong>Last Updated</strong>

                    <p>{formatDate(emergencyCase.updated_at)}</p>
                  </div>
                </div>
              </div>

              {/* PATIENT */}

              <div className="details-section">
                <h2>Patient</h2>

                <div className="details-grid">
                  <div>
                    <strong>Patient Name</strong>

                    <p>{emergencyCase.patient?.name || "—"}</p>
                  </div>

                  <div>
                    <strong>Patient ID</strong>

                    <p>
                      {emergencyCase.patient?.id ||
                        emergencyCase.patient_id ||
                        "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* DESCRIPTION */}

              <div className="details-section">
                <h2>Emergency Description</h2>

                <p>{emergencyCase.description || "No description provided."}</p>
              </div>

              {/* MEDICAL ATTACHMENT */}

              <div className="details-section">
                <h2>Medical Attachment</h2>

                {attachmentUrl ? (
                  <div className="attachment-details">
                    <div className="attachment-actions">
                      <a
                        href={attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="primary-button"
                      >
                        View Attachment
                      </a>

                      <a
                        href={attachmentUrl}
                        download={attachmentName}
                        className="secondary-button"
                      >
                        Download
                      </a>
                    </div>
                  </div>
                ) : (
                  <p>No medical attachment uploaded.</p>
                )}
              </div>

              {/* CASE CREATOR */}

              <div className="details-section">
                <h2>Case Creator</h2>

                <div className="details-grid">
                  <div>
                    <strong>Name</strong>

                    <p>{emergencyCase.creator?.name || "—"}</p>
                  </div>

                  <div>
                    <strong>User ID</strong>

                    <p>{emergencyCase.creator?.id || "—"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default EmergencyCaseDetails;
