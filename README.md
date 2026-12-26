PredictAI - AI-Based Machine Predictive Maintenance System

Predict Before Failure. Prevent Downtime. Improve Reliability.

About the Project

PredictAI is an AI-powered predictive maintenance application that helps identify potential machine failures by analyzing machine operating parameters.

The system uses Machine Learning to predict machine health conditions and provides possible failure reasons and recommended maintenance actions through an interactive web dashboard.

Features

- AI-Based Machine Failure Prediction
- Machine Health Monitoring
- Temperature Analysis
- Vibration Analysis
- Pressure Monitoring
- Operating Hours Analysis
- Failure Reason Identification
- Maintenance Recommendations
- User Login and Registration
- Forgot Password with OTP Verification
- Prediction History
- Analytics Dashboard
- CSV Report Export
- Dark Mode and Light Mode

Technologies Used

Frontend

- React.js
- JavaScript
- HTML
- CSS
- Vite

Backend

- Python
- FastAPI
- REST API

Machine Learning

- Scikit-learn
- Random Forest
- Pandas
- NumPy

Database and Tools

- SQLite
- Git
- GitHub
- VS Code

Input Parameters

The system uses the following machine parameters:

1. Temperature
2. Vibration
3. Pressure
4. Operating Hours

These parameters are used to analyze machine conditions and generate predictions.

System Architecture

User Input
↓
React Frontend
↓
FastAPI Backend
↓
Machine Learning Model
↓
Prediction Analysis
↓
Dashboard Results

Project Structure

AI-based-machine-predictive-maintenance/
|
|-- backend/
|   |-- main.py
|   |-- train.py
|   |-- model.py
|   |-- model.pkl
|   |-- requirements.txt
|
|-- frontend/
|
|-- .gitignore
|-- README.md

Installation and Setup

Step 1 - Clone Repository

git clone https://github.com/Kumaraguru27/AI-based-machine-predictive-maintenance.git

cd AI-based-machine-predictive-maintenance

Step 2 - Backend Setup

cd backend

Install the required packages:

pip install -r requirements.txt

Run the backend server:

python -m uvicorn main:app --reload

Backend URL:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

Step 3 - Frontend Setup

Open a new terminal.

Navigate to the frontend folder containing package.json.

Install dependencies:

npm install

Run the frontend:

npm run dev

Open the local URL displayed in the terminal.

How It Works

1. User logs into the application.
2. User enters machine operating parameters.
3. Frontend sends the input data to the backend.
4. Backend processes the data using the prediction logic and trained ML model.
5. The system generates a machine health prediction.
6. Dashboard displays prediction results, possible failure reasons, and recommended actions.

Project Objectives

- Predict potential machine failures.
- Reduce unexpected machine downtime.
- Improve maintenance planning.
- Support data-driven decisions.
- Demonstrate practical Machine Learning integration with web development.

Future Enhancements

- Real-Time IoT Sensor Integration
- Cloud Deployment
- Live Machine Monitoring
- Advanced Predictive Analytics
- Automated Maintenance Alerts

Developer

Developed as an AI and Machine Learning project using Python, React.js, FastAPI, and Scikit-learn.

---

PredictAI - Predict Before Failure.