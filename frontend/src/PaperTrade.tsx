import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Plus, Trash2, DollarSign,
  BarChart2, RefreshCw, ShoppingCart } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API = 'http://localhost:8000';
const LS_KEY = 'tradeai_paper_portfolio';

interface Position {
  ticker: string;
  shares: number;
  avgPrice: number;
  buyDate: string;
  currentPrice?: number;
  changePct?: number;
}

interface Portfolio {
  cash: number;
  positions: Position[];
}

const DEFAULT_PORTFOLIO: Portfolio = { cash: 100000, positions: [] };

function loadPortfolio(): Portfolio {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null') || DEFAULT_PORTFOLIO; }
  catch { return DEFAULT_PORTFOLIO; }
}
function savePortfolio(p: Portfolio) { localStorage.setItem(LS_KEY, JSON.stringify(p)); }

export default function PaperTrade() {
  const [portfolio, setPortfolio] = useState<Portfolio>(loadPortfolio);
  const [ticker, setTicker]       = useState('');
  const [shares, setShares]       = useState(1);
  const [action, setAction]       = useState<'buy' | 'sell'>('buy');
  const [liveData, setLiveData]   = useState<Record<string, { price: number; changePct: number }>>({});
  const [executing, setExecuting] = useState(false);
  const [msg, setMsg]             = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const refreshPrices = async () => {
    if (!portfolio.positions.length) return;
    setRefreshing(true);
    const results: Record<string, { price: number; changePct: number }> = {};
    await Promise.allSettled(
      portfolio.positions.map(async pos => {
        try {
          const r = await axios.get(`${API}/api/stocks/${pos.ticker}/quick`);
          results[pos.ticker] = { price: r.data.price, changePct: r.data.change_pct };
        } catch { /* skip */ }
      })
    );
    setLiveData(results);
    setRefreshing(false);
  };

  useEffect(() => { refreshPrices(); }, [portfolio.positions.length]);

  const execute = async () => {
    if (!ticker.trim() || shares < 1) return;
    setExecuting(true); setMsg('');
    try {
      const t = ticker.trim().toUpperCase();
      const r = await axios.get(`${API}/api/stocks/${t}/quick`);
      const price: number = r.data.price;
      const cost = price * shares;

      if (action === 'buy') {
        if (cost > portfolio.cash) { setMsg('❌ Insufficient cash!'); setExecuting(false); return; }
        const existing = portfolio.positions.find(p => p.ticker === t);
        let positions: Position[];
        if (existing) {
          positions = portfolio.positions.map(p =>
            p.ticker === t
              ? { ...p, avgPrice: (p.avgPrice * p.shares + price * shares) / (p.shares + shares), shares: p.shares + shares }
              : p
          );
        } else {
          positions = [...portfolio.positions, { ticker: t, shares, avgPrice: price, buyDate: new Date().toISOString().slice(0, 10) }];
        }
        const updated = { cash: portfolio.cash - cost, positions };
        setPortfolio(updated); savePortfolio(updated);
        setLiveData(prev => ({ ...prev, [t]: { price, changePct: r.data.change_pct } }));
        setMsg(`✅ Bought ${shares} × ${t} @ ₹${price} | Total: ₹${cost.toLocaleString()}`);
      } else {
        const existing = portfolio.positions.find(p => p.ticker === t);
        if (!existing || existing.shares < shares) { setMsg('❌ Not enough shares to sell.'); setExecuting(false); return; }
        const proceeds = price * shares;
        let positions: Position[];
        if (existing.shares === shares) {
          positions = portfolio.positions.filter(p => p.ticker !== t);
        } else {
          positions = portfolio.positions.map(p => p.ticker === t ? { ...p, shares: p.shares - shares } : p);
        }
        const updated = { cash: portfolio.cash + proceeds, positions };
        setPortfolio(updated); savePortfolio(updated);
        setMsg(`✅ Sold ${shares} × ${t} @ ₹${price} | Received: ₹${proceeds.toLocaleString()}`);
      }
    } catch { setMsg('❌ Could not fetch price. Check ticker.'); }
    setExecuting(false);
    setTicker(''); setShares(1);
  };

  const closePosition = (t: string) => {
    const updated = { ...portfolio, positions: portfolio.positions.filter(p => p.ticker !== t) };
    setPortfolio(updated); savePortfolio(updated);
    const next = { ...liveData }; delete next[t]; setLiveData(next);
  };

  const resetPortfolio = () => { setPortfolio(DEFAULT_PORTFOLIO); savePortfolio(DEFAULT_PORTFOLIO); setLiveData({}); };

  // Compute totals
  const positionValue = portfolio.positions.reduce((sum, pos) => {
    const live = liveData[pos.ticker]?.price ?? pos.avgPrice;
    return sum + live * pos.shares;
  }, 0);
  const totalValue = portfolio.cash + positionValue;
  const totalPnL = totalValue - 100000;
  const pnlPct = (totalPnL / 100000) * 100;

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <ShoppingCart className="w-7 h-7 text-brand-blue" /> Paper Trading
          </h1>
          <p className="text-brand-muted text-sm mt-1">Practice trading with ₹1,00,000 virtual cash — no real money</p>
        </div>
        <div className="flex gap-2">
          <button onClick={refreshPrices} disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 border border-white/10 text-brand-muted hover:text-white rounded-xl text-sm transition-colors">
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button onClick={resetPortfolio}
            className="flex items-center gap-1.5 px-3 py-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-xl text-sm transition-colors">
            Reset
          </button>
        </div>
      </div>

      {/* Portfolio summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Portfolio Value', value: `₹${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: 'text-white', icon: DollarSign },
          { label: 'Cash Available', value: `₹${portfolio.cash.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: 'text-white', icon: DollarSign },
          { label: 'Invested Value', value: `₹${positionValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: 'text-white', icon: BarChart2 },
          { label: 'Total P&L', value: `${totalPnL >= 0 ? '+' : ''}₹${totalPnL.toLocaleString(undefined, { maximumFractionDigits: 0 })} (${pnlPct.toFixed(2)}%)`,
            color: totalPnL >= 0 ? 'text-brand-blue' : 'text-red-400', icon: totalPnL >= 0 ? TrendingUp : TrendingDown },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="glass-panel p-4">
            <div className="flex justify-between mb-2">
              <span className="text-brand-muted text-xs uppercase tracking-wider">{label}</span>
              <Icon className={`w-3.5 h-3.5 ${color}`} />
            </div>
            <div className={`text-lg font-bold ${color}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* Trade Executor */}
      <div className="glass-panel p-5">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-brand-blue" /> Execute Trade
        </h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex rounded-xl overflow-hidden border border-white/10">
            <button onClick={() => setAction('buy')}
              className={`px-5 py-2.5 text-sm font-bold transition-colors ${action === 'buy' ? 'bg-brand-blue text-black' : 'text-brand-muted hover:text-white'}`}>
              BUY
            </button>
            <button onClick={() => setAction('sell')}
              className={`px-5 py-2.5 text-sm font-bold transition-colors ${action === 'sell' ? 'bg-red-500 text-white' : 'text-brand-muted hover:text-white'}`}>
              SELL
            </button>
          </div>
          <input
            value={ticker} onChange={e => setTicker(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && execute()}
            className="flex-1 bg-[#0f0f0f] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-blue/60"
            placeholder="Ticker (e.g. TCS.NS)" />
          <input
            type="number" min={1} value={shares} onChange={e => setShares(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-28 bg-[#0f0f0f] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-blue/60" />
          <button onClick={execute} disabled={executing || !ticker.trim()}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all disabled:opacity-50 ${action === 'buy' ? 'bg-brand-blue text-black hover:bg-brand-blue-dark' : 'bg-red-500 text-white hover:bg-red-600'}`}>
            {executing ? '…' : action === 'buy' ? 'Buy' : 'Sell'}
          </button>
        </div>
        {msg && (
          <p className={`mt-3 text-sm font-medium ${msg.startsWith('✅') ? 'text-emerald-400' : 'text-red-400'}`}>{msg}</p>
        )}
      </div>

      {/* Positions */}
      <div className="glass-panel overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="text-white font-semibold">Open Positions ({portfolio.positions.length})</h3>
        </div>
        {portfolio.positions.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingCart className="w-10 h-10 text-brand-muted/30 mx-auto mb-3" />
            <p className="text-brand-muted text-sm">No open positions. Use the form above to place a trade.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-brand-muted text-xs">
                <th className="text-left px-5 py-3">Ticker</th>
                <th className="text-right px-5 py-3">Shares</th>
                <th className="text-right px-5 py-3">Avg Buy</th>
                <th className="text-right px-5 py-3">Live</th>
                <th className="text-right px-5 py-3">P&L</th>
                <th className="text-right px-5 py-3">Value</th>
                <th className="text-right px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {portfolio.positions.map(pos => {
                const live = liveData[pos.ticker]?.price ?? pos.avgPrice;
                const pnl = (live - pos.avgPrice) * pos.shares;
                const pnlPct = ((live - pos.avgPrice) / pos.avgPrice) * 100;
                const val = live * pos.shares;
                const up = pnl >= 0;
                return (
                  <tr key={pos.ticker} className="border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center text-xs font-bold text-brand-blue">
                          {pos.ticker.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white font-semibold">{pos.ticker}</p>
                          <p className="text-brand-muted text-xs">{pos.buyDate}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right text-white">{pos.shares}</td>
                    <td className="px-5 py-4 text-right text-brand-muted">₹{pos.avgPrice.toLocaleString()}</td>
                    <td className="px-5 py-4 text-right text-white font-semibold">₹{live.toLocaleString()}</td>
                    <td className={`px-5 py-4 text-right font-bold ${up ? 'text-brand-blue' : 'text-red-400'}`}>
                      {up ? '+' : ''}₹{pnl.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      <span className="text-xs ml-1">({up ? '+' : ''}{pnlPct.toFixed(2)}%)</span>
                    </td>
                    <td className="px-5 py-4 text-right text-white">₹{val.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link to={`/dashboard?ticker=${pos.ticker}`}
                          className="text-xs px-2 py-1 border border-brand-blue/40 text-brand-blue rounded-lg hover:bg-brand-blue/10 transition-colors">
                          Analyze
                        </Link>
                        <button onClick={() => closePosition(pos.ticker)}
                          className="p-1.5 text-brand-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
