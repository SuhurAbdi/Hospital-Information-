import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";

function AddPatient() {
  const navigate = useNavigate();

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

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((currentData) => ({
      ...currentData,

      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    setError("");

    setSuccess("");

    try {
      const response = await api.post("/patients", formData);

      console.log("Patient created:", response.data);

      setSuccess("Patient registered successfully.");

      setTimeout(() => {
        navigate("/patients");
      }, 1000);
    } catch (err) {
      console.error("Create patient error:", err);

      if (err.response) {
        if (err.response.data.errors) {
          const validationErrors = Object.values(err.response.data.errors)
            .flat()
            .join(" ");

          setError(validationErrors);
        } else {
          setError(err.response.data.message || "Unable to register patient.");
        }
      } else {
        setError("Cannot connect to the Laravel server.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          <div className="welcome-section">
            <button
              className="back-button"
              onClick={() => navigate("/patients")}
            >
              ← Back to Patients
            </button>

            <h2>Add New Patient</h2>

            <p>Register a new patient in the hospital system.</p>
          </div>

          {error && <div className="dashboard-error">{error}</div>}

          {success && <div className="dashboard-success">{success}</div>}

          <div className="dashboard-card">
            <div className="card-header">
              <h3>Patient Information</h3>
            </div>

            <form className="patient-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                {/* Row 1 */}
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

                {/* Row 2 */}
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

                {/* Row 3 */}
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

                {/* Row 4 */}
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
                    placeholder="Enter address"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => navigate("/patients")}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Register Patient"}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AddPatient;
