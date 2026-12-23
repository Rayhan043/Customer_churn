from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import pandas as pd
from app.schema import CustomerData

app = FastAPI(title="Churn Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("app/model/churn_model.pkl")

@app.post("/predict")
def predict(data: CustomerData):
    df = pd.DataFrame([data.dict()])
    prob = model.predict_proba(df)[0][1]
    prediction = "Churn" if prob > 0.5 else "No Churn"
    return {"churn_probability": round(float(prob), 4), "prediction": prediction}
