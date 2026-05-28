# Quick Setup Guide

### 1. Install Requirements
Download and install these if you don't have them:
- **Node.js**: [Download Here](https://nodejs.org/) (Required for frontend)
- **Python 3.8+**: [Download Here](https://www.python.org/) (Required for Python backend)
- **Java JDK 11** & **Maven** (Required *only* if you want to run the Java backend)

---

### 2. Run Backend

You have two fully supported backend options that function identically:

#### Option A: Run Python Backend (Recommended - Fast & Lightweight)
Open a terminal in the `backend-python` folder:
```bash
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8080
```

#### Option B: Run Java Backend (Spring Boot)
Open a terminal in the `backend` folder:
```bash
mvn clean install
mvn spring-boot:run
```

---

### 3. Run Frontend (React)
Open a new terminal in the `frontend` folder:
```bash
npm install
npm run dev
```

**Project URL**: `http://localhost:5173`

