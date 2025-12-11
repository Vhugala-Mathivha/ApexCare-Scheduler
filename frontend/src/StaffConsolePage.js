import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import logo from './apexcare_logo.png'; 
import './App.css'; 

function StaffConsolePage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '', 
        surname: '',
        date: new Date().toISOString().substring(0, 10), // Default to today's date
        status: 'In', // Default status
    });
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };
    
    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');
        setIsError(false);

        if (!formData.name || !formData.surname || !formData.date) {
            setIsError(true);
            setMessage('Please enter Staff Name, Surname, and Date.');
            return;
        }

        try {
            const response = await axios.post(
                'http://localhost:5000/api/v1/staff-capacity',
                formData,
                { headers: { 'Content-Type': 'application/json' } }
            );

            setMessage(response.data.message || 'Staff status updated successfully!');
            setIsError(false);
            
            // Navigate back to the dashboard after a short delay
            setTimeout(() => {
                navigate('/'); 
            }, 1500);

        } catch (error) {
            console.error('Staff Capacity submission failed:', error.response ? error.response.data : error.message);
            setIsError(true);
            const errorMessage = (error.response && error.response.data && error.response.data.error)
                ? error.response.data.error 
                : 'Failed to connect to the server or a validation error occurred.';
            setMessage(errorMessage);
        }
    };

    return (
        <div className="staff-console-page-container appointment-page-container">
            <header className="page-header">
                <img src={logo} alt="ApexCare Scheduler Logo" className="app-logo-small" />
                <h1>Staff Console & Capacity Input</h1>
            </header>
            
            <form className="appointment-form" onSubmit={handleSubmit}>
                
                {message && (
                    <div className={`status-message ${isError ? 'error' : 'success'}`}>
                        {message}
                    </div>
                )}
                
                <fieldset>
                    <legend>Staff Daily Status</legend>
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label htmlFor="name">First Name:</label>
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
                            <label htmlFor="date">Current Date:</label>
                            <input 
                                type="date" id="date" name="date" required 
                                value={formData.date} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="status">In/Out Status:</label>
                            <select 
                                id="status" name="status" required 
                                value={formData.status} 
                                onChange={handleChange}
                            >
                                <option value="In">In (Available)</option>
                                <option value="Out">Out (Unavailable)</option>
                                <option value="Half Day">Half Day</option>
                            </select>
                        </div>
                    </div>
                </fieldset>

                <div className="form-submit-actions">
                    <Link to="/" className="secondary form-action-btn">
                        Cancel / Back
                    </Link>
                    <button type="submit" className="primary form-action-btn staff-console-submit-btn">
                        Submit Daily Status
                    </button>
                </div>
            </form>
        </div>
    );
}

export default StaffConsolePage;