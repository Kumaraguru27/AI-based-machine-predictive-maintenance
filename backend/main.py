from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import smtplib
import random
import time
import pandas as pd
import os
from email.message import EmailMessage

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

model = joblib.load("model.pkl")


# =========================
# USER STORAGE
# =========================

users = {}

# email -> {"otp": "123456", "expires": timestamp}
otp_storage = {}


# =========================
# MODELS
# =========================

class MachineData(BaseModel):
    temperature: float
    vibration: float
    pressure: float
    operating_hours: float


class SignupData(BaseModel):
    name: str
    username: str
    email: str
    password: str


class LoginData(BaseModel):
    username: str
    password: str


class ForgotPasswordData(BaseModel):
    email: str


class ResetPasswordData(BaseModel):
    email: str
    otp: str
    new_password: str


# =========================
# HOME
# =========================

@app.get("/")
def home():
    return {
        "message": "Predictive Maintenance API is running"
    }


# =========================
# PREDICTION
# =========================

@app.post("/predict")
def predict(data: MachineData):

    input_data = [[
        data.temperature,
        data.vibration,
        data.pressure,
        data.operating_hours
    ]]

    prediction = model.predict(input_data)

    return {
        "prediction": str(prediction[0])
    }


# =========================
# SIGNUP
# =========================

@app.post("/signup")
def signup(data: SignupData):

    email = data.email.lower().strip()
    username = data.username.strip()

    if email in users:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    for user in users.values():
        if user["username"] == username:
            raise HTTPException(
                status_code=400,
                detail="Username already exists"
            )

    users[email] = {
        "name": data.name,
        "username": username,
        "email": email,
        "password": data.password
    }

    return {
        "message": "Signup successful"
    }


# =========================
# LOGIN
# =========================

@app.post("/login")
def login(data: LoginData):

    for user in users.values():

        if (
            user["username"] == data.username
            and user["password"] == data.password
        ):
            return {
                "message": "Login successful",
                "email": user["email"]
            }

    raise HTTPException(
        status_code=401,
        detail="Invalid username or password"
    )


# =========================
# SEND OTP
# =========================

@app.post("/forgot-password")
def forgot_password(data: ForgotPasswordData):

    email = data.email.lower().strip()

    if email not in users:
        raise HTTPException(
            status_code=404,
            detail="Email not registered"
        )

    # Generate 6 digit OTP
    otp = str(random.randint(100000, 999999))

    # OTP valid for 5 minutes
    otp_storage[email] = {
        "otp": otp,
        "expires": time.time() + 300
    }

    # YOUR GMAIL
    sender_email = os.getenv("PREDICTAI_EMAIL")
    sender_password = os.getenv("PREDICTAI_APP_PASSWORD")

    if not sender_email or not sender_password:
        raise HTTPException(
            status_code=500,
            detail="Email configuration missing"
        )

    message = EmailMessage()

    message["Subject"] = "PredictAI Password Reset OTP"
    message["From"] = sender_email
    message["To"] = email

    message.set_content(
        f"""
Hello,

Your PredictAI password reset OTP is:

{otp}

This OTP is valid for 5 minutes.

If you did not request a password reset, please ignore this email.

Regards,
PredictAI Team
"""
    )

    try:

        with smtplib.SMTP("smtp.gmail.com", 587) as server:

            server.starttls()

            server.login(
                sender_email,
                sender_password
            )

            server.send_message(message)

    except Exception as e:

        print("Email error:", e)

        raise HTTPException(
            status_code=500,
            detail="Failed to send OTP email"
        )

    return {
        "message": "OTP sent successfully"
    }


# =========================
# RESET PASSWORD
# =========================

@app.post("/reset-password")
def reset_password(data: ResetPasswordData):

    email = data.email.lower().strip()

    if email not in otp_storage:

        raise HTTPException(
            status_code=400,
            detail="OTP not requested"
        )

    saved_otp = otp_storage[email]

    # Check expiry
    if time.time() > saved_otp["expires"]:

        del otp_storage[email]

        raise HTTPException(
            status_code=400,
            detail="OTP expired"
        )

    # Check OTP
    if data.otp != saved_otp["otp"]:

        raise HTTPException(
            status_code=400,
            detail="Invalid OTP"
        )

    # Change password
    users[email]["password"] = data.new_password

    # Delete used OTP
    del otp_storage[email]

    return {
        "message": "Password changed successfully"
    }