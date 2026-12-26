# <div align="center">🤖 PredictAI</div>

<h3 align="center">AI-Based Machine Predictive Maintenance System</h3>

<p align="center">
  <strong>Predict Machine Failures. Prevent Downtime. Improve Reliability.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Machine_Learning-0A66C2?style=for-the-badge&logo=scikitlearn&logoColor=white" />
</p>

---

## 🔷 Overview

**PredictAI** is an AI-powered predictive maintenance web application designed to identify potential machine failures using sensor-based operational data and Machine Learning.

The system analyzes machine parameters, predicts possible failures, identifies potential failure reasons, and provides recommended maintenance actions through an interactive dashboard.

The project demonstrates the integration of **Artificial Intelligence, Machine Learning, Web Development, and Industrial Automation** to support preventive maintenance.

## 🚀 Key Features

| Feature | Description |
|---|---|
| 🔍 Failure Prediction | Predicts potential machine failures using sensor data. |
| 🧠 Failure Reason Analysis | Displays possible reasons behind predicted failures. |
| 🛠️ Maintenance Recommendations | Provides suggested preventive maintenance actions. |
| 📊 Interactive Dashboard | Displays machine condition and prediction results. |
| 📈 Analytics | Provides insights into prediction records. |
| 📁 Prediction History | Maintains previous prediction records. |
| 📤 CSV Export | Exports prediction data for further analysis. |
| 🌙 Dark / Light Mode | Supports a customizable user interface. |
| 🔐 Authentication | Includes user login and registration functionality. |

## ⚙️ Input Parameters

The prediction system uses the following machine parameters:

- **Temperature** – Machine operating temperature.
- **Vibration** – Machine vibration level.
- **Pressure** – Operating pressure.
- **Operating Hours** – Total machine operating duration.

## 🏗️ System Architecture

<p align="center">
  <strong>React Frontend</strong><br/>
  ↓<br/>
  <strong>FastAPI REST API</strong><br/>
  ↓<br/>
  <strong>Machine Learning Model</strong><br/>
  ↓<br/>
  <strong>Prediction & Maintenance Recommendations</strong>
</p>

### Workflow

1. User enters machine sensor parameters.
2. React sends the input data to the FastAPI backend.
3. Backend processes the input using the trained ML model.
4. The model generates a machine failure prediction.
5. The application displays the prediction, possible reasons, and maintenance recommendations.

## 💻 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS, Vite |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn, Random Forest |
| Data Processing | Pandas, NumPy |
| Database | SQLite |
| API Communication | REST API |
| Version Control | Git, GitHub |

## 📂 Project Structure

```text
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
│   └── src/
│       ├── App.jsx
│       └── App.css
│
├── .gitignore
└── README.md
```

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Kumaraguru27/AI-based-machine-predictive-maintenance.git
```

### 2. Backend Setup

```bash
cd backend
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the backend server:

```bash
python -m uvicorn main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API Documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory containing `package.json`.

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## 🎯 Project Objective

The primary objective of PredictAI is to demonstrate how Machine Learning can analyze machine operating parameters, identify potential failures, and support preventive maintenance decisions.

It aims to showcase the practical application of AI and software development concepts in an industrial maintenance scenario.

## 🔮 Future Enhancements

- Real-time IoT sensor integration.
- Live machine condition monitoring.
- Advanced Machine Learning models.
- Cloud-based deployment.
- Enhanced predictive analytics.

## 👨‍💻 Developer

**Kumaraguru T**



---

<p align="center">
  <strong>Built with Python, React & Machine Learning</strong>
</p>

<p align="center">
  ⭐ If you find this project interesting, consider giving it a star!
</p>
