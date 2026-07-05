import re
import asyncio
import requests
from typing import Optional

import os
OPENROUTER_KEY = os.environ.get("OPENROUTER_API_KEY", "your-api-key-here")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL = "deepseek/deepseek-r1-distill-llama-70b"

SYSTEM_PROMPT = """You are TradeAI's elite quantitative analyst. You provide concise, actionable trading insights.

When analyzing stocks, structure your response EXACTLY as:

**SIGNAL:** BUY / SELL / HOLD / STRONG BUY / STRONG SELL
**Entry Price:** (current level or specific price)
**Stop Loss:** (price and % below entry)
**Target 1:** (5-10 day target + % gain)
**Target 2:** (30-60 day target + % gain)
**Risk:Reward:** (ratio like 1:3)
**Risk Level:** Low / Medium / High
**Strategy:** Day Trade / Swing Trade / Long-Term

**Why this signal:**
- (3-5 specific technical reasons using RSI, MACD, SMA, volume)

**Key Risks:**
- (2-3 risks to watch)

Be precise, data-driven, and concise. Use actual price numbers from the data provided."""


def _clean(text: str) -> str:
    """Remove deepseek thinking tags."""
    return re.sub(r'<think>.*?</think>', '', text, flags=re.DOTALL).strip()


def _call_api(messages: list, max_tokens: int = 1200) -> str:
    """Synchronous OpenRouter call."""
    try:
        resp = requests.post(
            OPENROUTER_URL,
            headers={
                "Authorization": f"Bearer {OPENROUTER_KEY}",
                "HTTP-Referer": "https://tradeai.app",
                "X-Title": "TradeAI",
                "Content-Type": "application/json",
            },
            json={
                "model": MODEL,
                "messages": messages,
                "max_tokens": max_tokens,
                "temperature": 0.25,
            },
            timeout=40,
        )
        data = resp.json()
        if "choices" in data:
            return _clean(data["choices"][0]["message"]["content"])
        err = data.get("error", {}).get("message", str(data))
        return f"❌ API Error: {err}"
    except requests.Timeout:
        return "❌ Request timed out. Please try again."
    except Exception as e:
        return f"❌ Error: {str(e)}"


async def analyze_stock(stock_data: dict, question: Optional[str] = None) -> str:
    """Deep AI analysis of a stock with buy/sell strategy."""
    ctx = (
        f"Ticker: {stock_data.get('ticker')} | Name: {stock_data.get('name')} | Sector: {stock_data.get('sector')}\n"
        f"Price: {stock_data.get('current_price')} | Change: {stock_data.get('change_pct', 0):.2f}%\n"
        f"RSI(14): {stock_data.get('rsi')} | Volume: {stock_data.get('volume', 0):,}\n"
        f"SMA20: {stock_data.get('sma_20')} | SMA50: {stock_data.get('sma_50')}\n"
        f"ML Signal: {stock_data.get('ai_prediction', {}).get('action')} "
        f"({stock_data.get('ai_prediction', {}).get('confidence')}% conf)\n"
        f"Support: {stock_data.get('ai_prediction', {}).get('support')} | "
        f"Resistance: {stock_data.get('ai_prediction', {}).get('resistance')}"
    )
    prompt = question or "Give a complete trading analysis with buy/sell strategy and risk management."
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": f"Stock Data:\n{ctx}\n\nQuestion: {prompt}"},
    ]
    return await asyncio.to_thread(_call_api, messages)


async def chat_with_ai(conversation: list, stock_ctx: Optional[dict] = None) -> str:
    """General AI trading chat."""
    system = SYSTEM_PROMPT
    if stock_ctx:
        system += (
            f"\n\nActive stock context: {stock_ctx.get('ticker')} "
            f"@ {stock_ctx.get('current_price')}, RSI: {stock_ctx.get('rsi')}, "
            f"Signal: {stock_ctx.get('ai_prediction', {}).get('action')}"
        )
    messages = [{"role": "system", "content": system}] + conversation
    return await asyncio.to_thread(_call_api, messages)
