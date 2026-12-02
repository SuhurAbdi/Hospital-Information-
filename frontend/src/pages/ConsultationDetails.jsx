import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function ConsultationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();

  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [message, setMessage] = useState("");

  /*
   * Load consultation
   */
  const loadConsultation = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/consultations/${id}`);

      console.log("Consultation:", response.data);

      const consultationData = response.data.data || response.data;

      setConsultation(consultationData);
    } catch (err) {
      console.error("Consultation details API error:", err);

      if (err.response) {
        setError(err.response.data.message || "Unable to load consultation.");
      } else {
        setError("Cannot connect to the Laravel server.");
      }
    } finally {
      setLoading(false);
    }
  };

  /*
   * Load consultation when page opens
   */
  useEffect(() => {
    loadConsultation();
  }, [id]);

  /*
   * Format date
   */
  const formatDate = (date) => {
    if (!date) {
      return "—";
    }

    return new Date(date).toLocaleString();
  };

  /*
   * Status badge
   */
  const getStatusClass = (status) => {
    if (!status) {
      return "status-badge";
    }

    return `status-badge ${status}`;
  };

  /*
   * Priority badge
   */
  const getPriorityClass = (priority) => {
    if (!priority) {
      return "status-badge";
    }

    return `status-badge ${priority}`;
  };

  /*
   * Determine whether current user is a specialist
   */
  const isSpecialist = user?.role === "specialist";

  /*
   * Determine recipient
   *
   * Doctor -> Specialist
   * Specialist -> Requesting Doctor
   */
  const recipientName = isSpecialist
    ? consultation?.requesting_doctor?.name || "Requesting Doctor"
    : consultation?.specialist?.name || "Specialist";

  /*
   * Message heading
   */
  const messageHeading = isSpecialist
    ? "Reply to Requesting Doctor"
    : "Send Message to Specialist";

  /*
   * Message description
   */
  const messageDescription = isSpecialist
    ? `Send your specialist response to ${recipientName}.`
    : `Send your clinical message to ${recipientName}.`;

  /*
   * Message placeholder
   */
  const messagePlaceholder = isSpecialist
    ? "Write your specialist response to the requesting doctor..."
    : "Write your clinical message or question to the specialist...";

  /*
   * Send consultation message
   */
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim()) {
      setError("Please enter a message before sending.");

      return;
    }

    try {
      setSending(true);

      setError("");
      setSuccess("");

      /*
       * Send message to Laravel
       *
       * Route:
       * POST /api/consultation-messages
       */
      const response = await api.post("/consultation-messages", {
        consultation_id: id,
        message: message.trim(),
      });

      console.log("Message sent:", response.data);

      /*
       * Clear message box
       */
      setMessage("");

      /*
       * Show success message
       */
      setSuccess(
        isSpecialist
          ? "Specialist response sent successfully."
          : "Message sent to specialist successfully.",
      );

      /*
       * Reload consultation
       *
       * This updates:
       * - message history
       * - consultation status
       */
      await loadConsultation();
    } catch (err) {
      console.error("Send message error:", err);

      if (err.response) {
        if (err.response.data.errors) {
          const validationErrors = Object.values(err.response.data.errors)
            .flat()
            .join(" ");

          setError(validationErrors);
        } else {
          setError(err.response.data.message || "Unable to send message.");
        }
      } else {
        setError("Cannot connect to the Laravel server.");
      }
    } finally {
      setSending(false);
    }
  };

  /*
   * Loading screen
   */
  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <section className="dashboard-content">
            <div className="empty-state">
              <div>⏳</div>

              <p>Loading consultation...</p>
            </div>
          </section>
        </main>
      </div>
    );
  }

  /*
   * Main page
   */
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          {/* =====================================================
              PAGE HEADER
          ====================================================== */}

          <div className="welcome-section">
            <button
              className="back-button"
              onClick={() => navigate("/consultations")}
            >
              ← Back to Consultations
            </button>

            <div className="page-title-row">
              <div>
                <h2>Consultation Details</h2>

                <p>View clinical consultation information and communication.</p>
              </div>
            </div>
          </div>

          {/* =====================================================
              ERROR MESSAGE
          ====================================================== */}

          {error && <div className="dashboard-error">{error}</div>}

          {/* =====================================================
              SUCCESS MESSAGE
          ====================================================== */}

          {success && <div className="dashboard-success">{success}</div>}

          {consultation && (
            <div className="consultation-details">
              {/* =====================================================
                  CONSULTATION OVERVIEW
              ====================================================== */}

              <div className="dashboard-card">
                <div className="card-header">
                  <div>
                    <h3>Consultation #{consultation.id}</h3>

                    <span className="notification-summary">
                      Created {formatDate(consultation.created_at)}
                    </span>
                  </div>

                  <div className="consultation-status-group">
                    <span className={getPriorityClass(consultation.priority)}>
                      {consultation.priority || "normal"}
                    </span>

                    <span className={getStatusClass(consultation.status)}>
                      {consultation.status || "pending"}
                    </span>
                  </div>
                </div>

                <div className="details-grid">
                  <div className="detail-item">
                    <span>Patient</span>

                    <strong>{consultation.patient?.name || "—"}</strong>
                  </div>

                  <div className="detail-item">
                    <span>Patient ID</span>

                    <strong>#{consultation.patient?.id || "—"}</strong>
                  </div>

                  <div className="detail-item">
                    <span>Requesting Doctor</span>

                    <strong>
                      {consultation.requesting_doctor?.name || "—"}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>Specialist</span>

                    <strong>{consultation.specialist?.name || "—"}</strong>
                  </div>
                </div>
              </div>

              {/* =====================================================
                  CLINICAL QUESTION
              ====================================================== */}

              <div className="dashboard-card">
                <div className="card-header">
                  <h3>Clinical Question</h3>
                </div>

                <div className="consultation-question">
                  <p>
                    {consultation.question || "No clinical question provided."}
                  </p>
                </div>
              </div>

              {/* =====================================================
                  MESSAGE HISTORY
              ====================================================== */}

              <div className="dashboard-card">
                <div className="card-header">
                  <div>
                    <h3>Consultation Messages</h3>

                    <span className="notification-summary">
                      {consultation.messages?.length || 0} message
                      {consultation.messages?.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {consultation.messages && consultation.messages.length > 0 ? (
                  <div className="messages-container">
                    {consultation.messages.map((item) => (
                      <div className="consultation-message" key={item.id}>
                        <div className="message-header">
                          <div className="message-sender">
                            <div className="message-avatar">
                              {item.sender?.name?.charAt(0).toUpperCase() ||
                                "U"}
                            </div>

                            <div>
                              <strong>
                                {item.sender?.name || "Unknown User"}
                              </strong>

                              <span>{item.sender?.role || "User"}</span>
                            </div>
                          </div>

                          <span className="message-date">
                            {formatDate(item.created_at)}
                          </span>
                        </div>

                        <div className="message-content">
                          <p>
                            {item.message ||
                              item.content ||
                              "No message content."}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div>💬</div>

                    <p>No messages yet.</p>
                  </div>
                )}
              </div>

              {/* =====================================================
                  SEND / REPLY MESSAGE
              ====================================================== */}

              <div className="dashboard-card">
                <div className="card-header">
                  <div>
                    <h3>{messageHeading}</h3>

                    <span className="notification-summary">
                      {messageDescription}
                    </span>
                  </div>
                </div>

                <form className="patient-form" onSubmit={handleSendMessage}>
                  <div className="form-group">
                    <label>Message</label>

                    <textarea
                      name="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={messagePlaceholder}
                      rows="6"
                      disabled={sending}
                      required
                    />
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setMessage("")}
                      disabled={sending}
                    >
                      Clear
                    </button>

                    <button
                      type="submit"
                      className="primary-button"
                      disabled={sending || !message.trim()}
                    >
                      {sending
                        ? "Sending..."
                        : isSpecialist
                          ? "Send Specialist Response"
                          : "Send to Specialist"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ConsultationDetails;
