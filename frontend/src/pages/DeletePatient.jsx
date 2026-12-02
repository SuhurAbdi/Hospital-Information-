import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function DeletePatient() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/patients/${id}`);

        setPatient(response.data.data || response.data);
      } catch (err) {
        console.error("Failed to load patient:", err);

        setError(
          err.response?.data?.message || "Failed to load patient information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id]);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      setError("");

      await api.delete(`/patients/${id}`);

      navigate("/patients");
    } catch (err) {
      console.error("Failed to delete patient:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete patient. The patient may have related medical records or consultations.",
      );

      setDeleting(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="page-container delete-patient-page">
          <div className="page-header">
            <div>
              <h1>Delete Patient</h1>
              <p>Review the patient information before proceeding.</p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={() => navigate(`/patients/${id}`)}
              disabled={deleting}
            >
              ← Back to Patient Details
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          {loading ? (
            <div className="loading-message">
              Loading patient information...
            </div>
          ) : !patient ? (
            <div className="empty-state">
              <h3>Patient Not Found</h3>
              <p>We could not find this patient.</p>

              <button
                type="button"
                className="primary-button"
                onClick={() => navigate("/patients")}
              >
                Back to Patients
              </button>
            </div>
          ) : (
            <div className="delete-patient-card">
              <div className="delete-patient-icon">⚠️</div>

              <h2>Delete {patient.name}?</h2>

              <p className="delete-patient-warning">
                You are about to delete this patient's record. This action may
                affect associated medical records and consultations. Do not
                proceed until the database relationships and deletion policy
                have been checked.
              </p>

              <div className="delete-patient-summary">
                <div>
                  <span>Patient Number</span>
                  <strong>{patient.patient_number || "—"}</strong>
                </div>

                <div>
                  <span>Patient Name</span>
                  <strong>{patient.name || "—"}</strong>
                </div>

                <div>
                  <span>Email</span>
                  <strong>{patient.email || "—"}</strong>
                </div>
              </div>

              <div className="delete-patient-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => navigate(`/patients/${id}`)}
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
                  {deleting ? "Deleting..." : "Delete Patient"}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default DeletePatient;
