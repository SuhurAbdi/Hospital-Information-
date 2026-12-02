import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function CreateAccount() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    role: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setMessageType("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (formData.password !== formData.password_confirmation) {
      setMessage("Passwords do not match. Please try again.");
      setMessageType("error");
      return;
    }

    if (
      !["doctor", "specialist", "nurse", "receptionist"].includes(formData.role)
    ) {
      setMessage("Please select a valid staff role.");
      setMessageType("error");
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      setMessage(
        "Your session is missing or expired. Please log in again as an Administrator.",
      );
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      console.log("Create account authentication check:", {
        tokenExists: Boolean(token),
        tokenLength: token.length,
      });

      const response = await api.post("/register", formData);

      setMessage(
        response.data.message || "Staff account created successfully.",
      );
      setMessageType("success");

      setFormData({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
        role: "",
      });
    } catch (error) {
      if (error.response?.status === 401) {
        setMessage(
          "Authentication failed. Please log in again as an Administrator.",
        );
      } else if (error.response?.status === 403) {
        setMessage(
          "Access denied. Only an Administrator can create staff accounts.",
        );
      } else {
        const errors = error.response?.data?.errors;

        const errorMessage = errors
          ? Object.values(errors).flat().join(" ")
          : error.response?.data?.message ||
            "Unable to create the account. Please try again.";

        setMessage(errorMessage);
      }

      setMessageType("error");
      console.error("Create account request failed:", {
        status: error.response?.status,
        data: error.response?.data,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <Sidebar />

      <div className="main-content">
        <Navbar />

        <div className="page-content">
          <div className="account-page-header">
            <h1>Create Account</h1>
            <p>Create an account for a hospital staff member.</p>
          </div>

          <div className="account-card">
            <div className="account-card-header">
              <div className="account-logo">MC</div>
              <h2>MediConnect</h2>
              <p>Hospital Staff Registration</p>
            </div>

            <form onSubmit={handleSubmit} className="account-form">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter full name"
                autoComplete="name"
                maxLength={255}
                required
              />

              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                autoComplete="email"
                maxLength={255}
                required
              />

              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                autoComplete="new-password"
                minLength={8}
                required
              />

              <label htmlFor="password_confirmation">Confirm Password</label>
              <input
                id="password_confirmation"
                type="password"
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                placeholder="Confirm password"
                autoComplete="new-password"
                minLength={8}
                required
              />

              <label htmlFor="role">Account Role</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="">Choose a role</option>
                <option value="doctor">Doctor</option>
                <option value="specialist">Specialist</option>
                <option value="nurse">Nurse</option>
                <option value="receptionist">Receptionist</option>
              </select>

              <button type="submit" disabled={loading}>
                {loading ? "Creating Account..." : "Create Account"}
              </button>

              {message && (
                <p
                  className={`account-message ${messageType}`}
                  role="status"
                  aria-live="polite"
                >
                  {message}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateAccount;
