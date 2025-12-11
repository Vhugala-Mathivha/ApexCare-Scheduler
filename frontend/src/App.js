import React from 'react';
import './App.css';
import FindFilePage from './FindFilePage';
// Ensure all necessary components are imported for routing
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'; // ADDED: Navigate

import StaffDashboard from './StaffDashboard'; 
import PatientRegistrationPage from './PatientRegistrationPage'; 
import CreateAppointmentPage from './CreateAppointmentPage';
import ViewAppointmentsPage from './ViewAppointmentsPage';
import StaffConsolePage from './StaffConsolePage';

function App() {
  return (
    <div className="App">
      <Router>
        <Routes>
          {/* CRITICAL FIX 1: If a user navigates to the base URL (e.g., localhost:3000), 
              it should redirect them to the actual dashboard path. */}
          <Route path="/" element={<Navigate replace to="/staff-dashboard" />} /> 
          
          {/* CRITICAL FIX 2: Your Dashboard Component Route (Keep existing path) */}
          <Route path="/staff-dashboard" element={<StaffDashboard />} />
          
          {/* Other Routes */}
          <Route path="/register" element={<PatientRegistrationPage />} />
          <Route path="/find-file" element={<FindFilePage />} />
          <Route path="/create-appointment" element={<CreateAppointmentPage />} />
          <Route path="/view-appointments" element={<ViewAppointmentsPage />} />
          <Route path="/staff-console" element={<StaffConsolePage />} />
          
          {/* Optional: Add a catch-all route for any undefined path */}
          <Route path="*" element={<h1>404 - Page Not Found</h1>} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;