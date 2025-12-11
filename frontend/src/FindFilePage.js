import React, { useState } from 'react';
import './App.css'; 
import logo from './apexcare_logo.png'; 
import { Link } from 'react-router-dom';
import axios from 'axios';

function FindFilePage() {
    
    // State to hold the ID entered by the user
    const [searchId, setSearchId] = useState('');
    // State to hold the search result (patient object or null)
    const [patientResult, setPatientResult] = useState(null);
    // State for error messages
    const [error, setError] = useState('');

    const handleSearch = async (event) => {
        event.preventDefault();
        
        setError('');
        setPatientResult(null);

        if (!searchId) {
            setError("Please enter a Patient ID number.");
            return;
        }

        try {
            // Call the new Flask endpoint to search by ID
            const response = await axios.get(`http://127.0.0.1:5000/api/v1/patient/${searchId}`);
            
            // If patient is found, set the result
            setPatientResult(response.data);
            
        } catch (err) {
            // Handle errors (e.g., 404 Not Found from backend)
            console.error("Search error:", err);
            if (err.response && err.response.status === 404) {
                setError(`Patient with ID "${searchId}" not found.`);
            } else {
                setError("An error occurred while connecting to the server.");
            }
        }
    };

    return (
        <div className="registration-page-container">
            <header className="page-header">
                <img src={logo} alt="ApexCare Scheduler Logo" className="app-logo-small" />
                <h1>Find Patient File</h1>
            </header>
            
            <form onSubmit={handleSearch} className="patient-search-form">
                <div className="form-group-inline">
                    <label htmlFor="searchId">Enter Patient ID Number:</label>
                    <input 
                        type="text" 
                        id="searchId" 
                        value={searchId} 
                        onChange={(e) => setSearchId(e.target.value)} 
                        placeholder="e.g., 60c2b291-a6b3..." 
                        required 
                    />
                    <button type="submit" className="primary form-action-btn">
                        Search File
                    </button>
                </div>
            </form>

            {/* Display Error Message */}
            {error && <p className="error-message">{error}</p>}

            {/* Display Search Results */}
            {patientResult && (
                <div className="patient-result-card">
                    <h3>✅ Patient Found</h3>
                    <div className="result-details">
                        <p><strong>ID Number:</strong> {patientResult.idNumber}</p>
                        <p><strong>Name:</strong> {patientResult.name} {patientResult.surname}</p>
                        <p><strong>Date of Birth:</strong> {patientResult.dob}</p>
                        <p><strong>Phone:</strong> {patientResult.phone}</p>
                        <p><strong>Purpose of Visit:</strong> {patientResult.purpose}</p>
                        <p className="reg-date">Registered on: {new Date(patientResult.registration_date).toLocaleDateString()}</p>
                    </div>
                </div>
            )}
            
            {/* Back to Dashboard Link */}
            <div className="form-submit-actions">
                <Link to="/" className="secondary form-action-btn">
                    Back to Dashboard
                </Link>
            </div>
        </div>
    );
}

export default FindFilePage;