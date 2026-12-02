import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";

function EditEmergencyCase() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    priority: "emergency",
    status: "active",
    description: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchEmergencyCase = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/emergency-cases/${id}`);

        const emergencyCase = response.data;

        setFormData({
          priority: emergencyCase.priority || "emergency",

          status: emergencyCase.status || "active",

          description: emergencyCase.description || "",
        });
      } catch (err) {
        console.error("Failed to load emergency case:", err);

        setError(
          err.response?.data?.message || "Failed to load emergency case.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEmergencyCase();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.put(`/emergency-cases/${id}`, {
        priority: formData.priority,
        status: formData.status,
        description: formData.description,
      });

      setSuccess(
        response.data.message || "Emergency case updated successfully.",
      );

      setTimeout(() => {
        navigate(`/emergency-cases/${id}`);
      }, 1000);
    } catch (err) {
      console.error("Failed to update emergency case:", err);

      if (err.response?.data?.errors) {
        const validationErrors = Object.values(err.response.data.errors)
          .flat()
          .join(" ");

        setError(validationErrors);
      } else {
        setError(
          err.response?.data?.message || "Failed to update emergency case.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  /*
    |--------------------------------------------------------------------------
    | LOADING
    |--------------------------------------------------------------------------
    */

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <section className="dashboard-content">
            <div className="page-container">
              <div className="empty-state">
                <div>⏳</div>

                <h3>Loading emergency case...</h3>

                <p>Please wait while the case is being loaded.</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  /*
    |--------------------------------------------------------------------------
    | ERROR WHILE LOADING
    |--------------------------------------------------------------------------
    */

  if (error && !formData.description) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <section className="dashboard-content">
            <div className="page-container">
              <div className="error-message">{error}</div>

              <button
                type="button"
                className="secondary-button"
                onClick={() => navigate("/emergency-cases")}
              >
                Back to Emergency Cases
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  /*
    |--------------------------------------------------------------------------
    | MAIN PAGE
    |--------------------------------------------------------------------------
    */

  return (
    <div className="dashboard-layout">
      {/* SIDEBAR */}

      <Sidebar />

      {/* MAIN */}

      <main className="main-content">
        {/* NAVBAR */}

        <Navbar />

        {/* CONTENT */}

        <section className="dashboard-content">
          <div className="page-container">
            {/* PAGE HEADER */}

            <div className="page-header">
              <div>
                <h1>Edit Emergency Case</h1>

                <p>Update emergency case #{id}</p>
              </div>

              <button
                type="button"
                className="secondary-button"
                onClick={() => navigate(`/emergency-cases/${id}`)}
              >
                Back
              </button>
            </div>

            {/* FORM CARD */}

            <div className="emergency-form-card">
              {/* SUCCESS */}

              {success && <div className="success-message">{success}</div>}

              {/* ERROR */}

              {error && <div className="error-message">{error}</div>}

              <form className="emergency-form" onSubmit={handleSubmit}>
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

                {/* STATUS */}

                <div className="form-group">
                  <label htmlFor="status">Status</label>

                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="active">Active</option>

                    <option value="acknowledged">Acknowledged</option>

                    <option value="resolved">Resolved</option>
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
                    required
                    placeholder="Enter emergency case description..."
                  />
                </div>

                {/* ACTIONS */}

                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => navigate(`/emergency-cases/${id}`)}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Update Emergency Case"}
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

export default EditEmergencyCase;
