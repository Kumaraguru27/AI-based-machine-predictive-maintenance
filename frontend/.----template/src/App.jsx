import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [temperature, setTemperature] = useState("");
  const [vibration, setVibration] = useState("");
  const [pressure, setPressure] = useState("");
  const [operatingHours, setOperatingHours] = useState("");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");

  const [history, setHistory] = useState(() => {
    try {
      const savedHistory = localStorage.getItem("predictionHistory");
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch {
      return [];
    }
  });

  const [lastPredictionTime, setLastPredictionTime] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem("predictAI_loggedIn") === "true"
  );

  const [authPage, setAuthPage] = useState("login");

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupName, setSignupName] = useState("");
  const [signupUsername, setSignupUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");

  const [forgotEmail, setForgotEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    localStorage.setItem("predictionHistory", JSON.stringify(history));
  }, [history]);

  const healthyCount = history.filter(
    (item) => Number(item.prediction) === 0
  ).length;

  const maintenanceCount = history.filter(
    (item) => Number(item.prediction) === 1
  ).length;

  const healthPercentage =
    history.length === 0
      ? 0
      : Math.round((healthyCount / history.length) * 100);

  const isHealthy =
    result !== null && result !== "error" && Number(result) === 0;

  const needsMaintenance =
    result !== null && result !== "error" && Number(result) === 1;

  const clearHistory = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear all prediction history?"
    );

    if (confirmed) {
      setHistory([]);
      setLastPredictionTime(null);
      localStorage.removeItem("predictionHistory");
    }
  };

  const downloadCSV = () => {
    if (history.length === 0) {
      alert("No prediction history to download!");
      return;
    }

    const headers = [
      "Time",
      "Temperature",
      "Vibration",
      "Pressure",
      "Operating Hours",
      "Prediction",
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = history.map((item) => [
      item.time,
      item.temperature,
      item.vibration,
      item.pressure,
      item.operatingHours,
      Number(item.prediction) === 0
        ? "Healthy"
        : "Maintenance Required",
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "prediction_history.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const predict = async () => {
    if (
      temperature === "" ||
      vibration === "" ||
      pressure === "" ||
      operatingHours === ""
    ) {
      alert("Please enter all sensor values!");
      return;
    }

    const values = [
      Number(temperature),
      Number(vibration),
      Number(pressure),
      Number(operatingHours),
    ];

    if (values.some((value) => !Number.isFinite(value))) {
      alert("Please enter valid numerical sensor values!");
      return;
    }

    try {
      setLoading(true);
      setResult(null);

      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          temperature: values[0],
          vibration: values[1],
          pressure: values[2],
          operating_hours: values[3],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Prediction failed!");
      }

      if (data.prediction === undefined || data.prediction === null) {
        throw new Error("Invalid prediction response from backend.");
      }

      const prediction = data.prediction;
      const predictionTime = new Date().toLocaleString();

      setResult(prediction);

      setHistory((previousHistory) => [
        ...previousHistory,
        {
          temperature: values[0],
          vibration: values[1],
          pressure: values[2],
          operatingHours: values[3],
          prediction,
          time: predictionTime,
        },
      ]);

      setLastPredictionTime(predictionTime);
    } catch (error) {
      console.error("Prediction error:", error);
      setResult("error");
      alert(error.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    if (
      !signupName.trim() ||
      !signupUsername.trim() ||
      !signupEmail.trim() ||
      !signupPassword ||
      !signupConfirmPassword
    ) {
      alert("Please fill all signup fields!");
      return;
    }

    if (signupPassword.length < 8) {
      alert("Password must be at least 8 characters!");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: signupName.trim(),
          username: signupUsername.trim(),
          email: signupEmail.trim(),
          password: signupPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Signup failed!");
        return;
      }

      alert("Account created successfully! Please login.");

      setLoginUsername(signupUsername.trim());
      setLoginPassword("");

      setSignupName("");
      setSignupUsername("");
      setSignupEmail("");
      setSignupPassword("");
      setSignupConfirmPassword("");

      setAuthPage("login");
    } catch (error) {
      console.error("Signup error:", error);
      alert("Backend server is not running!");
    }
  };

  const handleLogin = async () => {
    if (!loginUsername.trim() || !loginPassword) {
      alert("Please enter username and password!");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: loginUsername.trim(),
          password: loginPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Invalid username or password!");
        return;
      }

      localStorage.setItem("predictAI_loggedIn", "true");
      setIsLoggedIn(true);
      setActivePage("dashboard");
      setLoginPassword("");
    } catch (error) {
      console.error("Login error:", error);
      alert("Unable to connect to backend. Please start FastAPI.");
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail.trim()) {
      alert("Please enter your registered email!");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: forgotEmail.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Failed to send OTP!");
        return;
      }

      alert("OTP sent to your registered email!");
      setAuthPage("otp");
    } catch (error) {
      console.error("Forgot password error:", error);
      alert("Unable to connect to backend!");
    }
  };

  const handleResetPassword = async () => {
    if (!otp.trim() || !newPassword) {
      alert("Please enter OTP and new password!");
      return;
    }

    if (!/^\d{6}$/.test(otp.trim())) {
      alert("Please enter a valid 6-digit OTP!");
      return;
    }

    if (newPassword.length < 8) {
      alert("New password must be at least 8 characters!");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          otp: otp.trim(),
          new_password: newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Password reset failed!");
        return;
      }

      alert("Password changed successfully! Please login.");

      setAuthPage("login");
      setLoginUsername("");
      setLoginPassword("");
      setOtp("");
      setNewPassword("");
      setForgotEmail("");
    } catch (error) {
      console.error("Reset password error:", error);
      alert("Unable to connect to backend!");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("predictAI_loggedIn");
    setIsLoggedIn(false);
    setAuthPage("login");
    setLoginPassword("");
  };

  return (
    <>
      {!isLoggedIn ? (
        authPage === "login" ? (
          <div className="auth-page">
            <div className="auth-card">
              <div className="auth-logo">⚙️</div>

              <h1>Welcome to PredictAI</h1>
              <p>AI Powered Predictive Maintenance System</p>

              <div className="auth-form">
                <label>Username</label>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                />

                <label>Password</label>
                <input
                  type="password"
                  placeholder="Enter password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleLogin();
                  }}
                />

                <button className="auth-btn" onClick={handleLogin}>
                  🔐 Login
                </button>

                <button
                  className="text-btn"
                  onClick={() => setAuthPage("forgot")}
                >
                  Forgot Password?
                </button>

                <p className="auth-switch">
                  Don't have an account?
                  <button
                    className="text-btn signup-link"
                    onClick={() => setAuthPage("signup")}
                  >
                    Create Account
                  </button>
                </p>
              </div>
            </div>
          </div>
        ) : authPage === "signup" ? (
          <div className="auth-page">
            <div className="auth-card">
              <div className="auth-logo">⚙️</div>

              <h1>Create Account</h1>
              <p>Join PredictAI</p>

              <div className="auth-form">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                />

                <label>Username</label>
                <input
                  type="text"
                  placeholder="Choose username"
                  value={signupUsername}
                  onChange={(e) => setSignupUsername(e.target.value)}
                />

                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                />

                <label>Password</label>
                <input
                  type="password"
                  placeholder="Create password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                />

                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={signupConfirmPassword}
                  onChange={(e) =>
                    setSignupConfirmPassword(e.target.value)
                  }
                />

                <button className="auth-btn" onClick={handleSignup}>
                  📝 Create Account
                </button>

                <p className="auth-switch">
                  Already have an account?
                  <button
                    className="text-btn signup-link"
                    onClick={() => setAuthPage("login")}
                  >
                    Login
                  </button>
                </p>
              </div>
            </div>
          </div>
        ) : authPage === "forgot" ? (
          <div className="auth-page">
            <div className="auth-card">
              <div className="auth-logo">🔐</div>

              <h1>Forgot Password</h1>
              <p>Enter your registered email address</p>

              <div className="auth-form">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                />

                <button
                  className="auth-btn"
                  onClick={handleForgotPassword}
                >
                  📧 Send OTP
                </button>

                <button
                  className="text-btn"
                  onClick={() => setAuthPage("login")}
                >
                  ← Back to Login
                </button>
              </div>
            </div>
          </div>
        ) : authPage === "otp" ? (
          <div className="auth-page">
            <div className="auth-card">
              <div className="auth-logo">🔐</div>

              <h1>Verify OTP</h1>
              <p>Enter the OTP sent to your email</p>

              <div className="auth-form">
                <label>OTP</label>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, ""))
                  }
                />

                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />

                <button
                  className="auth-btn"
                  onClick={handleResetPassword}
                >
                  🔄 Reset Password
                </button>

                <button
                  className="text-btn"
                  onClick={() => setAuthPage("login")}
                >
                  ← Back to Login
                </button>
              </div>
            </div>
          </div>
        ) : null
      ) : (
        <div className={`app ${darkMode ? "dark-mode" : ""}`}>
          <aside className="sidebar">
            <div className="logo">
              ⚙️ <span>PredictAI</span>
            </div>

            <div className="menu">
              <div
                className={`menu-item ${
                  activePage === "dashboard" ? "active" : ""
                }`}
                onClick={() => setActivePage("dashboard")}
              >
                📊 Dashboard
              </div>

              <div
                className={`menu-item ${
                  activePage === "prediction" ? "active" : ""
                }`}
                onClick={() => setActivePage("prediction")}
              >
                🤖 Prediction
              </div>

              <div
                className={`menu-item ${
                  activePage === "analytics" ? "active" : ""
                }`}
                onClick={() => setActivePage("analytics")}
              >
                📈 Analytics
              </div>

              <div
                className={`menu-item ${
                  activePage === "settings" ? "active" : ""
                }`}
                onClick={() => setActivePage("settings")}
              >
                ⚙️ Settings
              </div>

              <div className="menu-item" onClick={handleLogout}>
                🚪 <span>Logout</span>
              </div>
            </div>

            <div className="sidebar-bottom">
              Predictive Maintenance System
            </div>
          </aside>
                     <main className="main-content">
            {activePage === "dashboard" && (
              <>
                <header className="header">
                  <div>
                    <h1>Machine Health Dashboard</h1>
                    <p>AI Powered Predictive Maintenance System</p>
                  </div>

                  <div className="status">
                    <span className="status-dot"></span>
                    System Online
                  </div>
                </header>

                <section className="stats">
                  <div className="stat-card">
                    <span>🌡️</span>
                    <div>
                      <p>Temperature</p>
                      <h2>{temperature || "--"} °C</h2>
                    </div>
                  </div>

                  <div className="stat-card">
                    <span>📳</span>
                    <div>
                      <p>Vibration</p>
                      <h2>{vibration || "--"}</h2>
                    </div>
                  </div>

                  <div className="stat-card">
                    <span>💨</span>
                    <div>
                      <p>Pressure</p>
                      <h2>{pressure || "--"} PSI</h2>
                    </div>
                  </div>

                  <div className="stat-card">
                    <span>⏱️</span>
                    <div>
                      <p>Operating Hours</p>
                      <h2>{operatingHours || "--"} Hrs</h2>
                    </div>
                  </div>
                </section>

                <section className="dashboard-grid">
                  <div className="card input-card">
                    <h2>Machine Sensor Data</h2>
                    <p className="subtitle">
                      Enter current machine sensor readings
                    </p>

                    <div className="form-grid">
                      <div className="input-group">
                        <label>🌡️ Temperature (°C)</label>
                        <input
                          type="number"
                          placeholder="Enter temperature"
                          value={temperature}
                          onChange={(e) =>
                            setTemperature(e.target.value)
                          }
                        />
                      </div>

                      <div className="input-group">
                        <label>📳 Vibration</label>
                        <input
                          type="number"
                          placeholder="Enter vibration"
                          value={vibration}
                          onChange={(e) =>
                            setVibration(e.target.value)
                          }
                        />
                      </div>

                      <div className="input-group">
                        <label>💨 Pressure (PSI)</label>
                        <input
                          type="number"
                          placeholder="Enter pressure"
                          value={pressure}
                          onChange={(e) =>
                            setPressure(e.target.value)
                          }
                        />
                      </div>

                      <div className="input-group">
                        <label>⏱️ Operating Hours</label>
                        <input
                          type="number"
                          placeholder="Enter operating hours"
                          value={operatingHours}
                          onChange={(e) =>
                            setOperatingHours(e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <button
                      className="predict-btn"
                      onClick={predict}
                      disabled={loading}
                    >
                      {loading
                        ? "Analyzing..."
                        : "🤖 Predict Machine Health"}
                    </button>
                  </div>

                  <div className="card result-card">
                    <h2>AI Prediction Result</h2>
                    <p className="subtitle">
                      Machine health analysis
                    </p>

                    {result === null && (
                      <div className="empty-result">
                        <div className="empty-icon">🤖</div>
                        <p>
                          Enter machine data and run prediction
                        </p>
                      </div>
                    )}

                    {isHealthy && (
                      <div className="result healthy">
                        <div className="result-icon">✓</div>
                        <h2>Machine Healthy</h2>
                        <p>
                          Machine is operating normally.
                          No maintenance required.
                        </p>
                        <div className="badge healthy-badge">
                          ● HEALTHY
                        </div>
                      </div>
                    )}

                    {needsMaintenance && (
                      <div className="result maintenance">
                        <div className="result-icon">!</div>
                        <h2>Maintenance Required</h2>
                        <p>
                          AI detected a potential machine failure
                          risk. Maintenance is recommended.
                        </p>
                        <div className="badge maintenance-badge">
                          ● ATTENTION REQUIRED
                        </div>
                      </div>
                    )}

                    {result === "error" && (
                      <div className="result error">
                        <div className="result-icon">⚠</div>
                        <h2>Prediction Failed</h2>
                        <p>
                          Unable to complete prediction.
                          Please check the FastAPI server.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}

            {activePage === "prediction" && (
              <div className="page-content prediction-page">
                <div className="prediction-page-header">
                  <div>
                    <h1>🤖 Machine Prediction</h1>
                    <p>
                      View the latest AI machine health prediction
                      and insights.
                    </p>
                  </div>

                  <div className="prediction-live-badge">
                    <span></span>
                    AI Ready
                  </div>
                </div>

                {needsMaintenance && (
                  <div className="maintenance-alert">
                    <div className="alert-icon">⚠️</div>
                    <div className="alert-content">
                      <h3>Maintenance Required!</h3>
                      <p>
                        The AI has detected a potential machine
                        health issue. Please inspect the machine.
                      </p>
                    </div>
                  </div>
                )}

                {result === null ? (
                  <div className="prediction-empty-card">
                    <div className="prediction-empty-icon">🤖</div>
                    <h2>No Prediction Available</h2>
                    <p>
                      Go to the Dashboard, enter machine sensor
                      values, and run a prediction.
                    </p>
                    <button
                      className="go-dashboard-btn"
                      onClick={() => setActivePage("dashboard")}
                    >
                      📊 Go to Dashboard
                    </button>
                  </div>
                ) : result === "error" ? (
                  <div className="prediction-empty-card">
                    <div className="prediction-empty-icon">⚠️</div>
                    <h2>Prediction Failed</h2>
                    <p>
                      Please check your backend server and try again.
                    </p>
                    <button
                      className="go-dashboard-btn"
                      onClick={() => setActivePage("dashboard")}
                    >
                      Try Again
                    </button>
                  </div>
                ) : (
                  <div className="prediction-details-grid">
                    <div
                      className={`prediction-main-card ${
                        isHealthy
                          ? "prediction-healthy"
                          : "prediction-warning"
                      }`}
                    >
                      <div className="prediction-card-label">
                        LATEST AI RESULT
                      </div>

                      <div className="prediction-result-icon">
                        {isHealthy ? "✓" : "!"}
                      </div>

                      <h2>
                        {isHealthy
                          ? "Machine Healthy"
                          : "Maintenance Required"}
                      </h2>

                      <p>
                        {isHealthy
                          ? "The machine is currently operating within a healthy condition."
                          : "The AI detected a potential machine failure risk."}
                      </p>

                      <div
                        className={`prediction-status-pill ${
                          isHealthy ? "healthy-pill" : "warning-pill"
                        }`}
                      >
                        ●{" "}
                        {isHealthy
                          ? "HEALTHY"
                          : "ATTENTION REQUIRED"}
                      </div>
                    </div>

                    <div className="prediction-info-card">
                      <h2>📊 Prediction Details</h2>

                      <div className="prediction-detail-row">
                        <span>🌡️ Temperature</span>
                        <strong>{temperature || "--"} °C</strong>
                      </div>

                      <div className="prediction-detail-row">
                        <span>📳 Vibration</span>
                        <strong>{vibration || "--"}</strong>
                      </div>

                      <div className="prediction-detail-row">
                        <span>💨 Pressure</span>
                        <strong>{pressure || "--"} PSI</strong>
                      </div>

                      <div className="prediction-detail-row">
                        <span>⏱️ Operating Hours</span>
                        <strong>{operatingHours || "--"} Hrs</strong>
                      </div>

                      <div className="prediction-detail-row">
                        <span>🕒 Prediction Time</span>
                        <strong>{lastPredictionTime || "--"}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activePage === "analytics" && (
              <div className="page-content">
                <h1>📈 Analytics</h1>
                <p>
                  Machine prediction analytics and system overview.
                </p>

                <div className="card">
                  <h2>Prediction Summary</h2>

                  <div className="summary-grid">
                    <div className="summary-item healthy-summary">
                      <p>Healthy Predictions</p>
                      <h2>{healthyCount}</h2>
                    </div>

                    <div className="summary-item maintenance-summary">
                      <p>Maintenance Required</p>
                      <h2>{maintenanceCount}</h2>
                    </div>

                    <div className="summary-item total-summary">
                      <p>Total Predictions</p>
                      <h2>{history.length}</h2>
                    </div>
                  </div>

                  <div className="card history-card">
                    <div className="history-header">
                      <h2>Prediction History</h2>

                      {history.length > 0 && (
                        <div className="history-actions">
                          <button
                            className="download-btn"
                            onClick={downloadCSV}
                          >
                            ⬇️ Download CSV
                          </button>

                          <button
                            className="clear-history-btn"
                            onClick={clearHistory}
                          >
                            🗑️ Clear History
                          </button>
                        </div>
                      )}
                    </div>

                    {history.length === 0 ? (
                      <p>No predictions made yet.</p>
                    ) : (
                      <table className="history-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Time</th>
                            <th>Temperature</th>
                            <th>Vibration</th>
                            <th>Pressure</th>
                            <th>Operating Hours</th>
                            <th>Prediction</th>
                          </tr>
                        </thead>

                        <tbody>
                          {history.map((item, index) => (
                            <tr key={`${item.time}-${index}`}>
                              <td>{index + 1}</td>
                              <td>{item.time}</td>
                              <td>{item.temperature} °C</td>
                              <td>{item.vibration}</td>
                              <td>{item.pressure} PSI</td>
                              <td>{item.operatingHours} Hrs</td>
                              <td>
                                {Number(item.prediction) === 0
                                  ? "🟢 Healthy"
                                  : "🔴 Maintenance Required"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>

                  <div className="analytics-grid">
                    <div className="analytics-item">
                      <p>📊 Total Predictions</p>
                      <h2>{history.length}</h2>
                    </div>

                    <div className="analytics-item">
                      <p>🟢 Healthy Machines</p>
                      <h2>{healthyCount}</h2>
                    </div>

                    <div className="analytics-item">
                      <p>🔴 Maintenance Required</p>
                      <h2>{maintenanceCount}</h2>
                    </div>

                    <div className="analytics-item">
                      <p>💚 Health Score</p>
                      <h2>{healthPercentage}%</h2>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePage === "settings" && (
              <div className="page-content">
                <h1>⚙️ Settings</h1>
                <p>Manage your PredictAI system settings.</p>

                <div className="card settings-card">
                  <h2>System Settings</h2>

                  <div className="setting-item">
                    <div>
                      <h3>System Status</h3>
                      <p>
                        Predictive Maintenance System is currently online.
                      </p>
                    </div>
                    <span className="online-badge">● Online</span>
                  </div>

                  <div className="setting-item">
                    <div>
                      <h3>Backend Server</h3>
                      <p>FastAPI prediction server connection.</p>
                    </div>
                    <span className="online-badge">● Connected</span>
                  </div>

                  <div className="setting-item">
                    <div>
                      <h3>Dark Mode</h3>
                      <p>Switch the dashboard appearance.</p>
                    </div>

                    <button
                      className="download-btn"
                      onClick={() => setDarkMode((previous) => !previous)}
                    >
                      {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
                    </button>
                  </div>

                  <div className="setting-item danger-setting">
                    <div>
                      <h3>Clear Prediction Data</h3>
                      <p>
                        Remove all saved prediction history from the system.
                      </p>
                    </div>

                    <button
                      className="settings-clear-btn"
                      onClick={clearHistory}
                    >
                      🗑️ Clear All Data
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      )}
    </>
  );
}

export default App;