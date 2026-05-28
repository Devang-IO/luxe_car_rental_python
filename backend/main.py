from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import time

app = FastAPI(
    title="Luxe Car Rental System Backend",
    description="Python FastAPI backend serving identical business logic as the Java Spring Boot core.",
    version="1.0.0"
)

# Enable CORS for frontend integration (matches CrossOrigin in Java)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PricingRequest(BaseModel):
    carId: str = Field(..., description="Unique identifier of the car")
    days: int = Field(..., description="Number of rental days", gt=0)
    basePrice: float = Field(..., description="Daily rental base price in INR", ge=0.0)
    taxRate: Optional[float] = Field(default=18.0, description="Optional GST / tax rate in percentage", ge=0.0)
    insuranceCost: Optional[float] = Field(default=15.0, description="Optional daily insurance premium in INR", ge=0.0)

class PricingResponse(BaseModel):
    subtotal: float
    tax: float
    insurance: float
    total: float
    currency: str
    bookingRef: str

@app.post("/api/pricing/calculate", response_model=PricingResponse)
def calculate_pricing(request: PricingRequest):
    try:
        # Extract fields
        days = request.days
        base_price = request.basePrice
        tax_rate = request.taxRate
        insurance_cost = request.insuranceCost

        # Standard calculation (Matches exact Java Spring Boot logic)
        subtotal = base_price * days
        tax = subtotal * (tax_rate / 100.0)
        insurance = insurance_cost * days

        # Discount logic: 10% discount on subtotal for bookings longer than 7 days
        if days > 7:
            subtotal = subtotal * 0.90

        total = subtotal + tax + insurance

        # Generate custom reference id with standard rounding
        return PricingResponse(
            subtotal=round(subtotal, 2),
            tax=round(tax, 2),
            insurance=round(insurance, 2),
            total=round(total, 2),
            currency="INR",
            bookingRef=f"BK-{int(time.time() * 1000)}"
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Pricing calculation failed: {str(e)}")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "Luxe Car Rental Python Backend",
        "endpoints": ["POST /api/pricing/calculate"]
    }

if __name__ == "__main__":
    import uvicorn
    import sys
    
    port = 8080
    # Allow port override from command line arguments (e.g. python main.py 8081)
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except ValueError:
            pass

    print(f"Starting Luxe Rental Python Backend on port {port}...")
    uvicorn.run("main:app", host="127.0.0.1", port=port, reload=True)

