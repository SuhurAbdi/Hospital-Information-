import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function ViewMedicalRecord() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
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

  const formatDate = (date) => {
    if (!date) {
      return "—";
    }

    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="page-container medical-record-view-page">
          {/* PAGE HEADER */}
          <div className="page-header">
            <div>
              <h1>Medical Record</h1>

              <p>View complete patient medical record details.</p>
            </div>

            <div className="medical-record-header-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => navigate("/medical-records")}
              >
                ← Back to Medical Records
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={() => navigate(`/medical-records/${id}/edit`)}
              >
                Edit Record
              </button>
              <button
                type="button"
                className="danger-button"
                onClick={() => navigate(`/medical-records/${id}/delete`)}
              >
                Delete Record
              </button>
            </div>
          </div>

          {/* ERROR */}
          {error && <div className="error-message">{error}</div>}

          {/* LOADING */}
          {loading ? (
            <div className="loading-message">Loading medical record...</div>
          ) : !record ? (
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
            <>
              {/* RECORD SUMMARY */}
              <div className="medical-record-card">
                {/* RECORD HEADER */}
                <div className="medical-record-card-header">
                  <div>
                    <span className="medical-record-label">Medical Record</span>

                    <h2>#{record.id}</h2>
                  </div>

                  <span className="status-badge record-type">
                    {record.record_type || "—"}
                  </span>
                </div>

                {/* PATIENT INFORMATION */}
                <div className="medical-record-section">
                  <h3>Patient Information</h3>

                  <div className="medical-record-grid">
                    <div className="medical-record-field">
                      <span>Patient Name</span>

                      <strong>{record.patient?.name || "—"}</strong>
                    </div>

                    <div className="medical-record-field">
                      <span>Doctor</span>

                      <strong>{record.doctor?.name || "—"}</strong>
                    </div>

                    <div className="medical-record-field">
                      <span>Record Type</span>

                      <strong>{record.record_type || "—"}</strong>
                    </div>

                    <div className="medical-record-field">
                      <span>Date Created</span>

                      <strong>{formatDate(record.created_at)}</strong>
                    </div>
                  </div>
                </div>

                {/* CLINICAL INFORMATION */}
                <div className="medical-record-section">
                  <h3>Clinical Information</h3>

                  <div className="medical-record-details">
                    <div className="medical-record-detail">
                      <span>Clinical Notes</span>

                      <p>
                        {record.clinical_notes ||
                          "No clinical notes available."}
                      </p>
                    </div>

                    <div className="medical-record-detail">
                      <span>Diagnosis</span>

                      <p>{record.diagnosis || "No diagnosis available."}</p>
                    </div>

                    <div className="medical-record-detail">
                      <span>Treatment</span>

                      <p>
                        {record.treatment ||
                          "No treatment information available."}
                      </p>
                    </div>

                    <div className="medical-record-detail">
                      <span>Prescription</span>

                      <p>
                        {record.prescription || "No prescription available."}
                      </p>
                    </div>

                    <div className="medical-record-detail">
                      <span>Allergies</span>

                      <p>{record.allergies || "No allergies recorded."}</p>
                    </div>

                    <div className="medical-record-detail">
                      <span>Additional Notes</span>

                      <p>
                        {record.additional_notes ||
                          "No additional notes available."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default ViewMedicalRecord;
