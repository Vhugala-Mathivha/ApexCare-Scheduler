import React, { useState } from 'react';
import axios from 'axios';
import './App.css'; 
import logo from './apexcare_logo.png'; 
import { Link } from 'react-router-dom';

function CreateAppointmentPage() {
    
    // 1. STATE TO MANAGE FORM DATA
    const [formData, setFormData] = useState({
        name: '', 
        surname: '',
        patientId: '', 
        
        appointmentDate: '',
        appointmentTime: '',
        reason: '',
        
        phone: '', 
        email: '',
        
        assignedDoctor: 'Dr. Smith', 
        room: 'Room 1'
    });

    // State for status and messages
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);

    // 2. HANDLER TO UPDATE FORM DATA STATE
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };
    
    // 3. HANDLER FOR API SUBMISSION
    const handleAppointmentSubmit = async (event) => {
        event.preventDefault();
        setMessage('');
        setIsError(false);

        const combinedDateTime = `${formData.appointmentDate}T${formData.appointmentTime}:00`;
        
        // Simple client-side validation
        if (!formData.patientId || !formData.appointmentDate || !formData.appointmentTime || !formData.phone) {
            setIsError(true);
            setMessage('Please fill in the Patient ID, Date, Time, and Contact Phone Number.');
            return;
        }

        try {
            const response = await axios.post(
                'http://localhost:5000/api/v1/create-appointment', // Endpoint is correct based on Flask app.py
                {
                    ...formData,
                    dateTime: combinedDateTime // Key matches Flask validation
                }, 
                {
                    headers: { 'Content-Type': 'application/json' }
                }
            );

            // Success handling
            setMessage(response.data.message || 'Appointment created successfully!');
            setIsError(false);
            
            // Clear the form by resetting the state
            setFormData({
                name: '', surname: '', patientId: '', appointmentDate: '', appointmentTime: '', 
                reason: '', phone: '', email: '', assignedDoctor: 'Dr. Smith', room: 'Room 1'
            });

        } catch (error) {
            // Error handling
            console.error('Appointment creation failed:', error.response ? error.response.data : error.message);
            setIsError(true);
            
            let errorMessage = 'Failed to connect to the server. Check if Flask is running.'; // Default Network Error
            
            if (error.response) {
                // Flask returned an error (400 or 500)
                errorMessage = error.response.data.error || 'Server error during appointment creation.';
            }
                
            setMessage(errorMessage);
        }
    };

    return (
        <div className="appointment-page-container">
            <header className="page-header">
                {/* Ensure your logo path is correct. If it causes issues, comment this line out temporarily */}
                <img src={logo} alt="ApexCare Scheduler Logo" className="app-logo-small" />
                <h1>Create Appointment</h1>
            </header>
            
            <form className="appointment-form" onSubmit={handleAppointmentSubmit}>
                
                {/* Status Message */}
                {message && (
                    <div className={`status-message ${isError ? 'error' : 'success'}`}>
                        {message}
                    </div>
                )}
                
                {/* === PATIENT IDENTIFICATION DETAILS === */}
                <fieldset>
                    <legend>Patient Identification</legend>
                    <p className="note">Note: Patient must be registered before booking an appointment.</p>
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label htmlFor="patientId">ID Number (SA ID/Passport):</label>
                            <input 
                                type="text" id="patientId" name="patientId" required 
                                placeholder="Enter registered ID"
                                value={formData.patientId} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="name">Name(s):</label>
                            <input 
                                type="text" id="name" name="name" required 
                                placeholder="Auto-fills after ID check (Optional for now)"
                                value={formData.name} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="surname">Surname:</label>
                            <input 
                                type="text" id="surname" name="surname" required 
                                placeholder="Auto-fills after ID check (Optional for now)"
                                value={formData.surname} 
                                onChange={handleChange} 
                            />
                        </div>
                    </div>
                </fieldset>

                {/* === APPOINTMENT DETAILS (Date, Time, Reason) === */}
                <fieldset>
                    <legend>Appointment Details</legend>
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label htmlFor="appointmentDate">Available Date (Calendar):</label>
                            <input 
                                type="date" id="appointmentDate" name="appointmentDate" required 
                                value={formData.appointmentDate} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="appointmentTime">Available Time:</label>
                            <input 
                                type="time" id="appointmentTime" name="appointmentTime" required 
                                value={formData.appointmentTime} 
                                onChange={handleChange} 
                            />
                        </div>
                        
                        <div className="form-group full-width">
                            <label htmlFor="reason">Purpose for Visit:</label>
                            <textarea 
                                id="reason" name="reason" required 
                                value={formData.reason} 
                                onChange={handleChange} 
                            />
                        </div>
                    </div>
                </fieldset>

                {/* === CONTACT & STAFF DETAILS === */}
                <fieldset>
                    <legend>Contact & Internal Details</legend>
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label htmlFor="phone">Contact Phone Number:</label>
                            <input 
                                type="tel" id="phone" name="phone" required 
                                value={formData.phone} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="email">Email Address (Optional):</label>
                            <input 
                                type="email" id="email" name="email" 
                                value={formData.email} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="assignedDoctor">Assigned Staff:</label>
                            <select 
                                id="assignedDoctor" name="assignedDoctor" required 
                                value={formData.assignedDoctor} 
                                onChange={handleChange}
                            >
                                <option value="Dr. Smith">Dr. Smith</option>
                                <option value="Dr. Jones">Dr. Jones</option>
                                <option value="Nurse Khumalo">Nurse Khumalo</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="room">Room:</label>
                            <select 
                                id="room" name="room" required 
                                value={formData.room} 
                                onChange={handleChange}
                            >
                                <option value="Room 1">Room 1</option>
                                <option value="Room 2">Room 2</option>
                                <option value="Procedure Room A">Procedure Room A</option>
                            </select>
                        </div>

                    </div>
                </fieldset>

                {/* === SUBMIT BUTTONS & ACTIONS === */}
                <div className="form-submit-actions">
                    <Link to="/" className="secondary form-action-btn">
                        Back to Dashboard
                    </Link>
                    {/* The form submit button must remain a <button> with type="submit" inside the <form> */}
                    <button type="submit" className="primary form-action-btn">
                        Schedule Appointment
                    </button>
                </div>
            </form>
        </div>
    );
}

export default CreateAppointmentPage;

