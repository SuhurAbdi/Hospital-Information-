import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function EditMedicalRecord() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);

  const [formData, setFormData] = useState({
    patient_id: "",
    record_type: "",
    clinical_notes: "",
    diagnosis: "",
    treatment: "",
    prescription: "",
    allergies: "",
    additional_notes: "",
  });

  const [loading, setLoading] = useState(true);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* =========================================================
     LOAD MEDICAL RECORD
  ========================================================= */

  const fetchMedicalRecord = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/medical-records/${id}`);

      const record = response.data;

      setFormData({
        patient_id: record.patient_id || "",
        record_type: record.record_type || "",
        clinical_notes: record.clinical_notes || "",
        diagnosis: record.diagnosis || "",
        treatment: record.treatment || "",
        prescription: record.prescription || "",
        allergies: record.allergies || "",
        additional_notes: record.additional_notes || "",
      });
    } catch (err) {
      console.error("Failed to load medical record:", err);

      setError(err.response?.data?.message || "Failed to load medical record.");
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     LOAD PATIENTS
  ========================================================= */

  const fetchPatients = async () => {
    try {
      setLoadingPatients(true);

      const response = await api.get("/patients");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setPatients(data);
    } catch (err) {
      console.error("Failed to load patients:", err);

      setError(err.response?.data?.message || "Failed to load patients.");
    } finally {
      setLoadingPatients(false);
    }
  };

  useEffect(() => {
    fetchMedicalRecord();
    fetchPatients();
  }, [id]);

  /* =========================================================
     HANDLE INPUT
  ========================================================= */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =========================================================
     UPDATE MEDICAL RECORD
  ========================================================= */

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.patient_id) {
      setError("Please select a patient.");
      return;
    }

    if (!formData.record_type.trim()) {
      setError("Please enter the record type.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(`/medical-records/${id}`, formData);

      setSuccess(
        response.data?.message || "Medical record updated successfully.",
      );

      setTimeout(() => {
        navigate(`/medical-records/${id}`);
      }, 1000);
    } catch (err) {
      console.error("Failed to update medical record:", err);

      if (err.response?.data?.errors) {
        const validationErrors = err.response.data.errors;

        const firstError = Object.values(validationErrors)[0]?.[0];

        setError(firstError || "Please check the form and try again.");
      } else {
        setError(
          err.response?.data?.message || "Failed to update medical record.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     LOADING
  ========================================================= */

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

        <div className="page-container medical-record-form-page">
          {/* PAGE HEADER */}

          <div className="page-header">
            <div>
              <h1>Edit Medical Record</h1>

              <p>Update medical record #{id}.</p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={() => navigate(`/medical-records/${id}`)}
            >
              ← Back to Medical Record
            </button>
          </div>

          {/* ERROR */}

          {error && <div className="error-message">{error}</div>}

          {/* SUCCESS */}

          {success && <div className="success-message">{success}</div>}

          {/* FORM */}

          <div className="medical-record-form-card">
            <form onSubmit={handleSubmit}>
              {/* BASIC INFORMATION */}

              <div className="medical-record-form-section">
                <h3>Basic Information</h3>

                <div className="medical-record-form-grid">
                  {/* PATIENT */}

                  <div className="form-group">
                    <label htmlFor="patient_id">
                      Patient <span>*</span>
                    </label>

                    <select
                      id="patient_id"
                      name="patient_id"
                      value={formData.patient_id}
                      onChange={handleChange}
                      disabled={loadingPatients || saving}
                    >
                      <option value="">
                        {loadingPatients
                          ? "Loading patients..."
                          : "Select a patient"}
                      </option>

                      {patients.map((patient) => (
                        <option key={patient.id} value={patient.id}>
                          {patient.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* RECORD TYPE */}

                  <div className="form-group">
                    <label htmlFor="record_type">
                      Record Type <span>*</span>
                    </label>

                    <input
                      id="record_type"
                      name="record_type"
                      type="text"
                      value={formData.record_type}
                      onChange={handleChange}
                      placeholder="e.g. Follow-up Consultation"
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              {/* CLINICAL INFORMATION */}

              <div className="medical-record-form-section">
                <h3>Clinical Information</h3>

                <div className="medical-record-form-grid">
                  {/* CLINICAL NOTES */}

                  <div className="form-group full-width">
                    <label htmlFor="clinical_notes">Clinical Notes</label>

                    <textarea
                      id="clinical_notes"
                      name="clinical_notes"
                      value={formData.clinical_notes}
                      onChange={handleChange}
                      placeholder="Enter clinical notes..."
                      rows="4"
                      disabled={saving}
                    />
                  </div>

                  {/* DIAGNOSIS */}

                  <div className="form-group full-width">
                    <label htmlFor="diagnosis">Diagnosis</label>

                    <textarea
                      id="diagnosis"
                      name="diagnosis"
                      value={formData.diagnosis}
                      onChange={handleChange}
                      placeholder="Enter diagnosis..."
                      rows="4"
                      disabled={saving}
                    />
                  </div>

                  {/* TREATMENT */}

                  <div className="form-group">
                    <label htmlFor="treatment">Treatment</label>

                    <textarea
                      id="treatment"
                      name="treatment"
                      value={formData.treatment}
                      onChange={handleChange}
                      placeholder="Enter treatment..."
                      rows="4"
                      disabled={saving}
                    />
                  </div>

                  {/* PRESCRIPTION */}

                  <div className="form-group">
                    <label htmlFor="prescription">Prescription</label>

                    <textarea
                      id="prescription"
                      name="prescription"
                      value={formData.prescription}
                      onChange={handleChange}
                      placeholder="Enter prescription..."
                      rows="4"
                      disabled={saving}
                    />
                  </div>

                  {/* ALLERGIES */}

                  <div className="form-group">
                    <label htmlFor="allergies">Allergies</label>

                    <textarea
                      id="allergies"
                      name="allergies"
                      value={formData.allergies}
                      onChange={handleChange}
                      placeholder="Enter known allergies..."
                      rows="4"
                      disabled={saving}
                    />
                  </div>

                  {/* ADDITIONAL NOTES */}

                  <div className="form-group">
                    <label htmlFor="additional_notes">Additional Notes</label>

                    <textarea
                      id="additional_notes"
                      name="additional_notes"
                      value={formData.additional_notes}
                      onChange={handleChange}
                      placeholder="Enter additional notes..."
                      rows="4"
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              {/* ACTIONS */}

              <div className="medical-record-form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => navigate(`/medical-records/${id}`)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving || loadingPatients}
                >
                  {saving ? "Saving Changes..." : "Update Medical Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default EditMedicalRecord;
