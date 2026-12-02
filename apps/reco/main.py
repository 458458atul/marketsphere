from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List

app = FastAPI(title="MarketSphere Recommendation & Pricing Service")

# ==========================================
# 1. RECOMMENDATION SERVICE (Assessment 06)
# ==========================================
class RecommendationRequest(BaseModel):
    user_id: str
    past_purchases: List[str]

@app.get("/")
def read_root():
    return {"message": "MarketSphere Python Service is running"}

@app.post("/recommend")
def get_recommendations(request: RecommendationRequest):
    if not request.past_purchases:
        return {
            "recommendations": ["iPhone 15 Pro", "Sony PlayStation 5"],
            "reason": "Based on popular items"
        }
    
    return {
        "recommendations": ["Samsung Galaxy S24"],
        "reason": f"Because you bought {request.past_purchases[0]}"
    }

# ==========================================
# 2. PRICING & COMMISSION ENGINE (Assessment 05)
# ==========================================

class PriceCalculationRequest(BaseModel):
    base_price: float
    quantity: int
    discount_percentage: float = 0.0
    commission_percentage: float = 10.0 # Default 10% marketplace fee

class PriceCalculationResponse(BaseModel):
    base_total: float
    discount_amount: float
    final_customer_price: float
    platform_commission: float
    seller_earnings: float

@app.post("/calculate-price", response_model=PriceCalculationResponse)
def calculate_price(request: PriceCalculationRequest):
    if request.base_price <= 0 or request.quantity <= 0:
        raise HTTPException(status_code=400, detail="Price and quantity must be greater than 0")
    
    if request.discount_percentage < 0 or request.discount_percentage > 100:
        raise HTTPException(status_code=400, detail="Discount must be between 0 and 100")

    # 1. Calculate Base Total
    base_total = request.base_price * request.quantity

    # 2. Apply Discount
    discount_amount = base_total * (request.discount_percentage / 100)
    final_customer_price = base_total - discount_amount

    # 3. Calculate Commission (Based on final price)
    platform_commission = final_customer_price * (request.commission_percentage / 100)

    # 4. Calculate Seller Earnings
    seller_earnings = final_customer_price - platform_commission

    return PriceCalculationResponse(
        base_total=round(base_total, 2),
        discount_amount=round(discount_amount, 2),
        final_customer_price=round(final_customer_price, 2),
        platform_commission=round(platform_commission, 2),
        seller_earnings=round(seller_earnings, 2)
    )

# ==========================================
# 3. BULK PRICE IMPORT (Mock)
# ==========================================
class BulkImportItem(BaseModel):
    sku: str
    new_price: float

@app.post("/bulk-import")
def bulk_import_prices(items: List[BulkImportItem]):
    # In a real app, this would update the PostgreSQL database
    # For this assessment, we simulate deterministic processing
    
    processed_count = len(items)
    total_value = sum(item.new_price for item in items)
    
    return {
        "message": "Bulk import processed successfully",
        "processed_items": processed_count,
        "total_new_price_value": round(total_value, 2)
    }