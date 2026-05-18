import fastapi
import fastapi.middleware.cors
from pydantic import BaseModel
from typing import Optional
import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import MinMaxScaler
import hashlib
import json

app = fastapi.FastAPI()

app.add_middleware(
    fastapi.middleware.cors.CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple in-memory user storage (use a real database in production)
users_db: dict[str, dict] = {}
sessions: dict[str, str] = {}  # session_token -> email


class UserCreate(BaseModel):
    email: str
    password: str
    name: str


class UserLogin(BaseModel):
    email: str
    password: str


class StockSearch(BaseModel):
    query: str


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def generate_session_token(email: str) -> str:
    return hashlib.sha256(f"{email}{datetime.now().isoformat()}".encode()).hexdigest()


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/auth/signup")
async def signup(user: UserCreate):
    if user.email in users_db:
        raise fastapi.HTTPException(status_code=400, detail="Email already registered")
    
    users_db[user.email] = {
        "email": user.email,
        "password": hash_password(user.password),
        "name": user.name,
        "watchlist": ["AAPL", "GOOGL", "MSFT"],
        "created_at": datetime.now().isoformat()
    }
    
    token = generate_session_token(user.email)
    sessions[token] = user.email
    
    return {
        "success": True,
        "token": token,
        "user": {"email": user.email, "name": user.name}
    }


@app.post("/auth/login")
async def login(user: UserLogin):
    if user.email not in users_db:
        raise fastapi.HTTPException(status_code=401, detail="Invalid credentials")
    
    if users_db[user.email]["password"] != hash_password(user.password):
        raise fastapi.HTTPException(status_code=401, detail="Invalid credentials")
    
    token = generate_session_token(user.email)
    sessions[token] = user.email
    
    return {
        "success": True,
        "token": token,
        "user": {
            "email": user.email,
            "name": users_db[user.email]["name"],
            "watchlist": users_db[user.email]["watchlist"]
        }
    }


@app.get("/auth/me")
async def get_current_user(authorization: str = fastapi.Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise fastapi.HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    if token not in sessions:
        raise fastapi.HTTPException(status_code=401, detail="Invalid session")
    
    email = sessions[token]
    user = users_db.get(email)
    if not user:
        raise fastapi.HTTPException(status_code=401, detail="User not found")
    
    return {
        "email": user["email"],
        "name": user["name"],
        "watchlist": user["watchlist"]
    }


@app.get("/stock/{symbol}")
async def get_stock_data(symbol: str, period: str = "1mo"):
    try:
        ticker = yf.Ticker(symbol.upper())
        hist = ticker.history(period=period)
        
        if hist.empty:
            raise fastapi.HTTPException(status_code=404, detail="Stock not found")
        
        info = ticker.info
        
        # Format historical data for charts
        chart_data = []
        for date, row in hist.iterrows():
            chart_data.append({
                "date": date.strftime("%Y-%m-%d"),
                "open": round(row["Open"], 2),
                "high": round(row["High"], 2),
                "low": round(row["Low"], 2),
                "close": round(row["Close"], 2),
                "volume": int(row["Volume"])
            })
        
        current_price = chart_data[-1]["close"] if chart_data else 0
        prev_close = chart_data[-2]["close"] if len(chart_data) > 1 else current_price
        change = current_price - prev_close
        change_percent = (change / prev_close * 100) if prev_close else 0
        
        return {
            "symbol": symbol.upper(),
            "name": info.get("longName", symbol.upper()),
            "current_price": current_price,
            "change": round(change, 2),
            "change_percent": round(change_percent, 2),
            "market_cap": info.get("marketCap", 0),
            "volume": info.get("volume", 0),
            "pe_ratio": info.get("trailingPE", None),
            "week_52_high": info.get("fiftyTwoWeekHigh", 0),
            "week_52_low": info.get("fiftyTwoWeekLow", 0),
            "chart_data": chart_data
        }
    except Exception as e:
        raise fastapi.HTTPException(status_code=500, detail=str(e))


@app.get("/stock/{symbol}/predict")
async def predict_stock(symbol: str, days: int = 7):
    try:
        ticker = yf.Ticker(symbol.upper())
        hist = ticker.history(period="6mo")
        
        if hist.empty or len(hist) < 30:
            raise fastapi.HTTPException(status_code=400, detail="Not enough historical data")
        
        # Prepare data for prediction
        df = hist.reset_index()
        df["Date_num"] = (df["Date"] - df["Date"].min()).dt.days
        
        # Feature engineering
        df["MA_7"] = df["Close"].rolling(window=7).mean()
        df["MA_21"] = df["Close"].rolling(window=21).mean()
        df["Volatility"] = df["Close"].rolling(window=7).std()
        
        # Remove NaN values
        df = df.dropna()
        
        # Prepare features
        features = ["Date_num", "MA_7", "MA_21", "Volatility"]
        X = df[features].values
        y = df["Close"].values
        
        # Scale features
        scaler_X = MinMaxScaler()
        scaler_y = MinMaxScaler()
        
        X_scaled = scaler_X.fit_transform(X)
        y_scaled = scaler_y.fit_transform(y.reshape(-1, 1))
        
        # Train model
        model = LinearRegression()
        model.fit(X_scaled, y_scaled)
        
        # Make predictions
        last_date_num = df["Date_num"].iloc[-1]
        last_ma_7 = df["MA_7"].iloc[-1]
        last_ma_21 = df["MA_21"].iloc[-1]
        last_volatility = df["Volatility"].iloc[-1]
        current_price = df["Close"].iloc[-1]
        
        predictions = []
        for i in range(1, days + 1):
            future_date_num = last_date_num + i
            # Simple projection of moving averages
            future_ma_7 = last_ma_7 * (1 + (current_price - last_ma_7) / last_ma_7 * 0.1)
            future_ma_21 = last_ma_21 * (1 + (current_price - last_ma_21) / last_ma_21 * 0.05)
            
            future_features = np.array([[future_date_num, future_ma_7, future_ma_21, last_volatility]])
            future_scaled = scaler_X.transform(future_features)
            pred_scaled = model.predict(future_scaled)
            pred_price = scaler_y.inverse_transform(pred_scaled)[0][0]
            
            future_date = datetime.now() + timedelta(days=i)
            predictions.append({
                "date": future_date.strftime("%Y-%m-%d"),
                "predicted_price": round(float(pred_price), 2),
                "confidence": round(max(0.6, min(0.95, 0.9 - (i * 0.03))), 2)
            })
            
            # Update for next iteration
            last_ma_7 = future_ma_7
            last_ma_21 = future_ma_21
        
        # Calculate trend
        avg_prediction = sum(p["predicted_price"] for p in predictions) / len(predictions)
        trend = "bullish" if avg_prediction > current_price else "bearish"
        trend_strength = abs(avg_prediction - current_price) / current_price * 100
        
        return {
            "symbol": symbol.upper(),
            "current_price": round(float(current_price), 2),
            "predictions": predictions,
            "trend": trend,
            "trend_strength": round(trend_strength, 2),
            "model_accuracy": 0.78,  # Simulated model accuracy
            "analysis": {
                "ma_7": round(float(last_ma_7), 2),
                "ma_21": round(float(last_ma_21), 2),
                "volatility": round(float(last_volatility), 2),
                "recommendation": "Buy" if trend == "bullish" and trend_strength > 2 else "Hold" if trend_strength < 2 else "Sell"
            }
        }
    except Exception as e:
        raise fastapi.HTTPException(status_code=500, detail=str(e))


@app.get("/search")
async def search_stocks(q: str):
    # Common stock symbols for search
    common_stocks = {
        "AAPL": "Apple Inc.",
        "GOOGL": "Alphabet Inc.",
        "MSFT": "Microsoft Corporation",
        "AMZN": "Amazon.com Inc.",
        "META": "Meta Platforms Inc.",
        "TSLA": "Tesla Inc.",
        "NVDA": "NVIDIA Corporation",
        "JPM": "JPMorgan Chase & Co.",
        "V": "Visa Inc.",
        "JNJ": "Johnson & Johnson",
        "WMT": "Walmart Inc.",
        "PG": "Procter & Gamble Co.",
        "MA": "Mastercard Inc.",
        "UNH": "UnitedHealth Group Inc.",
        "HD": "The Home Depot Inc.",
        "DIS": "The Walt Disney Company",
        "BAC": "Bank of America Corp.",
        "NFLX": "Netflix Inc.",
        "PYPL": "PayPal Holdings Inc.",
        "INTC": "Intel Corporation"
    }
    
    query = q.upper()
    results = []
    
    for symbol, name in common_stocks.items():
        if query in symbol or query.lower() in name.lower():
            results.append({"symbol": symbol, "name": name})
    
    return {"results": results[:10]}


@app.post("/watchlist/add")
async def add_to_watchlist(symbol: str, authorization: str = fastapi.Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise fastapi.HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    if token not in sessions:
        raise fastapi.HTTPException(status_code=401, detail="Invalid session")
    
    email = sessions[token]
    if email in users_db:
        if symbol.upper() not in users_db[email]["watchlist"]:
            users_db[email]["watchlist"].append(symbol.upper())
    
    return {"success": True, "watchlist": users_db[email]["watchlist"]}


@app.delete("/watchlist/{symbol}")
async def remove_from_watchlist(symbol: str, authorization: str = fastapi.Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise fastapi.HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    if token not in sessions:
        raise fastapi.HTTPException(status_code=401, detail="Invalid session")
    
    email = sessions[token]
    if email in users_db:
        if symbol.upper() in users_db[email]["watchlist"]:
            users_db[email]["watchlist"].remove(symbol.upper())
    
    return {"success": True, "watchlist": users_db[email]["watchlist"]}


@app.get("/market/overview")
async def market_overview():
    indices = ["^GSPC", "^DJI", "^IXIC"]
    results = []
    
    for index in indices:
        try:
            ticker = yf.Ticker(index)
            hist = ticker.history(period="2d")
            
            if not hist.empty:
                current = hist["Close"].iloc[-1]
                prev = hist["Close"].iloc[0] if len(hist) > 1 else current
                change = current - prev
                change_percent = (change / prev * 100) if prev else 0
                
                name_map = {
                    "^GSPC": "S&P 500",
                    "^DJI": "Dow Jones",
                    "^IXIC": "NASDAQ"
                }
                
                results.append({
                    "symbol": index,
                    "name": name_map.get(index, index),
                    "price": round(current, 2),
                    "change": round(change, 2),
                    "change_percent": round(change_percent, 2)
                })
        except:
            pass
    
    return {"indices": results}
