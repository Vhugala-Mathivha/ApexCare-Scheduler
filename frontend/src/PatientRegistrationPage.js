import React, { useState } from 'react';
import axios from 'axios'; // ⬅️ MUST import axios to make API calls
import './App.css'; 
import logo from './apexcare_logo.png'; 
import { Link } from 'react-router-dom';

function PatientRegistrationPage() {
    
    // 1. STATE TO MANAGE FORM DATA (Matches keys expected by Flask)
    const [formData, setFormData] = useState({
        name: '',
        surname: '',
        idNumber: '', // CRITICAL: This key MUST match the search key in Flask
        dob: '',
        age: '',
        gender: '',
        address: '',
        phone: '',
        email: '',
        language: '',
        emergencyName: '',
        emergencyNumber: '',
        purpose: '',
    });

    // State for the status popup
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);
    const [patientName, setPatientName] = useState('');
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
    
    // 3. HANDLER FOR REAL API SUBMISSION
    const handleRegistration = async (event) => {
        event.preventDefault();
        setShowSuccessPopup(false);
        setMessage('');
        setIsError(false);
        
        try {
            const response = await axios.post(
                'http://localhost:5000/api/v1/register-patient',
                formData, // Send the state object to Flask
                {
                    headers: { 'Content-Type': 'application/json' }
                }
            );

            // Success handling
            setPatientName(formData.name);
            setMessage(response.data.message || 'Registration successful!');
            setIsError(false);
            setShowSuccessPopup(true);
            
            // Clear the form by resetting the state
            setFormData({
                name: '', surname: '', idNumber: '', dob: '', age: '', gender: '',
                address: '', phone: '', email: '', language: '', emergencyName: '',
                emergencyNumber: '', purpose: '',
            });

        } catch (error) {
            // Error handling
            console.error('Registration failed:', error.response ? error.response.data : error.message);
            setIsError(true);
            
            // Display error from Flask (e.g., "Missing required patient details.")
            const errorMessage = (error.response && error.response.data && error.response.data.error)
                ? error.response.data.error 
                : 'Failed to connect to the server or process registration.';
                
            setMessage(errorMessage);
            setShowSuccessPopup(true);
        }

        // Clear popup after 4 seconds
        setTimeout(() => {
            setShowSuccessPopup(false);
            setMessage('');
        }, 4000); 
    };

    return (
        <div className="registration-page-container">
            <header className="page-header">
                <img src={logo} alt="ApexCare Scheduler Logo" className="app-logo-small" />
                <h1>Register Patient</h1>
            </header>
            
            {/* Form is connected to the submission handler */}
            <form className="patient-registration-form" onSubmit={handleRegistration}>
                
                {/* === PATIENT IDENTIFICATION === */}
                <fieldset>
                    <legend>Identification Details</legend>
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label htmlFor="name">Name(s):</label>
                            <input 
                                type="text" id="name" name="name" required 
                                value={formData.name} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="surname">Surname:</label>
                            <input 
                                type="text" id="surname" name="surname" required 
                                value={formData.surname} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="idNumber">ID Number:</label>
                            <input 
                                type="text" id="idNumber" name="idNumber" placeholder="SA ID or Passport No." required 
                                value={formData.idNumber} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="dob">Date of Birth:</label>
                            <input 
                                type="date" id="dob" name="dob" required 
                                value={formData.dob} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="age">Age:</label>
                            <input 
                                type="number" id="age" name="age" min="0" max="150" required 
                                value={formData.age} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="gender">Gender:</label>
                            <select 
                                id="gender" name="gender" required 
                                value={formData.gender} 
                                onChange={handleChange}
                            >
                                <option value="">Select Gender</option>
                                <option value="F">Female</option>
                                <option value="M">Male</option>
                                <option value="O">Other</option>
                            </select>
                        </div>
                    </div>
                </fieldset>

                {/* === CONTACT AND ADDRESS === */}
                <fieldset>
                    <legend>Contact Information</legend>
                    <div className="form-grid-2">
                        <div className="form-group full-width">
                            <label htmlFor="address">Address:</label>
                            <input 
                                type="text" id="address" name="address" required 
                                value={formData.address} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="phone">Contact Phone Number (Primary):</label>
                            <input 
                                type="tel" id="phone" name="phone" required 
                                value={formData.phone} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="email">Email Address:</label>
                            <input 
                                type="email" id="email" name="email" 
                                value={formData.email} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="language">Preferred Language / Communication Method:</label>
                            <input 
                                type="text" id="language" name="language" placeholder="e.g., Zulu, Sign Language" 
                                value={formData.language} 
                                onChange={handleChange} 
                            />
                        </div>
                    </div>
                </fieldset>

                {/* === EMERGENCY & VISIT DETAILS === */}
                <fieldset>
                    <legend>Emergency & Visit Details</legend>
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label htmlFor="emergencyName">Emergency Contact Name:</label>
                            <input 
                                type="text" id="emergencyName" name="emergencyName" required 
                                value={formData.emergencyName} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="emergencyNumber">Emergency Contact Number:</label>
                            <input 
                                type="tel" id="emergencyNumber" name="emergencyNumber" required 
                                value={formData.emergencyNumber} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group full-width">
                            <label htmlFor="purpose">Purpose of Visit:</label>
                            <select 
                                id="purpose" name="purpose" required 
                                value={formData.purpose} 
                                onChange={handleChange}
                            >
                                <option value="">Select Purpose</option>
                                <option value="New Patient">New Patient Registration</option>
                                <option value="Follow-up">Follow-up Appointment</option>
                                <option value="Consultation">General Consultation</option>
                                <option value="Procedure">Specific Procedure</option>
                            </select>
                        </div>
                    </div>
                </fieldset>

                {/* === SUBMIT BUTTONS & ACTIONS === */}
                <div className="form-submit-actions">
                    
                    {/* 1. BACK TO DASHBOARD BUTTON */}
                    <Link to="/" className="secondary form-action-btn">
                        Back to Dashboard
                    </Link>

                    {/* 2. REGISTER PATIENT BUTTON */}
                    <button type="submit" className="primary form-action-btn">
                        Register Patient
                    </button>
                </div>
            </form>

            {/* === SUCCESS/ERROR POPUP JSX === */}
            {showSuccessPopup && (
                <div className={`popup-notification ${isError ? 'error' : 'success'}`}>
                    {isError 
                        ? message 
                        : `Patient ${patientName} successfully registered! ${message}`
                    }
                </div>
            )}
            {/* === END POPUP === */}

        </div>
    );
}

export default PatientRegistrationPage;