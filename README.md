# 📉 Customer Churn Prediction

An end-to-end machine learning project that predicts whether a telecom customer is likely to churn, based on their profile, services, and billing information — served through a production-ready **FastAPI** REST API.

---

## 📌 Overview

- Trained a churn classification model on the **Telco Customer Churn** dataset (`notebooks/Telco_chunk.ipynb`)
- Wrapped the trained model in a **FastAPI** service with request validation (Pydantic)
- Packaged with **Docker** for easy deployment

---

## 📂 Project Structure

```
customer-churn-prediction/
├── data/
│   └── Telco-Customer-Churn.csv     # Raw dataset
├── notebooks/
│   └── Telco_chunk.ipynb            # EDA + model training notebook
├── churn-api/
│   ├── app/
│   │   ├── main.py                  # FastAPI app & /predict endpoint
│   │   ├── schema.py                # Pydantic request schema
│   │   └── model/churn_model.pkl    # Trained model
│   ├── Dockerfile
│   ├── requirements.txt
│   └── README.md                    # API-specific documentation
└── README.md
```

---

## 🛠️ Tech Stack

Python, Pandas, Scikit-learn, FastAPI, Uvicorn, Pydantic, Docker

---

## 🚀 Running the API

```bash
cd churn-api
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Or with Docker:
```bash
cd churn-api
docker build -t churn-api .
docker run -p 8000:8000 churn-api
```

API docs available at `http://localhost:8000/docs`.

Full API request/response examples are documented in [`churn-api/README.md`](churn-api/README.md).

---

## 🧪 Model Training

See `notebooks/Telco_chunk.ipynb` for the full data exploration, preprocessing, and model training pipeline used to produce `churn_model.pkl`.

---

## 👤 Author

**Rayhan Chowdhury**
GitHub: [@Rayhan043](https://github.com/Rayhan043)
