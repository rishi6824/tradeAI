import numpy as np
import pandas as pd


def predict_future_prices(hist: pd.DataFrame, days: int = 30) -> dict:
    """Predict future stock prices using polynomial regression + MA blending."""
    close = hist['Close'].values.astype(float)
    n = len(close)

    if n < 20:
        return {"error": "Not enough data"}

    # ── Model 1: Degree-3 polynomial on time index ───────────────────────────
    x = np.arange(n, dtype=float)
    coeffs = np.polyfit(x, close, 3)
    poly = np.poly1d(coeffs)

    fut_x = np.arange(n, n + days, dtype=float)
    poly_preds = poly(fut_x)

    # ── Model 2: Recent linear trend extrapolation ────────────────────────────
    recent = min(20, n // 2)
    slope = (close[-1] - close[-recent]) / recent
    linear_preds = close[-1] + slope * (np.arange(days) + 1)

    # ── Blend (60% poly, 40% linear) ─────────────────────────────────────────
    preds = 0.6 * poly_preds + 0.4 * linear_preds
    preds = np.maximum(preds, close[-1] * 0.4)   # floor at 40% of current

    # ── Confidence intervals from historical residuals ────────────────────────
    residuals = close - poly(x)
    std = np.std(residuals)
    # Uncertainty grows with forecast horizon
    margin = std * (1 + np.arange(days) / days)

    # ── Historical window (last 60 bars) ──────────────────────────────────────
    historical = [
        {"date": str(d)[:10], "price": round(float(p), 2)}
        for d, p in zip(hist.index[-60:], close[-60:])
    ]

    # ── Future dates (business days) ─────────────────────────────────────────
    future_dates = pd.bdate_range(
        start=hist.index[-1] + pd.Timedelta(days=1), periods=days
    )
    predicted = [
        {
            "date": str(fd)[:10],
            "predicted": round(float(p), 2),
            "upper": round(float(p + 2 * m), 2),
            "lower": round(float(max(p - 2 * m, close[-1] * 0.3)), 2),
        }
        for fd, p, m in zip(future_dates, preds, margin)
    ]

    current = float(close[-1])
    target  = float(preds[-1])
    pct     = ((target - current) / current) * 100

    # ── Milestones ─────────────────────────────────────────────────────────────
    milestones = []
    for d in [7, 14, 30]:
        if d <= days:
            p = float(preds[d - 1])
            milestones.append({
                "day": d,
                "price": round(p, 2),
                "pct": round(((p - current) / current) * 100, 2),
            })

    return {
        "historical": historical,
        "predicted": predicted,
        "current_price": round(current, 2),
        "predicted_price": round(target, 2),
        "pct_change": round(pct, 2),
        "upper_bound": round(float(preds[-1] + 3 * std), 2),
        "lower_bound": round(float(max(preds[-1] - 3 * std, current * 0.3)), 2),
        "milestones": milestones,
        "volatility": round(float(std), 2),
        "days": days,
    }
