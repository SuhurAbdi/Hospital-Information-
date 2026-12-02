import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function DeleteMedicalRecord() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const fetchMedicalRecord = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/medical-records/${id}`);

      setRecord(response.data);
    } catch (err) {
      console.error("Failed to load medical record:", err);

      setError(err.response?.data?.message || "Failed to load medical record.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicalRecord();
  }, [id]);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      setError("");

      await api.delete(`/medical-records/${id}`);

      navigate("/medical-records");
    } catch (err) {
      console.error("Failed to delete medical record:", err);

      setError(
        err.response?.data?.message || "Failed to delete medical record.",
      );

      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <div className="page-container">
            <div className="loading-message">Loading medical record...</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="page-container delete-medical-record-page">
          <div className="page-header">
            <div>
              <h1>Delete Medical Record</h1>

              <p>Permanently remove this medical record.</p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={() => navigate(`/medical-records/${id}`)}
              disabled={deleting}
            >
              ← Back to Medical Record
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          {!record ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>

              <h3>Medical Record Not Found</h3>

              <p>The requested medical record could not be found.</p>

              <button
                type="button"
                className="primary-button"
                onClick={() => navigate("/medical-records")}
              >
                Back to Medical Records
              </button>
            </div>
          ) : (
            <div className="delete-medical-record-card">
              <div className="delete-medical-record-icon">⚠️</div>

              <h2>Delete Medical Record #{record.id}?</h2>

              <p className="delete-warning">
                Are you sure you want to delete this medical record? This action
                cannot be undone.
              </p>

              <div className="delete-record-summary">
                <div>
                  <span>Patient</span>

                  <strong>{record.patient?.name || "—"}</strong>
                </div>

                <div>
                  <span>Record Type</span>

                  <strong>{record.record_type || "—"}</strong>
                </div>

                <div>
                  <span>Diagnosis</span>

                  <strong>{record.diagnosis || "—"}</strong>
                </div>
              </div>

              <div className="delete-medical-record-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => navigate(`/medical-records/${id}`)}
                  disabled={deleting}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="danger-button"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete Medical Record"}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default DeleteMedicalRecord;
