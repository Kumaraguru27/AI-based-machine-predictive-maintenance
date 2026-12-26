
import os
import re
import time
import hmac
import hashlib
import secrets
import sqlite3
import smtplib
import joblib
import numpy as np

from pathlib import Path
from email.message import EmailMessage
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "users.db"
MODEL_PATH = BASE_DIR / "model.pkl"

PREDICTAI_EMAIL = os.getenv("PREDICTAI_EMAIL", "")
PREDICTAI_APP_PASSWORD = os.getenv("PREDICTAI_APP_PASSWORD", "")
SMTP_HOST = os.getenv("PREDICTAI_SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("PREDICTAI_SMTP_PORT", "587"))

OTP_EXPIRY_SECONDS = 300
PASSWORD_ITERATIONS = 310000

model = None


# ---------------- DATABASE ----------------

def get_db():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    connection = get_db()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at REAL NOT NULL
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS password_resets (
            email TEXT PRIMARY KEY,
            otp_hash TEXT NOT NULL,
            expires_at REAL NOT NULL
        )
    """)

    connection.commit()
    connection.close()


# ---------------- PASSWORD SECURITY ----------------

def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)

    password_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt,
        PASSWORD_ITERATIONS
    )

    return (
        f"{PASSWORD_ITERATIONS}$"
        f"{salt.hex()}$"
        f"{password_hash.hex()}"
    )


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        iterations, salt_hex, hash_hex = stored_hash.split("$")

        calculated_hash = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            bytes.fromhex(salt_hex),
            int(iterations)
        )

        return hmac.compare_digest(
            calculated_hash.hex(),
            hash_hex
        )

    except (ValueError, TypeError):
        return False


def hash_otp(otp: str) -> str:
    return hashlib.sha256(otp.encode("utf-8")).hexdigest()


# ---------------- EMAIL ----------------

def send_otp_email(email: str, otp: str):
    if not PREDICTAI_EMAIL or not PREDICTAI_APP_PASSWORD:
        raise HTTPException(
            status_code=503,
            detail="Email service is not configured. Set PREDICTAI_EMAIL and PREDICTAI_APP_PASSWORD."
        )

    message = EmailMessage()
    message["Subject"] = "PredictAI Password Reset OTP"
    message["From"] = PREDICTAI_EMAIL
    message["To"] = email

    message.set_content(
        f"""
Hello,

Your PredictAI password reset OTP is: {otp}

This OTP expires in 5 minutes.

If you did not request this password reset, please ignore this email.

PredictAI Team
"""
    )

    try:
        if SMTP_PORT == 465:
            with smtplib.SMTP_SSL(
                SMTP_HOST,
                SMTP_PORT,
                timeout=20
            ) as server:
                server.login(
                    PREDICTAI_EMAIL,
                    PREDICTAI_APP_PASSWORD
                )
                server.send_message(message)

        else:
            with smtplib.SMTP(
                SMTP_HOST,
                SMTP_PORT,
                timeout=20
            ) as server:
                server.starttls()
                server.login(
                    PREDICTAI_EMAIL,
                    PREDICTAI_APP_PASSWORD
                )
                server.send_message(message)

    except Exception as error:
        print("Email error:", error)
        raise HTTPException(
            status_code=503,
            detail="Unable to send OTP email. Check email configuration."
        )


# ---------------- MODEL LOADING ----------------

def load_model():
    global model

    try:
        if MODEL_PATH.exists():
            model = joblib.load(MODEL_PATH)
            print("PredictAI ML model loaded successfully.")

        else:
            model = None
            print("Warning: model.pkl not found.")

    except Exception as error:
        model = None
        print("Model loading error:", error)


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    load_model()
    yield


app = FastAPI(
    title="PredictAI API",
    description="AI Powered Predictive Maintenance System",
    version="2.0.0",
    lifespan=lifespan
)


# ---------------- CORS ----------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ---------------- REQUEST MODELS ----------------

class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    username: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=50)
    password: str = Field(min_length=1, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254)


class ResetPasswordRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    otp: str = Field(min_length=6, max_length=6)
    new_password: str = Field(min_length=8, max_length=128)


class PredictionRequest(BaseModel):
    temperature: float = Field(ge=0, le=10000)
    vibration: float = Field(ge=0, le=10000)
    pressure: float = Field(ge=0, le=100000)
    operating_hours: float = Field(ge=0, le=10000000)


# ---------------- VALIDATION ----------------

def validate_email(email: str):
    email = email.strip().lower()

    if not re.fullmatch(
        r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",
        email
    ):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address."
        )

    return email


# ---------------- HEALTH CHECK ----------------

@app.get("/")
def home():
    return {
        "message": "Welcome to PredictAI API",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "api_status": "Online",
        "model_loaded": model is not None
    }


# ---------------- SIGNUP ----------------

@app.post("/signup")
def signup(request: SignupRequest):
    name = request.name.strip()
    username = request.username.strip()
    email = validate_email(request.email)

    if not name or not username:
        raise HTTPException(
            status_code=400,
            detail="Name and username cannot be empty."
        )

    connection = get_db()

    try:
        existing_user = connection.execute(
            """
            SELECT id FROM users
            WHERE username = ? OR email = ?
            """,
            (username, email)
        ).fetchone()

        if existing_user:
            raise HTTPException(
                status_code=409,
                detail="Username or email already exists."
            )

        password_hash = hash_password(request.password)

        connection.execute(
            """
            INSERT INTO users (
                name,
                username,
                email,
                password_hash,
                created_at
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                name,
                username,
                email,
                password_hash,
                time.time()
            )
        )

        connection.commit()

        return {
            "success": True,
            "message": "Account created successfully."
        }

    finally:
        connection.close()


# ---------------- LOGIN ----------------

@app.post("/login")
def login(request: LoginRequest):
    connection = get_db()

    try:
        user = connection.execute(
            """
            SELECT name, username, email, password_hash
            FROM users
            WHERE username = ?
            """,
            (request.username.strip(),)
        ).fetchone()

        if not user or not verify_password(
            request.password,
            user["password_hash"]
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid username or password."
            )

        return {
            "success": True,
            "message": "Login successful.",
            "name": user["name"],
            "username": user["username"],
            "email": user["email"]
        }

    finally:
        connection.close()


# ---------------- FORGOT PASSWORD ----------------

@app.post("/forgot-password")
def forgot_password(request: ForgotPasswordRequest):
    email = validate_email(request.email)

    connection = get_db()

    try:
        user = connection.execute(
            "SELECT id FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="No account found with this email."
            )

        otp = f"{secrets.randbelow(1000000):06d}"
        otp_hash = hash_otp(otp)
        expiry_time = time.time() + OTP_EXPIRY_SECONDS

        connection.execute(
            """
            INSERT OR REPLACE INTO password_resets (
                email,
                otp_hash,
                expires_at
            )
            VALUES (?, ?, ?)
            """,
            (email, otp_hash, expiry_time)
        )

        connection.commit()

        send_otp_email(email, otp)

        return {
            "success": True,
            "message": "OTP sent to your registered email."
        }

    finally:
        connection.close()


# ---------------- RESET PASSWORD ----------------

@app.post("/reset-password")
def reset_password(request: ResetPasswordRequest):
    email = validate_email(request.email)

    if not request.otp.isdigit():
        raise HTTPException(
            status_code=400,
            detail="OTP must contain 6 digits."
        )

    connection = get_db()

    try:
        reset_record = connection.execute(
            """
            SELECT otp_hash, expires_at
            FROM password_resets
            WHERE email = ?
            """,
            (email,)
        ).fetchone()

        if not reset_record:
            raise HTTPException(
                status_code=400,
                detail="OTP not found. Please request a new OTP."
            )

        if time.time() > reset_record["expires_at"]:
            connection.execute(
                "DELETE FROM password_resets WHERE email = ?",
                (email,)
            )
            connection.commit()

            raise HTTPException(
                status_code=400,
                detail="OTP expired. Please request a new OTP."
            )

        if not hmac.compare_digest(
            hash_otp(request.otp),
            reset_record["otp_hash"]
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid OTP."
            )

        password_hash = hash_password(request.new_password)

        connection.execute(
            """
            UPDATE users
            SET password_hash = ?
            WHERE email = ?
            """,
            (password_hash, email)
        )

        connection.execute(
            "DELETE FROM password_resets WHERE email = ?",
            (email,)
        )

        connection.commit()

        return {
            "success": True,
            "message": "Password reset successfully."
        }

    finally:
        connection.close()


# ---------------- PREDICTIVE MAINTENANCE ----------------

@app.post("/predict")
def predict_machine(request: PredictionRequest):

    temperature = request.temperature
    vibration = request.vibration
    pressure = request.pressure
    operating_hours = request.operating_hours

    reasons = []
    recommendations = []

    # Threshold-based condition checks

    if temperature > 80:
        reasons.append(
            "High Temperature Detected"
        )
        recommendations.append(
            "Inspect the cooling system and check for overheating."
        )

    if vibration > 6:
        reasons.append(
            "Excessive Vibration Detected"
        )
        recommendations.append(
            "Inspect bearings, alignment and machine mounting."
        )

    if pressure < 35:
        reasons.append(
            "Low Pressure Detected"
        )
        recommendations.append(
            "Check for leakage and inspect the pressure system."
        )

    if pressure > 55:
        reasons.append(
            "High Pressure Detected"
        )
        recommendations.append(
            "Inspect pressure valves and regulate system pressure."
        )

    if operating_hours > 8000:
        reasons.append(
            "Maintenance Due Based on Operating Hours"
        )
        recommendations.append(
            "Schedule preventive maintenance and inspect machine components."
        )

    # Machine learning prediction

    model_prediction = None
    model_probability = None

    if model is not None:
        try:
            input_data = np.array([[
                temperature,
                vibration,
                pressure,
                operating_hours
            ]], dtype=float)

            model_prediction = int(model.predict(input_data)[0])

            if hasattr(model, "predict_proba"):
                probabilities = model.predict_proba(input_data)[0]

                classes = list(model.classes_)

                if 1 in classes:
                    model_probability = round(
                        float(probabilities[classes.index(1)]) * 100,
                        2
                    )

        except Exception as error:
            print("Prediction model error:", error)

            raise HTTPException(
                status_code=500,
                detail="Model prediction failed. Check model.pkl and its feature order."
            )

    # Combine ML result and threshold checks

    threshold_issue = len(reasons) > 0

    if model_prediction == 1 and not threshold_issue:
        reasons.append(
            "Machine Learning Model Identified Elevated Failure Risk"
        )
        recommendations.append(
            "Inspect the machine and review its operating condition."
        )

    if model_prediction is None and not threshold_issue:
        reasons.append(
            "No threshold-based issues detected. ML model is unavailable."
        )
        recommendations.append(
            "Load the trained model and continue regular machine monitoring."
        )

    maintenance_required = (
        threshold_issue or model_prediction == 1
    )

    prediction = 1 if maintenance_required else 0

    status = (
        "Maintenance Required"
        if maintenance_required
        else "Healthy"
    )

    message = (
        "Potential machine health issues detected. Maintenance is recommended."
        if maintenance_required
        else "Machine is operating normally. No threshold-based issues detected."
    )

    return {
        "prediction": prediction,
        "status": status,
        "message": message,
        "reasons": reasons,
        "recommendations": recommendations,
        "model_prediction": model_prediction,
        "model_failure_probability": model_probability,
        "sensor_values": {
            "temperature": temperature,
            "vibration": vibration,
            "pressure": pressure,
            "operating_hours": operating_hours
        }
    }
