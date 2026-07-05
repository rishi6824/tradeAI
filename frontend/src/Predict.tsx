import { useState } from 'react';
import {
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { TrendingUp, TrendingDown, Loader, Search, Target,
  AlertCircle, BarChart2, Calendar } from 'lucide-react';
import axios from 'axios';

const API = 'http://localhost:8000';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0f0f0f] border border-white/10 rounded-xl p-3 text-xs shadow-xl">
      <p className="text-brand-muted mb-2 font-medium">{label}</p>
      {payload.map((p: any) => p.value != null && (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </p>
      ))}
    </div>
  );
};

export default function Predict() {
  const [inputTicker, setInputTicker] = useState('');
  const [days, setDays]               = useState(30);
  const [data, setData]               = useState<any>(null);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');

  const generate = async () => {
    if (!inputTicker.trim()) return;
    setLoading(true); setError(''); setData(null);
    try {
      const res = await axios.get(`${API}/api/stocks/${inputTicker.trim().toUpperCase()}/predict?days=${days}`);
      setData(res.data);
    } catch {
      setError(`Could not fetch prediction for "${inputTicker}". Try a valid ticker.`);
    }
    setLoading(false);
  };

  // Merge historical + predicted for chart
  const chartData = data ? [
    ...data.historical.map((h: any) => ({ date: h.date, actual: h.price, type: 'hist' })),
    ...data.predicted.map((p: any) => ({
      date: p.date, predicted: p.predicted,
      upper: p.upper, lower: p.lower, type: 'pred',
    })),
  ] : [];

  const isBull = data && data.pct_change >= 0;

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="pt-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
          <Target className="w-7 h-7 text-brand-blue" /> Future Price Prediction
        </h1>
        <p className="text-brand-muted text-sm mt-1">AI-powered price forecasting using polynomial regression + trend analysis</p>
      </div>

      {/* Controls */}
      <div className="glass-panel p-5 flex flex-col sm:flex-row gap-3">
        <input
          value={inputTicker}
          onChange={e => setInputTicker(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && generate()}
          className="flex-1 bg-[#0f0f0f] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-brand-blue/60 transition-colors"
          placeholder="Enter ticker (e.g. TCS.NS, AAPL, BTC-USD)"
        />
        <select
          value={days}
          onChange={e => setDays(Number(e.target.value))}
          className="bg-[#0f0f0f] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-brand-blue/60 transition-colors"
        >
          <option value={7}>7 Days</option>
          <option value={14}>14 Days</option>
          <option value={30}>30 Days</option>
          <option value={60}>60 Days</option>
        </select>
        <button
          onClick={generate}
          disabled={loading || !inputTicker.trim()}
          className="bg-brand-blue text-black font-bold px-6 py-3 rounded-xl hover:bg-brand-blue-dark transition-all disabled:opacity-50 flex items-center gap-2 text-sm"
        >
          {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          {loading ? 'Predicting…' : 'Predict'}
        </button>
      </div>

      {/* Quick picks */}
      <div className="flex flex-wrap gap-2">
        {['TCS.NS', 'RELIANCE.NS', 'AAPL', 'TSLA', 'BTC-USD', 'INFY.NS', 'MSFT'].map(t => (
          <button key={t} onClick={() => setInputTicker(t)}
            className="px-3 py-1 rounded-lg text-xs border border-white/10 text-brand-muted hover:text-white hover:border-white/30 transition-colors">
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-4 rounded-xl text-sm flex gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
        </div>
      )}

      {loading && (
        <div className="glass-panel p-20 text-center">
          <div className="animate-spin h-10 w-10 border-b-2 border-brand-blue rounded-full mx-auto mb-4" />
          <p className="text-brand-muted">Running prediction model…</p>
        </div>
      )}

      {data && !loading && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Current Price',   value: `₹${data.current_price?.toLocaleString()}`, icon: BarChart2, color: 'text-white' },
              { label: `${data.days}d Forecast`, value: `₹${data.predicted_price?.toLocaleString()}`, icon: Target,
                color: isBull ? 'text-brand-blue' : 'text-red-400' },
              { label: 'Expected Change', value: `${isBull ? '+' : ''}${data.pct_change?.toFixed(2)}%`, icon: isBull ? TrendingUp : TrendingDown,
                color: isBull ? 'text-brand-blue' : 'text-red-400' },
              { label: 'Volatility (σ)',  value: `±${data.volatility?.toLocaleString()}`, icon: AlertCircle, color: 'text-yellow-400' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="glass-panel p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-brand-muted text-xs uppercase tracking-wider">{label}</span>
                  <Icon className={`w-3.5 h-3.5 ${color}`} />
                </div>
                <div className={`text-xl font-bold ${color}`}>{value}</div>
              </div>
            ))}
          </div>

          {/* Milestones */}
          {data.milestones?.length > 0 && (
            <div className="glass-panel p-5">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-blue" /> Price Milestones
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {data.milestones.map((m: any) => (
                  <div key={m.day} className="text-center p-3 bg-white/3 rounded-xl border border-white/5">
                    <p className="text-brand-muted text-xs mb-1">Day {m.day}</p>
                    <p className="text-white font-bold">₹{m.price?.toLocaleString()}</p>
                    <p className={`text-sm font-semibold mt-1 ${m.pct >= 0 ? 'text-brand-blue' : 'text-red-400'}`}>
                      {m.pct >= 0 ? '+' : ''}{m.pct}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main Prediction Chart */}
          <div className="glass-panel p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-brand-blue" />
                {data.ticker} — Historical & {data.days}-Day Forecast
              </h3>
              <div className="flex items-center gap-4 text-xs text-brand-muted">
                <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-brand-blue inline-block" />Actual</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-yellow-400 inline-block border-dashed border-t" />Predicted</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-brand-blue/20 inline-block rounded" />Confidence</span>
              </div>
            </div>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#38bdf8" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                  <XAxis dataKey="date" stroke="#444" tick={{ fill: '#555', fontSize: 9 }}
                    tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis stroke="#444" tick={{ fill: '#555', fontSize: 10 }}
                    tickLine={false} axisLine={false} domain={['auto', 'auto']}
                    tickFormatter={v => v.toLocaleString()} />
                  <Tooltip content={<CustomTooltip />} />
                  {/* Confidence band */}
                  <Area dataKey="upper" fill="url(#confGrad)" stroke="none" name="Upper" />
                  <Area dataKey="lower" fill="#0a0a0a" stroke="none" name="Lower" />
                  {/* Split line between historical and predicted */}
                  <ReferenceLine
                    x={data.historical[data.historical.length - 1]?.date}
                    stroke="#555" strokeDasharray="4 4"
                    label={{ value: 'Today', fill: '#666', fontSize: 9 }}
                  />
                  {/* Historical */}
                  <Line dataKey="actual" stroke="#38bdf8" strokeWidth={2}
                    dot={false} name="Actual" connectNulls={false} />
                  {/* Predicted */}
                  <Line dataKey="predicted" stroke="#facc15" strokeWidth={2}
                    strokeDasharray="6 3" dot={false} name="Predicted" connectNulls={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Confidence range */}
          <div className="glass-panel p-5 border border-yellow-500/10 bg-yellow-500/3">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-400" /> 95% Confidence Range (Day {data.days})
            </h3>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-brand-muted text-xs">Lower Bound</p>
                <p className="text-red-400 font-bold text-lg">₹{data.lower_bound?.toLocaleString()}</p>
              </div>
              <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden mx-4">
                <div className={`h-full rounded-full ${isBull ? 'bg-gradient-to-r from-red-500 via-yellow-400 to-brand-blue' : 'bg-gradient-to-r from-brand-blue via-yellow-400 to-red-500'}`}
                  style={{ width: '100%' }} />
              </div>
              <div className="text-center">
                <p className="text-brand-muted text-xs">Upper Bound</p>
                <p className="text-brand-blue font-bold text-lg">₹{data.upper_bound?.toLocaleString()}</p>
              </div>
            </div>
            <p className="text-brand-muted text-xs mt-3 text-center">
              ⚠ Predictions are based on historical patterns and ML models. Not financial advice.
            </p>
          </div>
        </>
      )}

      {!data && !loading && !error && (
        <div className="glass-panel p-20 text-center">
          <Target className="w-12 h-12 text-brand-blue/30 mx-auto mb-4" />
          <p className="text-white font-semibold mb-2">Enter a Ticker to Predict</p>
          <p className="text-brand-muted text-sm">The model uses 6 months of historical data with polynomial regression to forecast future prices.</p>
        </div>
      )}
    </div>
  );
}
