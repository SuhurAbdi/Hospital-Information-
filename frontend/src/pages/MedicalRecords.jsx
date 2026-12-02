import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function MedicalRecords() {
  const navigate = useNavigate();

  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMedicalRecords = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/medical-records");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setMedicalRecords(data);
    } catch (err) {
      console.error("Failed to load medical records:", err);

      setError(
        err.response?.data?.message || "Failed to load medical records.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicalRecords();
  }, []);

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

        <div className="page-container">
          {/* PAGE HEADER */}
          <div className="page-header">
            <div>
              <h1>Medical Records</h1>

              <p>View and manage patient medical records.</p>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={() => navigate("/medical-records/add")}
            >
              + Add Medical Record
            </button>
          </div>

          {/* ERROR */}
          {error && <div className="error-message">{error}</div>}

          {/* LOADING */}
          {loading ? (
            <div className="loading-message">Loading medical records...</div>
          ) : medicalRecords.length === 0 ? (
            /* EMPTY STATE */
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>

              <h3>No Medical Records</h3>

              <p>There are currently no medical records available.</p>

              <button
                type="button"
                className="primary-button"
                onClick={() => navigate("/medical-records/add")}
              >
                + Add Medical Record
              </button>
            </div>
          ) : (
            /* TABLE */
            <div className="table-card">
              <div className="table-card-header">
                <div>
                  <h3>Patient Medical Records</h3>

                  <p>
                    {medicalRecords.length} record
                    {medicalRecords.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Record Type</th>
                      <th>Diagnosis</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {medicalRecords.map((record) => (
                      <tr key={record.id}>
                        <td>
                          <span className="emergency-id">#{record.id}</span>
                        </td>

                        <td>
                          <span className="emergency-patient">
                            {record.patient?.name || "—"}
                          </span>
                        </td>

                        <td>{record.doctor?.name || "—"}</td>

                        <td>
                          <span className="status-badge status-backup">
                            {record.record_type || "—"}
                          </span>
                        </td>

                        <td className="description-cell">
                          {record.diagnosis || "—"}
                        </td>

                        <td>{formatDate(record.created_at)}</td>

                        <td>
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() =>
                              navigate(`/medical-records/${record.id}`)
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
      </main>
    </div>
  );
}

export default MedicalRecords;
