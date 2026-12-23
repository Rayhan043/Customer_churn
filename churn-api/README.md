# Churn Prediction API

A machine learning REST API for predicting customer churn using FastAPI and scikit-learn. This service provides real-time predictions on whether a customer is likely to churn based on their profile and usage patterns.

## Features

- **Fast Predictions**: Real-time churn probability predictions via REST API
- **Comprehensive Customer Features**: Analyzes 19 customer attributes including tenure, services, and billing information
- **Probabilistic Output**: Returns both probability score (0-1) and binary prediction
- **Docker Ready**: Pre-configured Docker container for easy deployment
- **Type-Safe**: Built with Pydantic for data validation and schema documentation

## Project Structure

```
churn-api/
├── app/
│   ├── main.py              # FastAPI application and endpoints
│   ├── schema.py            # Pydantic models for request/response validation
│   └── model/
│       └── churn_model.pkl  # Pre-trained scikit-learn model
├── Dockerfile               # Docker configuration
├── requirements.txt         # Python dependencies
└── README.md               # This file
```

## Requirements

- Python 3.11+
- FastAPI
- Uvicorn
- scikit-learn 1.6.1
- Pandas
- Joblib

## Installation

### Local Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd churn-api
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the server:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

### Docker Setup

1. Build the Docker image:
```bash
docker build -t churn-api .
```

2. Run the container:
```bash
docker run -p 8000:8000 churn-api
```

## API Endpoints

### Health Check
```
GET /docs
```
Access the interactive Swagger UI documentation.

### Predict Churn
```
POST /predict
```

**Request Body:**
```json
{
  "gender": "Male",
  "SeniorCitizen": 0,
  "Partner": "Yes",
  "Dependents": "No",
  "tenure": 12,
  "PhoneService": "Yes",
  "MultipleLines": "No",
  "InternetService": "Fiber optic",
  "OnlineSecurity": "Yes",
  "OnlineBackup": "No",
  "DeviceProtection": "No",
  "TechSupport": "Yes",
  "StreamingTV": "No",
  "StreamingMovies": "No",
  "Contract": "Month-to-month",
  "PaperlessBilling": "Yes",
  "PaymentMethod": "Electronic check",
  "MonthlyCharges": 65.5,
  "TotalCharges": 786.0
}
```

**Response:**
```json
{
  "churn_probability": 0.3245,
  "prediction": "No Churn"
}
```

## Model Details

The API uses a pre-trained scikit-learn model (`churn_model.pkl`) that predicts customer churn probability based on 19 customer features. The model outputs:

- **churn_probability**: Float between 0 and 1 representing the likelihood of churn
- **prediction**: Binary classification ("Churn" if probability > 0.5, "No Churn" otherwise)

## Usage Examples

### Using cURL
```bash
curl -X POST "http://localhost:8000/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "gender": "Female",
    "SeniorCitizen": 0,
    "Partner": "Yes",
    "Dependents": "Yes",
    "tenure": 24,
    "PhoneService": "Yes",
    "MultipleLines": "Yes",
    "InternetService": "DSL",
    "OnlineSecurity": "Yes",
    "OnlineBackup": "Yes",
    "DeviceProtection": "Yes",
    "TechSupport": "Yes",
    "StreamingTV": "Yes",
    "StreamingMovies": "Yes",
    "Contract": "Two year",
    "PaperlessBilling": "No",
    "PaymentMethod": "Bank transfer (automatic)",
    "MonthlyCharges": 85.0,
    "TotalCharges": 2040.0
  }'
```

### Using Python
```python
import requests

customer_data = {
    "gender": "Male",
    "SeniorCitizen": 0,
    "Partner": "No",
    "Dependents": "No",
    "tenure": 2,
    "PhoneService": "No",
    "MultipleLines": "No phone service",
    "InternetService": "Fiber optic",
    "OnlineSecurity": "No",
    "OnlineBackup": "No",
    "DeviceProtection": "No",
    "TechSupport": "No",
    "StreamingTV": "No",
    "StreamingMovies": "No",
    "Contract": "Month-to-month",
    "PaperlessBilling": "Yes",
    "PaymentMethod": "Electronic check",
    "MonthlyCharges": 70.0,
    "TotalCharges": 140.0
}

response = requests.post("http://localhost:8000/predict", json=customer_data)
print(response.json())
```

## Configuration

The API server can be customized by modifying the command in `Dockerfile` or when running locally:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## Development

To extend the API:

1. **Add new models**: Place additional `.pkl` files in the `app/model/` directory
2. **Create new endpoints**: Add routes to `app/main.py`
3. **Update schemas**: Modify customer features in `app/schema.py`

## Deployment

### Production Deployment

For production environments, consider:
- Running behind a reverse proxy (Nginx, Caddy)
- Using a process manager (Gunicorn with Uvicorn workers)
- Implementing authentication/API keys
- Setting up monitoring and logging

Example with Gunicorn:
```bash
gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature suggestions.

## License

[Specify your license here - e.g., MIT, Apache 2.0, etc.]

## Support

For issues, questions, or feedback, please open an issue on the repository.

---

**Built with FastAPI & scikit-learn** | Machine Learning for Customer Retention
