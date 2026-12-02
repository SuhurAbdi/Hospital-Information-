import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./pages/ProtectedRoute";
import Notifications from "./pages/Notifications";
import Patients from "./pages/Patients";
import PatientDetails from "./pages/PatientDetails";
import AddPatient from "./pages/AddPatient";
import Consultations from "./pages/Consultations";
import ConsultationDetails from "./pages/ConsultationDetails";
import EmergencyCases from "./pages/EmergencyCases";
import AddEmergencyCase from "./pages/AddEmergencyCase";
import EmergencyCaseDetails from "./pages/EmergencyCaseDetails";
import EditEmergencyCase from "./pages/EditEmergencyCase";
import DeletedEmergencyCases from "./pages/DeletedEmergencyCases";
import MedicalRecords from "./pages/MedicalRecords";
import ViewMedicalRecord from "./pages/ViewMedicalRecord";
import AddMedicalRecord from "./pages/AddMedicalRecord";
import EditMedicalRecord from "./pages/EditMedicalRecord";
import DeleteMedicalRecord from "./pages/DeleteMedicalRecord";
import DeletePatient from "./pages/DeletePatient";
import CreateAccount from "./pages/CreateAccount";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login Page */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard Page */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients"
          element={
            <ProtectedRoute>
              <Patients />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/:id"
          element={
            <ProtectedRoute>
              <PatientDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/add"
          element={
            <ProtectedRoute>
              <AddPatient />
            </ProtectedRoute>
          }
        />
        <Route path="/patients/:id/delete" element={<DeletePatient />} />
        <Route
          path="/consultations"
          element={
            <ProtectedRoute>
              <Consultations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/consultations/:id"
          element={
            <ProtectedRoute>
              <ConsultationDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/emergency-cases"
          element={
            <ProtectedRoute>
              <EmergencyCases />
            </ProtectedRoute>
          }
        />
        <Route
          path="/emergency-cases/add"
          element={
            <ProtectedRoute>
              <AddEmergencyCase />
            </ProtectedRoute>
          }
        />
        <Route
          path="/emergency-cases/:id"
          element={
            <ProtectedRoute>
              <EmergencyCaseDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/emergency-cases/:id/edit"
          element={
            <ProtectedRoute>
              <EditEmergencyCase />
            </ProtectedRoute>
          }
        />
        <Route
          path="/emergency-cases/deleted"
          element={<DeletedEmergencyCases />}
        />
        <Route
          path="/medical-records"
          element={
            <ProtectedRoute>
              <MedicalRecords />
            </ProtectedRoute>
          }
        />
        <Route path="/medical-records/:id" element={<ViewMedicalRecord />} />
        <Route path="/medical-records/add" element={<AddMedicalRecord />} />
        <Route
          path="/medical-records/:id/edit"
          element={<EditMedicalRecord />}
        />
        <Route
          path="/medical-records/:id/delete"
          element={<DeleteMedicalRecord />}
        />
        <Route path="/create-account" element={<CreateAccount />} />
        {/* Unknown URLs */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
