import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import logo from './apexcare_logo.png'; // Assuming your logo path is correct

function ViewAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Function to fetch ALL appointments from the backend
    const fetchAppointments = async () => {
        setLoading(true);
        setError(null);
        try {
            // NOTE: This URL must match the Flask endpoint that returns ALL appointments
            const response = await axios.get('http://localhost:5000/api/v1/appointments');
            setAppointments(response.data);
        } catch (err) {
            console.error("Error fetching appointments:", err);
            setError("Failed to retrieve the appointment list from the server. Check your backend connection.");
        } finally {
            setLoading(false);
        }
    };

    // Run the fetch function only once on component mount
    useEffect(() => {
        fetchAppointments();
    }, []);

    // Helper to format date/time consistently
    const formatDateTime = (dateTimeString) => {
        if (!dateTimeString) return 'N/A';
        try {
            return new Date(dateTimeString).toLocaleString();
        } catch {
            return dateTimeString; // Return raw string if formatting fails
        }
    };

    return (
        <div className="view-appointments-page app-container">
            <header className="page-header appointment-header">
                <div className="logo-title-section">
                    <img src={logo} alt="ApexCare Scheduler Logo" className="app-logo-small" />
                    <h2>View All Scheduled Appointments</h2>
                </div>
            </header>
            
            {/* The navigation-links block has been removed from here */}
            
            {/* Status Display: Loading, Error, or No Appointments */}
            {loading ? (
                <p className="status-message">Loading appointments...</p>
            ) : error ? (
                <p className="status-message error">{error}</p>
            ) : appointments.length === 0 ? (
                <p className="status-message">No appointments currently scheduled in the system.</p>
            ) : (
                // This block contains the table
                <div className="appointment-list-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Appointment ID</th>
                                <th>Patient ID</th>
                                <th>Patient Name</th>
                                <th>Date & Time</th>
                                <th>Assigned Staff</th>
                                <th>Reason</th>
                            </tr>
                        </thead>
                        <tbody>
                            {appointments.map((appt, index) => (
                                <tr key={appt.appointment_id || index}>
                                    <td>{appt.appointment_id ? appt.appointment_id.substring(0, 8) + '...' : 'N/A'}</td>
                                    <td>{appt.patientId}</td>
                                    <td>{appt.patientName || `${appt.name} ${appt.surname}`}</td> 
                                    <td>{formatDateTime(appt.dateTime)}</td>
                                    <td>{appt.assignedDoctor}</td>
                                    <td>{appt.reason}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            
            {/* ⬅️ CRITICAL CHANGE: The navigation-links block is now positioned here, 
            directly after the main content conditional block. */}
            <div className="navigation-links" style={{ marginTop: '20px', textAlign: 'right' }}>
                <Link to="/" className="nav-tab secondary">
                    Back to Dashboard
                </Link>
            </div>

        </div>
    );
}

export default ViewAppointments;