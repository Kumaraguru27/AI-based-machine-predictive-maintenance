🚀 PredictAI – AI-Based Machine Predictive Maintenance System

Predict Before Failure. Prevent Downtime. Improve Machine Reliability.

PredictAI is an AI-powered predictive maintenance web application designed to identify potential machine failures using machine operating parameters. It combines Machine Learning, React, and FastAPI to provide machine health predictions through an interactive dashboard.

📌 Project Overview

Traditional maintenance often depends on fixed schedules or manual inspections. PredictAI aims to identify potential machine issues earlier by analyzing sensor inputs and predicting whether maintenance may be required.

Users can enter machine operating parameters and receive prediction results, possible failure reasons, and recommended maintenance actions.

✨ Key Features

- AI-based machine failure prediction
- Machine health monitoring dashboard
- Temperature, vibration, pressure, and operating-hours analysis
- Failure reason identification
- Recommended maintenance actions
- User registration and login
- Forgot password with OTP verification
- Prediction history
- Analytics dashboard
- CSV report export
- Light and Dark Mode

🛠️ Technologies Used

Category| Technologies
Frontend| React.js, JavaScript, CSS, Vite
Backend| Python, FastAPI, REST API
Machine Learning| Scikit-learn, Random Forest
Data Processing| Pandas, NumPy
Model Storage| Joblib / Pickle
Database| SQLite
Version Control| Git, GitHub

📊 Input Parameters

The system uses four machine operating parameters:

Parameter| Description
Temperature| Machine operating temperature
Vibration| Machine vibration level
Pressure| Operating pressure
Operating Hours| Total machine operating hours

⚙️ System Architecture

User
  |
  v
React Frontend
  |
  v
FastAPI Backend
  |
  v
Machine Learning Model
  |
  v
Prediction & Failure Analysis
  |
  v
Dashboard Results

📂 Project Structure

AI-based-machine-predictive-maintenance/
│
├── backend/
│   ├── main.py
│   ├── train.py
│   ├── model.py
│   ├── model.pkl
│   └── requirements.txt
│
├── frontend/
│   └── Frontend Application
│
├── .gitignore
└── README.md

🚀 Installation and Execution

1. Clone the Repository

git clone https://github.com/Kumaraguru27/AI-based-machine-predictive-maintenance.git

cd AI-based-machine-predictive-maintenance

2. Backend Setup

cd backend

Install dependencies:

pip install -r requirements.txt

Start the FastAPI server:

python -m uvicorn main:app --reload

Backend API:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

3. Frontend Setup

Open a new terminal and navigate to the frontend application folder (the folder containing "package.json").

Install dependencies:

npm install

Start the development server:

npm run dev

Open the local URL displayed by Vite in your browser.

🔍 Prediction Workflow

1. User logs into the application.
2. User enters machine sensor parameters.
3. Frontend sends input data to the FastAPI backend.
4. Backend processes the input using the trained ML model and prediction logic.
5. System generates the prediction result.
6. Dashboard displays machine health status, possible failure reasons, and recommended actions.

🎯 Project Objectives

- Identify potential machine failures early.
- Reduce unexpected machine downtime.
- Support data-driven maintenance decisions.
- Demonstrate practical integration of Machine Learning with web development.

🔮 Future Enhancements

- Real-time IoT sensor integration.
- Cloud deployment.
- Live machine monitoring.
- Advanced predictive analytics.
- Automated maintenance notifications.
- Model performance monitoring.

👨‍💻 Developer

Developed as an AI and Machine Learning project using React, Python, FastAPI, and Machine Learning.

---

PredictAI – Predict Before Failure.