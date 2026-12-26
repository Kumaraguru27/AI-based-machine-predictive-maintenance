# PredictAI – AI-Based Predictive Maintenance System

An AI-powered predictive maintenance web application designed to predict potential machine failures using machine operating parameters.

## Project Overview

PredictAI helps monitor machine conditions and identify potential maintenance requirements using Machine Learning.

The application provides a web-based dashboard where users can enter machine sensor values and receive prediction results.

## Features

- User Registration and Login
- Forgot Password and OTP Verification
- Machine Health Prediction
- Sensor Parameter Monitoring
- Prediction History
- Analytics Dashboard
- CSV Export
- Dark Mode

## Technologies Used

### Frontend
- React.js
- JavaScript
- CSS
- Vite

### Backend
- Python
- FastAPI
- REST API

### Machine Learning
- Predictive Maintenance Model

## Input Parameters

- Temperature
- Vibration
- Pressure
- Operating Hours

## Project Structure

```text
PredictAI/
├── .vscode/
├── backend/
├── frontend/
└── README.md
```

## Installation and Execution

### 1. Clone the repository

```bash
git clone https://github.com/Kumaraguru27/AI-based-machine-predictive-maintenance.git
```

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
cd .\*-template
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Future Enhancements

- Cloud Deployment
- Real-Time IoT Sensor Integration
- Database Integration
- Advanced Machine Learning Models
- Automated Maintenance Alerts

## Developer

Developed as an AI and Machine Learning project.

---

**PredictAI – Predict Before Failure.**