from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)

CORS(app)

# Database Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///patients.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize Database
db = SQLAlchemy(app)

# Patient Model
class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(100), nullable=False)
    dob = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    glucose = db.Column(db.Float, nullable=False)
    haemoglobin = db.Column(db.Float, nullable=False)
    cholesterol = db.Column(db.Float, nullable=False)
    remarks = db.Column(db.String(200))

# Prediction Logic
def generate_health_remark(glucose, haemoglobin, cholesterol):

    if glucose > 140:
        return "Possible Diabetes Risk"

    elif cholesterol > 240:
        return "Possible Heart Disease Risk"

    elif haemoglobin < 12:
        return "Possible Anemia Risk"

    else:
        return "Healthy"

# Home Route
@app.route('/')
def home():
    return "Backend Running Successfully!"

# Add Patient API
@app.route('/patients', methods=['POST'])
def add_patient():

    data = request.json

    full_name = data.get('full_name')
    dob = data.get('dob')
    email = data.get('email')
    glucose = data.get('glucose')
    haemoglobin = data.get('haemoglobin')
    cholesterol = data.get('cholesterol')

    # Validation
    if not full_name or not dob or not email:
        return jsonify({
            "error": "All fields are required"
        }), 400

    if glucose < 0 or haemoglobin < 0 or cholesterol < 0:
        return jsonify({
            "error": "Values cannot be negative"
        }), 400

    # Generate Health Prediction
    remarks = generate_health_remark(
        glucose,
        haemoglobin,
        cholesterol
    )

    # Create Patient Object
    new_patient = Patient(
        full_name=full_name,
        dob=dob,
        email=email,
        glucose=glucose,
        haemoglobin=haemoglobin,
        cholesterol=cholesterol,
        remarks=remarks
    )

    # Save to Database
    db.session.add(new_patient)
    db.session.commit()

    return jsonify({
        "message": "Patient Added Successfully",
        "remarks": remarks
    }), 201

# Get All Patients API
@app.route('/patients', methods=['GET'])
def get_patients():

    patients = Patient.query.all()

    patient_list = []

    for patient in patients:
        patient_data = {
            "id": patient.id,
            "full_name": patient.full_name,
            "dob": patient.dob,
            "email": patient.email,
            "glucose": patient.glucose,
            "haemoglobin": patient.haemoglobin,
            "cholesterol": patient.cholesterol,
            "remarks": patient.remarks
        }

        patient_list.append(patient_data)

    return jsonify(patient_list)

# Delete Patient API
@app.route('/patients/<int:id>', methods=['DELETE'])
def delete_patient(id):

    patient = Patient.query.get(id)

    if not patient:
        return jsonify({
            "error": "Patient not found"
        }), 404

    db.session.delete(patient)
    db.session.commit()

    return jsonify({
        "message": "Patient deleted successfully"
    })

# Update Patient API
@app.route('/patients/<int:id>', methods=['PUT'])
def update_patient(id):

    patient = Patient.query.get(id)

    if not patient:
        return jsonify({
            "error": "Patient not found"
        }), 404

    data = request.json

    patient.full_name = data.get('full_name')
    patient.dob = data.get('dob')
    patient.email = data.get('email')
    patient.glucose = data.get('glucose')
    patient.haemoglobin = data.get('haemoglobin')
    patient.cholesterol = data.get('cholesterol')

    # Regenerate Prediction
    patient.remarks = generate_health_remark(
        patient.glucose,
        patient.haemoglobin,
        patient.cholesterol
    )

    db.session.commit()

    return jsonify({
        "message": "Patient updated successfully"
    })

# Create Database Tables
with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True)