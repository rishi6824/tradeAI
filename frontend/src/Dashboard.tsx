import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { Activity, AlertCircle, Zap, TrendingUp, TrendingDown, Star, RefreshCw } from 'lucide-react';
import axios from 'axios';

const POPULAR_TICKERS = ['TCS.NS','RELIANCE.NS','INFY.NS','HDFCBANK.NS','BTC-USD','AAPL','TSLA','NIFTY50.NS'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f0f0f] border border-white/10 rounded-lg p-3 text-xs shadow-xl">
        <p className="text-brand-muted mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }} className="font-semibold">
            {p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const urlTicker = searchParams.get('ticker');

  const [ticker, setTicker] = useState(urlTicker || 'TCS.NS');
  const [inputTicker, setInputTicker] = useState(urlTicker || 'TCS.NS');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'price'|'rsi'|'macd'>('price');

  const fetchData = async (t?: string) => {
    const target = t || ticker;
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`http://localhost:8000/api/stocks/${target}`);
      setData(response.data);
      setTicker(target);
    } catch {
      setError(`Could not fetch data for "${target}". Check the ticker symbol.`);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (urlTicker) {
      setTicker(urlTicker);
      setInputTicker(urlTicker);
      fetchData(urlTicker);
    } else {
      fetchData();
    }
  }, [urlTicker]);

  const price = data?.current_price;
  const changePct = data?.change_pct ?? 0;
  const isUp = changePct >= 0;

  return (
    <div className="space-y-5 px-4 sm:px-6 lg:px-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Market Dashboard</h1>
          <p className="text-brand-muted text-sm mt-1">AI-powered analysis & predictions</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            value={inputTicker}
            onChange={e => setInputTicker(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && fetchData(inputTicker)}
            className="flex-1 sm:w-36 bg-[#0f0f0f] border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-blue/60 transition-colors"
            placeholder="e.g. RELIANCE.NS"
          />
          <button
            onClick={() => fetchData(inputTicker)}
            disabled={loading}
            className="bg-brand-blue text-black font-bold px-5 py-2.5 rounded-lg hover:bg-brand-blue-dark transition-colors text-sm disabled:opacity-60 flex items-center gap-2"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
            Analyze
          </button>
        </div>
      </div>

      {/* Quick Tickers */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {POPULAR_TICKERS.map(t => (
          <button
            key={t}
            onClick={() => { setInputTicker(t); fetchData(t); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border ${
              ticker === t
                ? 'bg-brand-blue/20 border-brand-blue text-brand-blue'
                : 'border-white/10 text-brand-muted hover:text-white hover:border-white/30'
            }`}
          >
            {t.replace('.NS','').replace('-USD','')}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Stats Row */}
      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Price */}
            <div className="glass-panel p-4 col-span-2 lg:col-span-1">
              <div className="flex justify-between items-start mb-1">
                <span className="text-brand-muted text-xs font-medium uppercase tracking-wider">Price</span>
                <Activity className="w-3.5 h-3.5 text-brand-blue" />
              </div>
              <div className="text-2xl font-bold text-white">
                {data.name?.includes('USD') || ticker.includes('USD') ? '$' : '₹'}{price?.toLocaleString()}
              </div>
              <div className={`flex items-center gap-1 mt-1 text-sm font-semibold ${isUp ? 'text-brand-blue' : 'text-red-500'}`}>
                {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {isUp ? '+' : ''}{changePct?.toFixed(2)}%
              </div>
            </div>

            {/* AI Signal */}
            <div className="glass-panel p-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-brand-blue-glow opacity-40 blur-2xl pointer-events-none"></div>
              <div className="flex justify-between items-start mb-1 relative">
                <span className="text-brand-muted text-xs font-medium uppercase tracking-wider">AI Signal</span>
                <Zap className="w-3.5 h-3.5 text-yellow-400" />
              </div>
              <div className={`text-2xl font-bold relative ${data.ai_prediction.sentiment === 'Bullish' ? 'text-brand-blue' : 'text-red-500'}`}>
                {data.ai_prediction.action}
              </div>
              <div className="text-brand-muted text-xs mt-1 relative">{data.ai_prediction.confidence}% confidence</div>
            </div>

            {/* RSI */}
            <div className="glass-panel p-4">
              <div className="flex justify-between items-start mb-1">
                <span className="text-brand-muted text-xs font-medium uppercase tracking-wider">RSI (14)</span>
                <AlertCircle className="w-3.5 h-3.5 text-brand-muted" />
              </div>
              <div className={`text-2xl font-bold ${
                data.rsi > 70 ? 'text-red-500' :
                data.rsi < 30 ? 'text-brand-blue' :
                'text-yellow-400'
              }`}>{data.rsi}</div>
              <div className="text-brand-muted text-xs mt-1">
                {data.rsi > 70 ? 'Overbought' : data.rsi < 30 ? 'Oversold' : 'Neutral zone'}
              </div>
              {/* RSI bar */}
              <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${data.rsi > 70 ? 'bg-red-500' : data.rsi < 30 ? 'bg-brand-blue' : 'bg-yellow-400'}`}
                  style={{ width: `${Math.min(data.rsi, 100)}%` }}
                />
              </div>
            </div>

            {/* Target */}
            <div className="glass-panel p-4">
              <div className="flex justify-between items-start mb-1">
                <span className="text-brand-muted text-xs font-medium uppercase tracking-wider">Target</span>
                <Star className="w-3.5 h-3.5 text-yellow-400" />
              </div>
              <div className="text-2xl font-bold text-white">
                {data.name?.includes('USD') || ticker.includes('USD') ? '$' : '₹'}{data.ai_prediction.target_price?.toLocaleString()}
              </div>
              <div className="flex justify-between text-xs mt-1 text-brand-muted">
                <span>Sup: {data.ai_prediction.support}</span>
                <span>Res: {data.ai_prediction.resistance}</span>
              </div>
            </div>
          </div>

          {/* Chart + Sidebar */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

            {/* Main Chart */}
            <div className="glass-panel p-4 sm:p-5 xl:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-bold text-white">{data.ticker} — {data.name}</h2>
                  <p className="text-brand-muted text-xs">{data.sector}</p>
                </div>
                <div className="flex gap-1">
                  {(['price','rsi','macd'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                        activeTab === tab
                          ? 'bg-brand-blue text-black'
                          : 'text-brand-muted hover:text-white border border-white/10'
                      }`}
                    >
                      {tab.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[260px] sm:h-[320px] w-full">
                {loading ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-blue"></div>
                  </div>
                ) : activeTab === 'price' ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false}/>
                      <XAxis dataKey="time" stroke="#555" tick={{fill:'#555',fontSize:10}} tickLine={false} axisLine={false} interval="preserveStartEnd"/>
                      <YAxis stroke="#555" tick={{fill:'#555',fontSize:10}} tickLine={false} axisLine={false} domain={['auto','auto']} tickFormatter={v => v.toLocaleString()}/>
                      <Tooltip content={<CustomTooltip />}/>
                      <Line type="monotone" dataKey="sma20" stroke="#facc15" strokeWidth={1} dot={false} name="SMA20"/>
                      <Line type="monotone" dataKey="sma50" stroke="#f97316" strokeWidth={1} dot={false} name="SMA50"/>
                      <Area type="monotone" dataKey="price" stroke="#38bdf8" strokeWidth={2} fillOpacity={1} fill="url(#priceGrad)" name="Price"/>
                    </AreaChart>
                  </ResponsiveContainer>
                ) : activeTab === 'rsi' ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false}/>
                      <XAxis dataKey="time" stroke="#555" tick={{fill:'#555',fontSize:10}} tickLine={false} axisLine={false} interval="preserveStartEnd"/>
                      <YAxis stroke="#555" tick={{fill:'#555',fontSize:10}} tickLine={false} axisLine={false} domain={[0,100]}/>
                      <Tooltip content={<CustomTooltip />}/>
                      <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="4 4" label={{value:'OB', fill:'#ef4444', fontSize:10}}/>
                      <ReferenceLine y={30} stroke="#38bdf8" strokeDasharray="4 4" label={{value:'OS', fill:'#38bdf8', fontSize:10}}/>
                      <Line type="monotone" dataKey="rsi" stroke="#a78bfa" strokeWidth={2} dot={false} name="RSI"/>
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false}/>
                      <XAxis dataKey="time" stroke="#555" tick={{fill:'#555',fontSize:10}} tickLine={false} axisLine={false} interval="preserveStartEnd"/>
                      <YAxis stroke="#555" tick={{fill:'#555',fontSize:10}} tickLine={false} axisLine={false}/>
                      <Tooltip content={<CustomTooltip />}/>
                      <ReferenceLine y={0} stroke="#666"/>
                      <Line type="monotone" dataKey="macd" stroke="#38bdf8" strokeWidth={2} dot={false} name="MACD"/>
                      <Line type="monotone" dataKey="macd_signal" stroke="#facc15" strokeWidth={1.5} dot={false} name="Signal"/>
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Volume chart */}
              <div className="h-[70px] w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.history} margin={{ top: 0, right: 5, left: -20, bottom: 0 }}>
                    <XAxis dataKey="time" hide/>
                    <YAxis hide/>
                    <Tooltip content={<CustomTooltip />}/>
                    <Bar dataKey="volume" fill="#38bdf8" opacity={0.4} name="Volume"/>
                  </BarChart>
                </ResponsiveContainer>
                <p className="text-brand-muted text-xs text-right -mt-1">Volume</p>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-4">

              {/* AI Panel */}
              <div className="glass-panel p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-28 h-28 bg-brand-blue-glow blur-3xl rounded-full -mr-10 -mt-10 pointer-events-none"/>
                <h2 className="font-bold text-white mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-brand-blue"/>AI Predictions
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-brand-muted text-sm">Sentiment</span>
                    <span className={`font-bold text-sm ${data.ai_prediction.sentiment === 'Bullish' ? 'text-brand-blue' : 'text-red-500'}`}>
                      {data.ai_prediction.sentiment}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-brand-muted text-sm">Action</span>
                    <span className="font-bold text-sm text-white">{data.ai_prediction.action}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-brand-muted text-sm">Target</span>
                    <span className="font-bold text-sm text-white">{data.ai_prediction.target_price}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-brand-muted text-sm">Support</span>
                    <span className="text-sm text-white">{data.ai_prediction.support}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-brand-muted text-sm">Resistance</span>
                    <span className="text-sm text-white">{data.ai_prediction.resistance}</span>
                  </div>
                </div>

                {/* Confidence bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-brand-muted mb-1">
                    <span>AI Confidence</span>
                    <span>{data.ai_prediction.confidence}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-blue to-cyan-400 rounded-full transition-all duration-700"
                      style={{ width: `${data.ai_prediction.confidence}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Indicators Panel */}
              <div className="glass-panel p-5">
                <h2 className="font-bold text-white mb-4">Indicators</h2>
                <div className="space-y-3 text-sm">
                  {[
                    { label: 'SMA 20', value: data.sma_20 },
                    { label: 'SMA 50', value: data.sma_50 },
                    { label: 'RSI (14)', value: data.rsi },
                    { label: 'Volume', value: data.volume ? (data.volume / 1e6).toFixed(2) + 'M' : 'N/A' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                      <span className="text-brand-muted">{label}</span>
                      <span className="font-semibold text-white">{value ?? 'N/A'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Empty state */}
      {!data && !loading && !error && (
        <div className="glass-panel p-16 text-center">
          <Activity className="w-12 h-12 text-brand-blue mx-auto mb-4 opacity-50"/>
          <p className="text-brand-muted">Enter a ticker symbol above to start analyzing</p>
        </div>
      )}
    </div>
  );
}
