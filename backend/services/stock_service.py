import yfinance as yf
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler


def calculate_rsi(data: pd.Series, window: int = 14) -> pd.Series:
    delta = data.diff()
    gain = delta.where(delta > 0, 0).fillna(0)
    loss = (-delta.where(delta < 0, 0)).fillna(0)
    avg_gain = gain.ewm(com=window - 1, min_periods=window).mean()
    avg_loss = loss.ewm(com=window - 1, min_periods=window).mean()
    rs = avg_gain / avg_loss
    return 100 - (100 / (1 + rs))


def calculate_macd(data: pd.Series):
    ema12 = data.ewm(span=12, adjust=False).mean()
    ema26 = data.ewm(span=26, adjust=False).mean()
    macd = ema12 - ema26
    signal = macd.ewm(span=9, adjust=False).mean()
    return macd, signal


def calculate_bollinger(data: pd.Series, window: int = 20):
    sma = data.rolling(window).mean()
    std = data.rolling(window).std()
    upper = sma + (std * 2)
    lower = sma - (std * 2)
    return upper, sma, lower


def ai_predict(hist: pd.DataFrame):
    """Simple ML-based buy/sell signal using Random Forest."""
    df = hist.copy()
    df['RSI'] = calculate_rsi(df['Close'])
    df['MACD'], df['Signal'] = calculate_macd(df['Close'])
    df['BB_Upper'], df['BB_Mid'], df['BB_Lower'] = calculate_bollinger(df['Close'])
    df['SMA_20'] = df['Close'].rolling(20).mean()
    df['SMA_50'] = df['Close'].rolling(50).mean()
    df['Return'] = df['Close'].pct_change()
    df['Target'] = (df['Close'].shift(-1) > df['Close']).astype(int)
    df.dropna(inplace=True)

    if len(df) < 30:
        return "Neutral", 60

    features = ['RSI', 'MACD', 'Signal', 'Return']
    X = df[features].values
    y = df['Target'].values

    X_train, X_test = X[:-5], X[-5:]
    y_train = y[:-5]

    scaler = StandardScaler()
    X_train = scaler.fit_transform(X_train)
    X_test = scaler.transform(X_test)

    model = RandomForestClassifier(n_estimators=50, random_state=42)
    model.fit(X_train, y_train)

    proba = model.predict_proba(X_test[-1].reshape(1, -1))[0]
    confidence = int(max(proba) * 100)
    prediction = "Bullish" if proba[1] > 0.5 else "Bearish"
    return prediction, confidence


def get_stock_data(ticker: str, period: str = "3mo", interval: str = "1d"):
    stock = yf.Ticker(ticker)
    hist = stock.history(period=period, interval=interval)
    info = {}
    try:
        info = stock.info
    except Exception:
        pass

    if hist.empty:
        return None

    # Calculate indicators
    hist['RSI'] = calculate_rsi(hist['Close'])
    hist['MACD'], hist['MACD_Signal'] = calculate_macd(hist['Close'])
    hist['BB_Upper'], hist['BB_Mid'], hist['BB_Lower'] = calculate_bollinger(hist['Close'])
    hist['SMA_20'] = hist['Close'].rolling(20).mean()
    hist['SMA_50'] = hist['Close'].rolling(50).mean()

    # Format history for chart
    formatted = []
    for date, row in hist.iterrows():
        def safe(v): return round(float(v), 2) if not pd.isna(v) else None
        formatted.append({
            "time": str(date)[:10],
            "price": safe(row['Close']),
            "open": safe(row['Open']),
            "high": safe(row['High']),
            "low": safe(row['Low']),
            "volume": int(row['Volume']) if not pd.isna(row['Volume']) else 0,
            "rsi": safe(row['RSI']),
            "macd": safe(row['MACD']),
            "macd_signal": safe(row['MACD_Signal']),
            "bb_upper": safe(row['BB_Upper']),
            "bb_lower": safe(row['BB_Lower']),
            "sma20": safe(row['SMA_20']),
            "sma50": safe(row['SMA_50']),
        })

    latest = hist.iloc[-1]
    prev = hist.iloc[-2] if len(hist) > 1 else hist.iloc[-1]

    current_price = float(latest['Close'])
    prev_price = float(prev['Close'])
    change_pct = ((current_price - prev_price) / prev_price) * 100

    # AI Prediction
    sentiment, confidence = ai_predict(hist)

    rsi_val = float(latest['RSI']) if not pd.isna(latest['RSI']) else 50.0
    if rsi_val < 30:
        action = "STRONG BUY"
    elif rsi_val < 45:
        action = "BUY"
    elif rsi_val > 70:
        action = "STRONG SELL"
    elif rsi_val > 55:
        action = "SELL"
    else:
        action = "HOLD"

    return {
        "ticker": ticker.upper(),
        "name": info.get("longName", ticker),
        "sector": info.get("sector", "N/A"),
        "history": formatted[-60:],  # Last 60 candles
        "current_price": round(current_price, 2),
        "change_pct": round(change_pct, 2),
        "rsi": round(rsi_val, 2),
        "sma_20": round(float(latest['SMA_20']), 2) if not pd.isna(latest['SMA_20']) else None,
        "sma_50": round(float(latest['SMA_50']), 2) if not pd.isna(latest['SMA_50']) else None,
        "volume": int(latest['Volume']),
        "ai_prediction": {
            "sentiment": sentiment,
            "confidence": confidence,
            "action": action,
            "target_price": round(current_price * (1.07 if sentiment == "Bullish" else 0.93), 2),
            "support": round(current_price * 0.93, 2),
            "resistance": round(current_price * 1.07, 2),
        }
    }
