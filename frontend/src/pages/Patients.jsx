import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";

function Patients() {
  const [patients, setPatients] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    const loadPatients = async () => {
      try {
        setLoading(true);

        setError("");

        const response = await api.get("/patients");

        console.log("Patients:", response.data);

        const patientData = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        setPatients(patientData);
      } catch (err) {
        console.error("Patients API error:", err);

        if (err.response) {
          setError(err.response.data.message || "Unable to load patients.");
        } else {
          setError("Cannot connect to the Laravel server.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadPatients();
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          <div className="welcome-section">
            <h2>Patients</h2>

            <p>View and manage registered patients in the hospital system.</p>
          </div>

          {error && <div className="dashboard-error">{error}</div>}

          <div className="dashboard-card patients-page-card">
            <div className="card-header">
              <div>
                <h3>Patient List</h3>

                {!loading && (
                  <span className="notification-summary">
                    {patients.length} patient
                    {patients.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>

              <button onClick={() => navigate("/patients/add")}>
                + Add Patient
              </button>
            </div>

            {loading && (
              <div className="empty-state">
                <div>⏳</div>

                <p>Loading patients...</p>
              </div>
            )}

            {!loading && patients.length === 0 && (
              <div className="empty-state">
                <div>👥</div>

                <p>No patients found.</p>
              </div>
            )}

            {!loading && patients.length > 0 && (
              <div className="patients-table-container">
                <table className="patients-table">
                  <thead>
                    <tr>
                      <th>Patient</th>

                      <th>Gender</th>

                      <th>Date of Birth</th>

                      <th>Phone</th>

                      <th>Blood Group</th>

                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {patients.map((patient) => (
                      <tr key={patient.id}>
                        <td>
                          <div className="patient-name">
                            <div className="patient-avatar">
                              {patient.name?.charAt(0).toUpperCase() || "P"}
                            </div>

                            <div>
                              <strong>
                                {patient.name || "Unknown Patient"}
                              </strong>
                            </div>
                          </div>
                        </td>

                        <td>{patient.gender || "—"}</td>

                        <td>{patient.date_of_birth || "—"}</td>

                        <td>{patient.phone || "—"}</td>

                        <td>{patient.blood_group || "—"}</td>

                        <td>
                          <button
                            className="view-button"
                            onClick={() => navigate(`/patients/${patient.id}`)}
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

export default Patients;
