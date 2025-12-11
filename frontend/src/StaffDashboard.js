import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import logo from './apexcare_logo.png';

// Configuration Constant
const MAX_CAPACITY = 50;
const MINIMUM_ROWS = 5;

// Define the structure for an empty/placeholder row
const emptyRowTemplate = { 
    name: '—', 
    surname: '', 
    date: '—', 
    status: 'N/A', 
    appointmentsCount: '—', // Actual booked count
    capacity: '—',          // Total capacity
    remainingCapacity: '—', // Remaining
    placeholder: true 
};

function StaffDashboard() {
    const [staffCapacity, setStaffCapacity] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Function to fetch capacity data and appointment counts
    useEffect(() => {
        const fetchCapacityAndCounts = async () => {
            try {
                // 1. Fetch Staff Capacity Records
                const capacityResponse = await axios.get('http://localhost:5000/api/v1/staff-capacity');
                const capacityData = capacityResponse.data;
                
                // 2. Fetch ALL Appointments
                const appointmentsResponse = await axios.get('http://localhost:5000/api/v1/appointments');
                const allAppointments = appointmentsResponse.data;
                
                // 3. Process the data to calculate counts and remaining capacity
                const processedCapacity = capacityData.map(staff => {
                    
                    const appointmentsCount = allAppointments.filter(appt => {
                        const apptDateStr = appt.dateTime ? appt.dateTime.split('T')[0] : null;
                        const staffFullName = `${staff.name} ${staff.surname}`;
                        
                        return (
                            apptDateStr === staff.date && 
                            (appt.assignedDoctor || '').trim().toLowerCase() === staffFullName.trim().toLowerCase()
                        );
                    }).length;
                    
                    // Determine Capacity based on Status
                    let totalCapacity = 0;
                    if (staff.status === 'In') {
                        totalCapacity = MAX_CAPACITY;
                    } else if (staff.status === 'Half Day') {
                        totalCapacity = Math.floor(MAX_CAPACITY / 2); // Half day gets half capacity
                    } 
                    
                    const remaining = totalCapacity === 0 ? 0 : totalCapacity - appointmentsCount;

                    return {
                        ...staff,
                        appointmentsCount: appointmentsCount,
                        capacity: totalCapacity,
                        remainingCapacity: remaining,
                        placeholder: false
                    };
                });
                
                setStaffCapacity(processedCapacity);
                setLoading(false);

            } catch (err) {
                console.error("Dashboard Data Fetch Error:", err);
                setError("Failed to load staff data or appointment counts. Check Flask console.");
                setLoading(false);
            }
        };

        fetchCapacityAndCounts();
    }, []); 

    // --- Data Preparation for Rendering (Fixed Minimum Rows) ---
    
    let tableData = [];
    
    if (!loading) {
        tableData = [...staffCapacity];
        
        // Calculate the number of placeholder rows needed
        const numRealRows = tableData.length;
        if (numRealRows < MINIMUM_ROWS) {
            const numPlaceholdersNeeded = MINIMUM_ROWS - numRealRows;
            
            // Add placeholder rows
            for (let i = 0; i < numPlaceholdersNeeded; i++) {
                tableData.push({...emptyRowTemplate, id: `placeholder-${i}`});
            }
        }
    }

    // --- RENDER COMPONENT ---
    return (
        <div className="Staff-Dashboard">
            
            {/* === HEADER CONTAINER === */}
            <header className="dashboard-header">
                {/* Logo and Slogan */}
                <div className="logo-slogan-section">
                    <div className="logo-section">
                        <img src={logo} alt="ApexCare Scheduler Logo" className="app-logo" />
                    </div>
                    <p className="slogan">Enabling Seamless Healthcare Delivery.</p>
                </div>
                
                {/* Navigation Tabs/Buttons */}
                <div className="navigation-tabs">
                    <Link to="/register" className="nav-tab primary">
                        Register Patient
                    </Link>
                    <Link to="/find-file" className="nav-tab secondary">
                        Find File
                    </Link>
                    <Link to="/create-appointment" className="nav-tab primary dashboard-action-btn">
                        Create Appointment
                    </Link>
                    <Link to="/view-appointments" className="nav-tab secondary">
                        View Appointments
                    </Link>
                </div>
                
            </header>
            {/* === END HEADER === */}

            {/* === STAFF CONSOLE BUTTON SECTION (Linked) === */}
            <section className="top-body-controls">
                <Link to="/staff-console" className="staff-console-btn primary">
                    Staff Console
                </Link>
            </section>
            {/* === END TOP BODY CONTROLS === */}

            {/* === STAFF CAPACITY INPUT TABLE === */}
            <section className="staff-capacity-table-section">
                <h2>STAFF CAPACITY DISPLAY</h2>
                {error && <div className="status-message error">{error}</div>}
                <div className="capacity-table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Nurse/Doctor</th>
                                <th>Date</th>
                                <th>Status</th>
                                
                                <th>Number of Appointments</th> {/* Column 2: Total Capacity (e.g., 50) */}
                                
                            </tr>
                        </thead>
                        <tbody>
                            {/* Rendering Logic */}
                            {loading ? (
                                <tr><td colSpan="6">Loading Staff Capacity...</td></tr>
                            ) : tableData.length === 0 ? (
                                <tr><td colSpan="6">No staff capacity records found. Use Staff Console to input data.</td></tr>
                            ) : (
                                tableData.map((staff, index) => (
                                    <tr key={staff.id || index} className={staff.placeholder ? 'placeholder-row' : ''}>
                                        <td>{staff.name} {staff.surname}</td>
                                        <td>{staff.date}</td>
                                        <td>
                                            <span className={staff.placeholder ? '' : `status-${staff.status.toLowerCase().replace(/\s/g, '')}`}>
                                                {staff.status}
                                            </span>
                                        </td>
                                        
                                        
                                        
                                        {/* Total Capacity (50 or 25) */}
                                        <td>{staff.capacity}</td>
                                        
                                        
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
            {/* === END STAFF CAPACITY INPUT TABLE === */}
            
            {/* === WALK-IN POLICY (PRESERVED) === */}
            <section className="schedule-detail">
                <p className="walk-in-policy-message">
                    **Walk-in Patient Policy:** If a patient has not pre-booked an appointment, they will be directed to visit the **Emergency Nurse** team, provided there are no concurrent, active emergency situations requiring immediate attention.
                </p>
            </section>

        </div>
    );
}

export default StaffDashboard;