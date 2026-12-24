import pandas as pd
import numpy as np

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib


# 1. Create sample machine data
np.random.seed(42)

data = {
    "temperature": np.random.uniform(50, 100, 500),
    "vibration": np.random.uniform(1, 10, 500),
    "pressure": np.random.uniform(30, 60, 500),
    "operating_hours": np.random.uniform(1000, 10000, 500)
}

df = pd.DataFrame(data)


# 2. Create failure condition
df["failure"] = (
    (df["temperature"] > 80) &
    (df["vibration"] > 6) &
    (df["operating_hours"] > 6000)
).astype(int)


# 3. Separate input and output
X = df[
    ["temperature", "vibration", "pressure", "operating_hours"]
]

y = df["failure"]


# 4. Split data
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)


# 5. Create ML model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)


# 6. Train model
model.fit(X_train, y_train)


# 7. Test model
predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("Model Accuracy:", accuracy)


# 8. Save trained model
joblib.dump(model, "model.pkl")

print("Model saved successfully!")