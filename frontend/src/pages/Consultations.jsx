import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";

function Consultations() {
  const navigate = useNavigate();

  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadConsultations = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/consultations");

        console.log("Consultations:", response.data);

        const consultationData = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        setConsultations(consultationData);
      } catch (err) {
        console.error("Consultations API error:", err);

        if (err.response) {
          setError(
            err.response.data.message || "Unable to load consultations.",
          );
        } else {
          setError("Cannot connect to the Laravel server.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadConsultations();
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          <div className="welcome-section">
            <h2>Consultations</h2>

            <p>View and manage doctor-to-specialist clinical consultations.</p>
          </div>

          {error && <div className="dashboard-error">{error}</div>}

          <div className="dashboard-card">
            <div className="card-header">
              <div>
                <h3>Consultation List</h3>

                {!loading && (
                  <span className="notification-summary">
                    {consultations.length} consultation
                    {consultations.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </div>

            {loading && (
              <div className="empty-state">
                <div>⏳</div>

                <p>Loading consultations...</p>
              </div>
            )}

            {!loading && consultations.length === 0 && (
              <div className="empty-state">
                <div>🩺</div>

                <p>No consultations found.</p>
              </div>
            )}

            {!loading && consultations.length > 0 && (
              <div className="patients-table-container">
                <table className="patients-table">
                  <thead>
                    <tr>
                      <th>ID</th>

                      <th>Patient</th>

                      <th>Requesting Doctor</th>

                      <th>Specialist</th>

                      <th>Priority</th>

                      <th>Status</th>

                      <th>Question</th>

                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {consultations.map((consultation) => (
                      <tr key={consultation.id}>
                        <td>#{consultation.id}</td>

                        <td>{consultation.patient?.name || "—"}</td>

                        <td>{consultation.requesting_doctor?.name || "—"}</td>

                        <td>{consultation.specialist?.name || "—"}</td>

                        <td>
                          <span
                            className={`status-badge ${
                              consultation.priority || ""
                            }`}
                          >
                            {consultation.priority || "—"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${
                              consultation.status || ""
                            }`}
                          >
                            {consultation.status || "—"}
                          </span>
                        </td>

                        <td>
                          {consultation.question ? consultation.question : "—"}
                        </td>

                        <td>
                          <button
                            className="view-button"
                            onClick={() =>
                              navigate(`/consultations/${consultation.id}`)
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
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Consultations;
