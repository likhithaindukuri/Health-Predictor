# Health Prediction Application

A full-stack healthcare prediction application built using React.js, Flask, and SQLite.

## Features

- Add patient records
- View all patients
- Edit patient details
- Delete patient records
- AI-based health prediction remarks
- Form validation
- Persistent database storage

## Technologies Used

### Frontend

- React.js
- Axios
- CSS

### Backend

- Python Flask
- Flask-CORS
- Flask-SQLAlchemy

### Database

- SQLite

## Project Structure

health-predictor-app/
│
├── frontend/
├── backend/
├── README.md

## Setup Instructions

### Frontend

cd frontend

npm install

npm start

### Backend

cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

python app.py

## AI Prediction Logic

The application uses rule-based healthcare prediction logic based on:

- Glucose levels
- Cholesterol levels
- Haemoglobin levels

## Future Improvements

- Authentication system
- Real ML model integration
- Dashboard analytics
- Cloud deployment
