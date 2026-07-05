from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from services.stock_service import get_stock_data
from config.database import supabase
from typing import Optional, List
import yfinance as yf

app = FastAPI(title="TradeAI API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Health ────────────────────────────────────────────────────────────────────

@app.get("/")
def health():
    return {"status": "ok", "message": "TradeAI Backend v2.0 Running"}

# ─── Stocks ────────────────────────────────────────────────────────────────────

@app.get("/api/stocks/{ticker}")
def fetch_stock(ticker: str, period: str = "3mo"):
    data = get_stock_data(ticker, period=period)
    if not data:
        raise HTTPException(status_code=404, detail=f"No data for '{ticker}'")
    return data

@app.get("/api/stocks/{ticker}/quick")
def fetch_quick(ticker: str):
    try:
        t = yf.Ticker(ticker)
        hist = t.history(period="2d")
        if hist.empty:
            raise HTTPException(status_code=404, detail="Not found")
        current = float(hist["Close"].iloc[-1])
        prev = float(hist["Close"].iloc[-2]) if len(hist) > 1 else current
        return {
            "ticker": ticker.upper(),
            "price": round(current, 2),
            "change_pct": round(((current - prev) / prev) * 100, 2),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/market/indices")
def market_indices():
    indices = {
        "NIFTY 50": "^NSEI", "SENSEX": "^BSESN",
        "S&P 500": "^GSPC",  "NASDAQ": "^IXIC", "BTC/USD": "BTC-USD",
    }
    results = []
    for name, symbol in indices.items():
        try:
            hist = yf.Ticker(symbol).history(period="2d")
            if hist.empty:
                continue
            cur = float(hist["Close"].iloc[-1])
            prv = float(hist["Close"].iloc[-2]) if len(hist) > 1 else cur
            results.append({
                "name": name, "symbol": symbol,
                "price": round(cur, 2),
                "change_pct": round(((cur - prv) / prv) * 100, 2),
            })
        except Exception:
            continue
    return results

# ─── Future Prediction ─────────────────────────────────────────────────────────

@app.get("/api/stocks/{ticker}/predict")
def predict_stock(ticker: str, days: int = 30):
    """Predict future stock prices using ML regression."""
    from services.prediction_service import predict_future_prices
    try:
        t = yf.Ticker(ticker)
        hist = t.history(period="6mo", interval="1d")
        if hist.empty:
            raise HTTPException(status_code=404, detail=f"No data for {ticker}")
        result = predict_future_prices(hist, days=min(days, 60))
        result["ticker"] = ticker.upper()
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─── AI Analysis ───────────────────────────────────────────────────────────────

class AnalyzeRequest(BaseModel):
    ticker: str
    question: Optional[str] = None

class ChatMessage(BaseModel):
    role: str   # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    stock_context: Optional[dict] = None

@app.post("/api/ai/analyze")
async def ai_analyze(req: AnalyzeRequest):
    """Deep AI analysis with buy/sell strategy using OpenRouter."""
    from services.ai_service import analyze_stock
    data = get_stock_data(req.ticker)
    if not data:
        raise HTTPException(status_code=404, detail="Stock not found")
    analysis = await analyze_stock(data, req.question)
    return {"ticker": req.ticker.upper(), "analysis": analysis, "stock_data": data}

@app.post("/api/ai/chat")
async def ai_chat(req: ChatRequest):
    """General AI trading chat."""
    from services.ai_service import chat_with_ai
    messages = [{"role": m.role, "content": m.content} for m in req.messages]
    reply = await chat_with_ai(messages, req.stock_context)
    return {"reply": reply}

# ─── Watchlist ─────────────────────────────────────────────────────────────────

class WatchlistItem(BaseModel):
    ticker: str
    user_id: str

@app.get("/api/watchlist/{user_id}")
def get_watchlist(user_id: str):
    try:
        res = supabase.table("watchlist").select("*").eq("user_id", user_id).execute()
        return res.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/watchlist")
def add_to_watchlist(item: WatchlistItem):
    try:
        res = supabase.table("watchlist").insert({
            "ticker": item.ticker.upper(), "user_id": item.user_id
        }).execute()
        return res.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/watchlist/{user_id}/{ticker}")
def remove_from_watchlist(user_id: str, ticker: str):
    try:
        supabase.table("watchlist").delete()\
            .eq("user_id", user_id).eq("ticker", ticker.upper()).execute()
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
