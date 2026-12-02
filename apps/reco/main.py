from fastapi import FastAPI
from pydantic import BaseModel
from typing import List

app = FastAPI(title="MarketSphere Recommendation Service")

class RecommendationRequest(BaseModel):
    user_id: str
    past_purchases: List[str]

@app.get("/")
def read_root():
    return {"message": "Recommendation Service is running"}

@app.post("/recommend")
def get_recommendations(request: RecommendationRequest):
    # Dummy logic: If user bought nothing, show popular items.
    # If user bought something, recommend similar items (mocked).
    
    if not request.past_purchases:
        return {
            "recommendations": ["iPhone 15 Pro", "Sony PlayStation 5"],
            "reason": "Based on popular items"
        }
    
    return {
        "recommendations": ["Samsung Galaxy S24"],
        "reason": f"Because you bought {request.past_purchases[0]}"
    }