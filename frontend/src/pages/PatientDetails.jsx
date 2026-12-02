import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";

function PatientDetails() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);

  const [medicalRecords, setMedicalRecords] = useState([]);

  const [loading, setLoading] = useState(true);

  const [loadingMedicalRecords, setLoadingMedicalRecords] = useState(true);

  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    patient_number: "",
    name: "",
    email: "",
    gender: "",
    date_of_birth: "",
    phone: "",
    blood_group: "",
    address: "",
  });

  useEffect(() => {
    const loadPatient = async () => {
      try {
        setLoading(true);

        setError("");

        const response = await api.get(`/patients/${id}`);

        console.log("Patient:", response.data);

        const patientData = response.data.data || response.data;

        setPatient(patientData);

        setFormData({
          patient_number: patientData.patient_number || "",

          name: patientData.name || "",

          email: patientData.email || "",

          gender: patientData.gender || "",

          date_of_birth: patientData.date_of_birth || "",

          phone: patientData.phone || "",

          blood_group: patientData.blood_group || "",

          address: patientData.address || "",
        });
      } catch (err) {
        console.error("Patient details API error:", err);

        if (err.response) {
          setError(err.response.data.message || "Unable to load patient.");
        } else {
          setError("Cannot connect to the Laravel server.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadPatient();
  }, [id]);

  /*
   * LOAD MEDICAL RECORDS
   */
  useEffect(() => {
    const loadMedicalRecords = async () => {
      try {
        setLoadingMedicalRecords(true);

        const response = await api.get("/medical-records");

        const records = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        const patientRecords = records.filter(
          (record) => String(record.patient_id) === String(id),
        );

        setMedicalRecords(patientRecords);
      } catch (err) {
        console.error("Medical records error:", err);
      } finally {
        setLoadingMedicalRecords(false);
      }
    };

    loadMedicalRecords();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      setError("");

      setSuccess("");

      const response = await api.put(`/patients/${id}`, formData);

      console.log("Patient updated:", response.data);

      const updatedPatient =
        response.data.data || response.data.patient || response.data;

      setPatient(updatedPatient);

      setFormData({
        patient_number: updatedPatient.patient_number || "",

        name: updatedPatient.name || "",

        email: updatedPatient.email || "",

        gender: updatedPatient.gender || "",

        date_of_birth: updatedPatient.date_of_birth || "",

        phone: updatedPatient.phone || "",

        blood_group: updatedPatient.blood_group || "",

        address: updatedPatient.address || "",
      });

      setSuccess("Patient information updated successfully.");

      setEditing(false);
    } catch (err) {
      console.error("Update patient error:", err);

      if (err.response) {
        if (err.response.data.errors) {
          const validationErrors = Object.values(err.response.data.errors)
            .flat()
            .join(" ");

          setError(validationErrors);
        } else {
          setError(err.response.data.message || "Unable to update patient.");
        }
      } else {
        setError("Cannot connect to the Laravel server.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);

    setError("");

    setSuccess("");

    if (patient) {
      setFormData({
        patient_number: patient.patient_number || "",

        name: patient.name || "",

        email: patient.email || "",

        gender: patient.gender || "",

        date_of_birth: patient.date_of_birth || "",

        phone: patient.phone || "",

        blood_group: patient.blood_group || "",

        address: patient.address || "",
      });
    }
  };

  const formatDate = (date) => {
    if (!date) {
      return "—";
    }

    return new Date(date).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <section className="dashboard-content">
            <div className="empty-state">
              <div>⏳</div>

              <p>Loading patient details...</p>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          {/* PAGE HEADER */}
          <div className="welcome-section">
            <button
              className="back-button"
              onClick={() => navigate("/patients")}
            >
              ← Back to Patients
            </button>

            <div className="page-title-row">
              <div>
                <h2>Patient Details</h2>

                <p>View and manage detailed patient information.</p>
              </div>
              {patient && !editing && (
                <div className="patient-header-actions">
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                      setEditing(true);
                      setError("");
                      setSuccess("");
                    }}
                  >
                    ✏️ Edit Patient
                  </button>

                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => navigate(`/patients/${id}/delete`)}
                  >
                    🗑️ Delete Patient
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ERROR */}
          {error && <div className="dashboard-error">{error}</div>}

          {/* SUCCESS */}
          {success && <div className="dashboard-success">{success}</div>}

          {/* PATIENT VIEW */}
          {patient && !error && !editing && (
            <div className="patient-details-grid">
              {/* PATIENT INFORMATION */}
              <div className="dashboard-card">
                <div className="patient-profile-header">
                  <div className="patient-large-avatar">
                    {patient.name?.charAt(0).toUpperCase() || "P"}
                  </div>

                  <div>
                    <h3>{patient.name || "Unknown Patient"}</h3>

                    <span>Patient ID: #{patient.id}</span>
                  </div>
                </div>

                <div className="details-section">
                  <h4>Personal Information</h4>

                  <div className="details-grid">
                    <div className="detail-item">
                      <span>Patient Number</span>

                      <strong>{patient.patient_number || "—"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Full Name</span>

                      <strong>{patient.name || "—"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Gender</span>

                      <strong>{patient.gender || "—"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Email</span>

                      <strong>{patient.email || "—"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Date of Birth</span>

                      <strong>{patient.date_of_birth || "—"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Phone</span>

                      <strong>{patient.phone || "—"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Blood Group</span>

                      <strong>{patient.blood_group || "—"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Address</span>

                      <strong>{patient.address || "—"}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* MEDICAL INFORMATION */}
              <div className="dashboard-card">
                <div className="card-header">
                  <div>
                    <h3>Medical Information</h3>

                    <span className="notification-summary">
                      {medicalRecords.length} medical record
                      {medicalRecords.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {/* LOADING */}
                {loadingMedicalRecords ? (
                  <div className="empty-state">
                    <div>⏳</div>

                    <p>Loading medical information...</p>
                  </div>
                ) : medicalRecords.length === 0 ? (
                  <div className="empty-state">
                    <div>📋</div>

                    <p>No medical records available for this patient.</p>

                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => navigate("/medical-records/add")}
                    >
                      + Add Medical Record
                    </button>
                  </div>
                ) : (
                  <div className="patient-medical-records">
                    {medicalRecords.map((record) => (
                      <div className="patient-medical-record" key={record.id}>
                        <div className="patient-medical-record-header">
                          <div>
                            <span className="patient-medical-record-type">
                              {record.record_type || "Medical Record"}
                            </span>

                            <h4>Record #{record.id}</h4>
                          </div>

                          <span className="patient-medical-record-date">
                            {formatDate(record.created_at)}
                          </span>
                        </div>

                        <div className="patient-medical-record-content">
                          <div>
                            <span>Diagnosis</span>

                            <p>
                              {record.diagnosis || "No diagnosis recorded."}
                            </p>
                          </div>

                          <div>
                            <span>Treatment</span>

                            <p>
                              {record.treatment || "No treatment recorded."}
                            </p>
                          </div>

                          <div>
                            <span>Prescription</span>

                            <p>
                              {record.prescription ||
                                "No prescription recorded."}
                            </p>
                          </div>
                        </div>

                        <div className="patient-medical-record-footer">
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() =>
                              navigate(`/medical-records/${record.id}`)
                            }
                          >
                            View Full Record
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* EDIT PATIENT */}
          {patient && editing && (
            <div className="dashboard-card">
              <div className="card-header">
                <div>
                  <h3>Edit Patient Information</h3>

                  <span className="notification-summary">
                    Patient ID: #{patient.id}
                  </span>
                </div>
              </div>

              <form className="patient-form" onSubmit={handleUpdate}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Patient Number</label>

                    <input
                      type="text"
                      name="patient_number"
                      value={formData.patient_number}
                      onChange={handleChange}
                      placeholder="Enter patient number"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Full Name</label>

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter patient name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Gender</label>

                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select gender</option>

                      <option value="male">Male</option>

                      <option value="female">Female</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Email</label>

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter patient email"
                    />
                  </div>

                  <div className="form-group">
                    <label>Date of Birth</label>

                    <input
                      type="date"
                      name="date_of_birth"
                      value={formData.date_of_birth}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone</label>

                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div className="form-group">
                    <label>Blood Group</label>

                    <select
                      name="blood_group"
                      value={formData.blood_group}
                      onChange={handleChange}
                    >
                      <option value="">Select blood group</option>

                      <option value="A+">A+</option>

                      <option value="A-">A-</option>

                      <option value="B+">B+</option>

                      <option value="B-">B-</option>

                      <option value="AB+">AB+</option>

                      <option value="AB-">AB-</option>

                      <option value="O+">O+</option>

                      <option value="O-">O-</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Address</label>

                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter patient address"
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default PatientDetails;
