# Luxe Car Rental — Python Backend

A modern, high-performance, lightweight **FastAPI** backend that acts as a drop-in replacement for the Java Spring Boot core engine. 

---

## 1. Setup & Installation

Make sure you have **Python 3.8+** installed.

### Create virtual environment (recommended)
```bash
python -m venv venv
source venv/bin/activate  # On Linux/macOS
# or
venv\Scripts\activate     # On Windows
```

### Install dependencies
```bash
pip install -r requirements.txt
```

---

## 2. Running the Backend Server

Start the local server with **Uvicorn**:
```bash
uvicorn main:app --reload --port 8080
```

- **Server URL**: `http://localhost:8080`
- **Interactive Swagger Docs**: `http://localhost:8080/docs`
- **Alternative Redoc**: `http://localhost:8080/redoc`

---

## 3. API Endpoints

### `POST /api/pricing/calculate`
Calculates vehicle pricing quote including long-term discounts and GST/tax parameters.

- **Request Body (JSON)**:
  ```json
  {
      "carId": "car-uuid-here",
      "days": 5,
      "basePrice": 3000.0,
      "taxRate": 18.0,
      "insuranceCost": 150.0
  }
  ```

- **Response (JSON)**:
  ```json
  {
      "subtotal": 15000.0,
      "tax": 2700.0,
      "insurance": 750.0,
      "total": 18450.0,
      "currency": "INR",
      "bookingRef": "BK-1716766421000"
  }
  ```

wiros79564@nuitx.com

Here is exactly what the backend does:

Exposes the Pricing Endpoint (POST /api/pricing/calculate): Serves as the central calculation engine for the car rental checkout process.
Validates Rental Requests: Requires carId, days, and basePrice fields from the client, with optional configurations for taxRate and insuranceCost.
Standardizes Subtotal Calculations: Multiplies the daily rate by the number of rental days (basePrice * days).
Applies a 10% Long-Term Discount: Automatically cuts the subtotal by 10% if the customer books the car for more than 7 days.
Computes Taxes & Insurance Tiers:
Applies the custom tax rate (defaulting to 18% GST) onto the subtotal.
Multiplies the selected daily insurance cost (basic, standard, or premium) by the rental days.
Aggregates and Rounds Totals: Merges the subtotal, taxes, and insurance together, rounding the final figures to 2 decimal places in INR (Indian Rupees).
Generates Custom Reference Codes: Creates a unique booking transaction reference using the epoch time in milliseconds (e.g., BK-1771286400000).
Enables Cross-Origin Requests (CORS): Configures rules allowing the React frontend (running on http://localhost:5173) to safely exchange data with it.