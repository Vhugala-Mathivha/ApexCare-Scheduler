from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import json
import os
from datetime import datetime
import uuid

# OR-Tools imports
from ortools.sat.python import cp_model as cp 
from datetime import timedelta
import random 

# Load environment variables
load_dotenv() 

app = Flask(__name__)
CORS(app) 

# --- DATA FILE DEFINITIONS ---
DATA_FILE = 'patient_data.json'
APPOINTMENT_DATA_FILE = 'appointment_data.json'
STAFF_CAPACITY_DATA_FILE = 'staff_capacity_data.json' # <-- NEW FILE FOR STAFF CAPACITY

# --- DATA HANDLING HELPER FUNCTIONS (Generalized) ---

def load_data(file_path):
    """Loads data from the specified JSON file."""
    if not os.path.exists(file_path) or os.stat(file_path).st_size == 0:
        return []
    try:
        with open(file_path, 'r') as f:
            return json.load(f)
    except json.JSONDecodeError:
        print(f"Error: JSONDecodeError reading {file_path}. Returning empty list.")
        return []
    except Exception as e:
        print(f"Error loading data from {file_path}: {e}")
        return []

def save_data(file_path, data):
    """Saves data to the specified JSON file."""
    try:
        with open(file_path, 'w') as f:
            json.dump(data, f, indent=4)
    except Exception as e:
        print(f"Error saving data to {file_path}: {e}")

# Re-map functions to use the general helper
load_patient_data = lambda: load_data(DATA_FILE)
save_patient_data = lambda data: save_data(DATA_FILE, data)
load_appointment_data = lambda: load_data(APPOINTMENT_DATA_FILE)
save_appointment_data = lambda data: save_data(APPOINTMENT_DATA_FILE, data)
load_capacity_data = lambda: load_data(STAFF_CAPACITY_DATA_FILE)
save_capacity_data = lambda data: save_data(STAFF_CAPACITY_DATA_FILE, data)


# --- FLASK API ENDPOINTS ---

@app.route('/api/v1/register-patient', methods=['POST'])
def register_patient():
    """Receives patient data from the frontend and saves it."""
    try:
        new_patient = request.get_json()
        
        if not new_patient or not new_patient.get('name') or not new_patient.get('surname'):
            return jsonify({"error": "Missing required patient details."}), 400

        new_patient['patient_id'] = str(uuid.uuid4())
        new_patient['registration_date'] = datetime.now().isoformat()
        
        patients = load_patient_data()
        patients.append(new_patient)
        save_patient_data(patients)
        
        return jsonify({
            "message": f"Patient {new_patient['name']} {new_patient['surname']} registered successfully.",
            "patient_id": new_patient['patient_id'],
            "name": new_patient['name']
        }), 201

    except Exception as e:
        print(f"Registration Error: {e}")
        return jsonify({"error": "An internal server error occurred during registration."}), 500

@app.route('/api/v1/patient/<id>', methods=['GET'])
def get_patient_by_id(id):
    """Searches for a patient by their unique patient_id (Deprecated, use lookup by ID number)."""
    patients = load_patient_data()
    
    for patient in patients:
        # NOTE: This endpoint assumes the 'id' passed is the patient's official idNumber.
        if patient.get('idNumber') == id: 
            return jsonify(patient), 200
            
    return jsonify({"error": f"Patient ID {id} not found."}), 404


# --- APPOINTMENT API ENDPOINTS ---

@app.route('/api/v1/create-appointment', methods=['POST'])
def create_appointment():
    """Receives appointment data from the frontend and saves it."""
    try:
        new_appointment = request.get_json()
        
        if not new_appointment or not new_appointment.get('patientId') or not new_appointment.get('dateTime'):
            return jsonify({"error": "Missing required appointment details (Patient ID and Date/Time)."}), 400

        new_appointment['appointment_id'] = str(uuid.uuid4())
        new_appointment['created_date'] = datetime.now().isoformat()
        
        appointments = load_appointment_data()
        appointments.append(new_appointment)
        save_appointment_data(appointments)
        
        return jsonify({
            "message": f"Appointment created successfully for patient {new_appointment.get('patientId')}.",
            "appointment_id": new_appointment['appointment_id']
        }), 201

    except Exception as e:
        print(f"Appointment Creation Error: {e}")
        return jsonify({"error": "An internal server error occurred during appointment creation."}), 500

@app.route('/api/v1/appointments', methods=['GET'])
def get_all_appointments():
    """Retrieves all saved appointments."""
    try:
        appointments = load_appointment_data()
        return jsonify(appointments), 200
    
    except Exception as e:
        print(f"Error fetching appointments: {e}")
        return jsonify({"error": "Failed to retrieve appointment list."}), 500


# --- STAFF CAPACITY API ENDPOINTS ---

@app.route('/api/v1/staff-capacity', methods=['POST'])
def update_staff_capacity():
    """Receives staff status data (Name, Date, Status) and saves it."""
    try:
        data = request.get_json()
        
        # 1. Validation
        required_fields = ['name', 'surname', 'date', 'status']
        if not all(field in data for field in required_fields):
            return jsonify({"error": "Missing required staff status details (Name, Date, Status)."}), 400

        # 2. Add system data and normalize
        data['id'] = str(uuid.uuid4())
        data['timestamp'] = datetime.now().isoformat()
        
        # 3. Load, check for duplicates, append, and save
        capacity_records = load_capacity_data()
        
        # Check if status for this staff member and date already exists
        existing_index = next((
            i for i, record in enumerate(capacity_records) 
            if record.get('name') == data['name'] and record.get('surname') == data['surname'] and record.get('date') == data['date']
        ), -1)

        if existing_index != -1:
            # Overwrite existing record for the day
            capacity_records[existing_index] = data
            message = "Staff capacity updated successfully."
        else:
            # Add new record
            capacity_records.append(data)
            message = "Staff capacity added successfully."

        save_capacity_data(capacity_records)
        
        return jsonify({"message": message}), 201

    except Exception as e:
        print(f"Staff Capacity Update Error: {e}")
        return jsonify({"error": "An internal server error occurred during staff capacity update."}), 500

@app.route('/api/v1/staff-capacity', methods=['GET'])
def get_staff_capacity():
    """Retrieves the latest staff capacity records."""
    try:
        capacity_records = load_capacity_data()
        
        # Group by staff member to get the MOST RECENT entry for each person
        latest_capacity = {}
        for record in capacity_records:
            staff_key = f"{record.get('name')} {record.get('surname')}"
            
            # Simple overwrite gives the latest timestamped entry for the staff member
            latest_capacity[staff_key] = record 

        # Convert dictionary values back to a list
        return jsonify(list(latest_capacity.values())), 200

    except Exception as e:
        print(f"Error fetching staff capacity: {e}")
        return jsonify({"error": "Failed to retrieve staff capacity list."}), 500


# --- OR-TOOLS SCHEDULING LOGIC ---

def get_optimized_schedule():
    """Calculates a simplified optimized schedule and queue status."""
    staff = ['Nurse A', 'Nurse B', 'Doctor C', 'Doctor D', 'Room 1', 'Room 2']
    stages = ['Triage', 'Consultation', 'Lab']
    
    # Static patient queue data (for demonstration)
    patients = [
        {'id': 101, 'arrival': 0, 'stage_time': {'Triage': 10, 'Consultation': 30, 'Lab': 15}, 'priority': 3},
        {'id': 102, 'arrival': 5, 'stage_time': {'Triage': 15, 'Consultation': 20, 'Lab': 10}, 'priority': 1},
        {'id': 103, 'arrival': 12, 'stage_time': {'Triage': 5, 'Consultation': 40, 'Lab': 5}, 'priority': 2},
        {'id': 104, 'arrival': 20, 'stage_time': {'Triage': 10, 'Consultation': 25, 'Lab': 15}, 'priority': 1},
    ]

    # 2. CREATE MODEL (CP-SAT)
    model = cp.CpModel()
    
    # 3. DEFINE VARIABLES (Intervals)
    horizon = 200 
    patient_vars = {}
    for p in patients:
        patient_vars[p['id']] = {}
        for stage in stages:
            duration = p['stage_time'].get(stage, 0)
            if duration > 0:
                start = model.NewIntVar(p['arrival'], horizon, f'{p["id"]}_{stage}_start')
                end = model.NewIntVar(p['arrival'], horizon, f'{p["id"]}_{stage}_end')
                interval = model.NewIntervalVar(start, duration, end, f'{p["id"]}_{stage}_interval')
                patient_vars[p['id']][stage] = (start, end, interval)

    # 4. ADD CONSTRAINTS
    for p in patients:
        if 'Triage' in patient_vars[p['id']] and 'Consultation' in patient_vars[p['id']]:
            model.Add(patient_vars[p['id']]['Consultation'][0] >= patient_vars[p['id']]['Triage'][1])
            
    triage_resources = [patient_vars[p_id]['Triage'][2] 
                        for p_id in patient_vars if 'Triage' in patient_vars[p_id]]
    
    consultation_resources = [patient_vars[p_id]['Consultation'][2] 
                              for p_id in patient_vars if 'Consultation' in patient_vars[p_id]]

    model.AddNoOverlap(triage_resources) 
    
    # 5. DEFINE OBJECTIVE
    objective_terms = []
    for p in patients:
        if 'Lab' in patient_vars[p['id']]:
            objective_terms.append(patient_vars[p['id']]['Lab'][1])
        elif 'Consultation' in patient_vars[p['id']]:
            objective_terms.append(patient_vars[p['id']]['Consultation'][1])

    if objective_terms:
        model.Minimize(sum(objective_terms))

    # 6. SOLVE MODEL
    solver = cp.CpSolver()
    status = solver.Solve(model)
    
    # 7. PROCESS RESULTS
    current_time_min = 60
    
    if status == cp.OPTIMAL or status == cp.FEASIBLE:
        queue_data = []
        for p in patients:
            p_id = p['id']
            
            triage_end = solver.Value(patient_vars[p_id]['Triage'][1]) if 'Triage' in patient_vars[p_id] else None
            consult_end = solver.Value(patient_vars[p_id]['Consultation'][1]) if 'Consultation' in patient_vars[p_id] else None
            
            current_stage = "Waiting"
            eta_minutes = 0
            location = "Waiting Area"
            
            if triage_end is None or current_time_min < triage_end:
                current_stage = "Triage"
                location = "Triage Desk"
                eta_minutes = max(0, triage_end - current_time_min) if triage_end is not None else random.randint(5, 15)
            elif consult_end is None or current_time_min < consult_end:
                current_stage = "Consultation"
                location = "Doctor's Room 1"
                eta_minutes = max(0, consult_end - current_time_min) if consult_end is not None else random.randint(10, 30)
            else:
                current_stage = "Ready for Discharge"
                location = "Exit"
                eta_minutes = 0
                
            queue_data.append({
                "ticket_number": p_id,
                "current_stage": current_stage,
                "location": location,
                "eta_minutes": int(eta_minutes),
                "priority": p['priority']
            })
            
        queue_data.sort(key=lambda x: x['ticket_number'])
        
        return queue_data
    
    else:
        print("Solver failed to find a solution.")
        return []

@app.route('/api/v1/queue-status', methods=['GET'])
def get_queue_status():
    """Endpoint that serves the dynamically calculated queue and scheduling status."""
    queue_data = get_optimized_schedule()
    
    if not queue_data:
        return jsonify({"message": "Optimization solver failed to find a schedule."}), 500
        
    return jsonify(queue_data)


# --- STARTUP ---

def create_initial_data_files():
    """Ensures necessary JSON files exist and are correctly initialized."""
    files = [DATA_FILE, APPOINTMENT_DATA_FILE, STAFF_CAPACITY_DATA_FILE]
    for file_path in files:
        if not os.path.exists(file_path):
            print(f"Creating initial empty file: {file_path}")
            try:
                with open(file_path, 'w') as f:
                    json.dump([], f)
            except Exception as e:
                print(f"Error creating file {file_path}: {e}")
        elif os.stat(file_path).st_size == 0:
            print(f"Initializing empty file: {file_path}")
            try:
                with open(file_path, 'w') as f:
                    json.dump([], f)
            except Exception as e:
                print(f"Error initializing file {file_path}: {e}")


if __name__ == '__main__':
    create_initial_data_files()
    print("--- ApexCare Flask Server starting on port 5000 (with OR-Tools) ---")
    app.run(debug=True, port=5000)