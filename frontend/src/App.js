import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {

  const [patients, setPatients] = useState([]);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    full_name: '',
    dob: '',
    email: '',
    glucose: '',
    haemoglobin: '',
    cholesterol: ''
  });

  // Fetch Patients
  const fetchPatients = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:5000/patients');
      setPatients(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // Load patients when page loads
  useEffect(() => {
    fetchPatients();
  }, []);

  // Handle Input Change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Submit Form
  const handleSubmit = async (e) => {

    e.preventDefault();

    // Validation

    if (
      !formData.full_name ||
      !formData.dob ||
      !formData.email ||
      !formData.glucose ||
      !formData.haemoglobin ||
      !formData.cholesterol
    ) {
      alert('Please fill all fields');
      return;
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      alert('Invalid email format');
      return;
    }

    // Future Date Validation
    const selectedDate = new Date(formData.dob);
    const today = new Date();

    if (selectedDate > today) {
      alert('Date of birth cannot be future date');
      return;
    }

    // Negative Values Validation
    if (
      formData.glucose < 0 ||
      formData.haemoglobin < 0 ||
      formData.cholesterol < 0
    ) {
      alert('Blood values cannot be negative');
      return;
    }

    try {

      if (editId) {

        await axios.put(
          `http://127.0.0.1:5000/patients/${editId}`,
          {
            ...formData,
            glucose: parseFloat(formData.glucose),
            haemoglobin: parseFloat(formData.haemoglobin),
            cholesterol: parseFloat(formData.cholesterol)
          }
        );

        alert('Patient Updated Successfully');

        setEditId(null);

      } else {

        await axios.post(
          'http://127.0.0.1:5000/patients',
          {
            ...formData,
            glucose: parseFloat(formData.glucose),
            haemoglobin: parseFloat(formData.haemoglobin),
            cholesterol: parseFloat(formData.cholesterol)
          }
        );

        alert('Patient Added Successfully');
      }

      // Clear form
      setFormData({
        full_name: '',
        dob: '',
        email: '',
        glucose: '',
        haemoglobin: '',
        cholesterol: ''
      });

      // Refresh table
      fetchPatients();

    } catch (error) {

      console.error(error);

      if (editId) {
        alert('Error updating patient');
      } else {
        alert('Error adding patient');
      }
    }
  };

  // Delete Patient
  const deletePatient = async (id) => {

    try {

      await axios.delete(
        `http://127.0.0.1:5000/patients/${id}`
      );

      alert('Patient Deleted Successfully');

      fetchPatients();

    } catch (error) {

      console.error(error);

      alert('Error deleting patient');

    }
  };

  // Edit Patient
  const editPatient = (patient) => {

    setEditId(patient.id);

    setFormData({
      full_name: patient.full_name,
      dob: patient.dob,
      email: patient.email,
      glucose: patient.glucose,
      haemoglobin: patient.haemoglobin,
      cholesterol: patient.cholesterol
    });
  };

  return (
    <div className="container">

      <div className="header">
        <h1>Health Prediction Dashboard</h1>
        <p>AI-Based Patient Health Monitoring System</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="form-container">

        <input
          type="text"
          name="full_name"
          placeholder="Full Name"
          value={formData.full_name}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="dob"
          value={formData.dob}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="glucose"
          placeholder="Glucose"
          value={formData.glucose}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="haemoglobin"
          placeholder="Haemoglobin"
          value={formData.haemoglobin}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="cholesterol"
          placeholder="Cholesterol"
          value={formData.cholesterol}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {editId ? 'Update Patient' : 'Add Patient'}
        </button>

      </form>

      {/* Table */}
      <table>

        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Glucose</th>
            <th>Haemoglobin</th>
            <th>Cholesterol</th>
            <th>Remarks</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>

          {patients.map((patient) => (
            <tr key={patient.id}>

              <td>{patient.full_name}</td>
              <td>{patient.email}</td>
              <td>{patient.glucose}</td>
              <td>{patient.haemoglobin}</td>
              <td>{patient.cholesterol}</td>
              <td>
                <span
                  className={
                    patient.remarks === 'Healthy'
                    ? 'remark-badge healthy'
                    : patient.remarks === 'Possible Diabetes Risk'
                    ? 'remark-badge diabetes'
                    : patient.remarks === 'Possible Heart Disease Risk'
                    ? 'remark-badge heart'
                    : 'remark-badge anemia'
                  }
                >
                {patient.remarks}
                </span>
              </td>

              <td>

                <button
                  className="edit-btn"
                  onClick={() => editPatient(patient)}
                >                 
                Edit
                </button>

                <button
                  className="delete-btn"
                  onClick={() => deletePatient(patient.id)}
                >
                Delete
                </button>

              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}

export default App;