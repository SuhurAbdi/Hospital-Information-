import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";

function AddEmergencyCase() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    patient_id: "",
    priority: "emergency",
    description: "",
  });

  const [attachment, setAttachment] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(true);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        setPatientsLoading(true);
        setError("");

        const response = await api.get("/patients");

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        setPatients(data);
      } catch (err) {
        console.error("Failed to load patients:", err);

        setError(err.response?.data?.message || "Failed to load patients.");
      } finally {
        setPatientsLoading(false);
      }
    };

    fetchPatients();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    setError("");

    if (!file) {
      setAttachment(null);
      return;
    }

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];

    const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];

    const fileName = file.name.toLowerCase();
    const hasValidExtension = allowedExtensions.some((extension) =>
      fileName.endsWith(extension),
    );

    if (!allowedTypes.includes(file.type) || !hasValidExtension) {
      setAttachment(null);
      e.target.value = "";

      setError(
        "Invalid file type. Please upload only PDF, JPG, JPEG, or PNG files.",
      );

      return;
    }

    setAttachment(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const data = new FormData();

      data.append("patient_id", formData.patient_id);
      data.append("priority", formData.priority);
      data.append("description", formData.description);

      if (attachment) {
        data.append("attachment", attachment);
      }

      const response = await api.post("/emergency-cases", data);

      setSuccess(
        response.data.message || "Emergency case created successfully.",
      );

      setTimeout(() => {
        navigate("/emergency-cases");
      }, 1000);
    } catch (err) {
      console.error("Failed to create emergency case:", err);

      if (err.response?.data?.errors) {
        const validationErrors = Object.values(err.response.data.errors)
          .flat()
          .join(" ");

        setError(validationErrors);
      } else {
        setError(
          err.response?.data?.message || "Failed to create emergency case.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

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
                <h1>Add Emergency Case</h1>

                <p>Create a new emergency case for a patient.</p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/emergency-cases")}
                className="secondary-button"
              >
                Back
              </button>
            </div>

            {/* FORM CARD */}

            <div className="emergency-form-card">
              {/* ERROR */}

              {error && <div className="error-message">{error}</div>}

              {/* SUCCESS */}

              {success && <div className="success-message">{success}</div>}

              <form className="emergency-form" onSubmit={handleSubmit}>
                {/* PATIENT */}

                <div className="form-group">
                  <label htmlFor="patient_id">Patient</label>

                  <select
                    id="patient_id"
                    name="patient_id"
                    value={formData.patient_id}
                    onChange={handleChange}
                    required
                    disabled={patientsLoading}
                  >
                    <option value="">
                      {patientsLoading
                        ? "Loading patients..."
                        : "Select Patient"}
                    </option>

                    {!patientsLoading && patients.length === 0 && (
                      <option value="">No patients found</option>
                    )}

                    {!patientsLoading &&
                      patients.map((patient) => (
                        <option key={patient.id} value={patient.id}>
                          {patient.name}
                        </option>
                      ))}
                  </select>
                </div>

                {/* PRIORITY */}

                <div className="form-group">
                  <label htmlFor="priority">Priority</label>

                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    required
                  >
                    <option value="emergency">Emergency</option>

                    <option value="critical">Critical</option>

                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                {/* DESCRIPTION */}

                <div className="form-group">
                  <label htmlFor="description">Description</label>

                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="6"
                    placeholder="Describe the emergency case..."
                    required
                  />
                </div>

                {/* FILE UPLOAD */}

                <div className="form-group">
                  <label htmlFor="attachment">Medical Attachment</label>

                  <input
                    id="attachment"
                    name="attachment"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    onChange={handleFileChange}
                    className="file-upload"
                  />

                  <small>Allowed file types: PDF, JPG, JPEG, PNG.</small>

                  {attachment && (
                    <small>
                      Selected file: <strong>{attachment.name}</strong>
                    </small>
                  )}
                </div>

                {/* ACTIONS */}

                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => navigate("/emergency-cases")}
                    disabled={loading}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={loading || patientsLoading}
                  >
                    {loading ? "Creating..." : "Create Emergency Case"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AddEmergencyCase;
