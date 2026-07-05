import { useState, useRef } from 'react';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { FileText, Download, Search, Loader, TrendingUp, TrendingDown,
  Activity, Zap, AlertCircle, Star, BarChart2 } from 'lucide-react';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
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

const SentimentBadge = ({ sentiment }: { sentiment: string }) => (
  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold border ${
    sentiment === 'Bullish'
      ? 'bg-brand-blue/10 border-brand-blue/40 text-brand-blue'
      : 'bg-red-500/10 border-red-500/40 text-red-400'
  }`}>
    {sentiment === 'Bullish' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
    {sentiment}
  </span>
);

// ─── Main Component ──────────────────────────────────────────────────────────

export default function Report() {
  const [ticker, setTicker] = useState('');
  const [inputTicker, setInputTicker] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const reportRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    if (!inputTicker.trim()) return;
    const t = inputTicker.trim().toUpperCase();
    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await axios.get(`http://localhost:8000/api/stocks/${t}`);
      setData(res.data);
      setTicker(t);
    } catch {
      setError(`Could not fetch data for "${t}". Check the ticker symbol.`);
    }
    setLoading(false);
  };

  const downloadPDF = async () => {
    if (!reportRef.current || !data) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#0a0a0a',
        scale: 1.8,
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      const pageH = pdf.internal.pageSize.getHeight();
      let yOffset = 0;
      while (yOffset < pdfH) {
        if (yOffset > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, -yOffset, pdfW, pdfH);
        yOffset += pageH;
      }
      pdf.save(`TradeAI_Report_${ticker}_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error('PDF generation failed', err);
    }
    setDownloading(false);
  };

  const price = data?.current_price;
  const changePct = data?.change_pct ?? 0;
  const isUp = changePct >= 0;
  const isBullish = data?.ai_prediction?.sentiment === 'Bullish';

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <FileText className="w-7 h-7 text-brand-blue" />
            Analysis Report
          </h1>
          <p className="text-brand-muted text-sm mt-1">Generate a full AI stock analysis report — download as PDF</p>
        </div>

        {data && (
          <button
            onClick={downloadPDF}
            disabled={downloading}
            className="flex items-center gap-2 bg-brand-blue text-black font-bold px-5 py-2.5 rounded-xl hover:bg-brand-blue-dark transition-all disabled:opacity-60 text-sm"
          >
            {downloading
              ? <><Loader className="w-4 h-4 animate-spin" /> Generating…</>
              : <><Download className="w-4 h-4" /> Download PDF</>
            }
          </button>
        )}
      </div>

      {/* Ticker Search */}
      <div className="glass-panel p-5">
        <div className="flex gap-3">
          <input
            value={inputTicker}
            onChange={e => setInputTicker(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && fetchData()}
            className="flex-1 bg-[#0f0f0f] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-brand-blue/60 transition-colors"
            placeholder="Enter ticker e.g. AAPL, TCS.NS, RELIANCE.NS, BTC-USD"
          />
          <button
            onClick={fetchData}
            disabled={loading || !inputTicker.trim()}
            className="bg-brand-blue text-black font-bold px-6 py-3 rounded-xl hover:bg-brand-blue-dark transition-all disabled:opacity-50 flex items-center gap-2 text-sm"
          >
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {loading ? 'Analyzing…' : 'Generate'}
          </button>
        </div>

        {/* Quick picks */}
        <div className="flex flex-wrap gap-2 mt-3">
          {['TCS.NS', 'RELIANCE.NS', 'AAPL', 'TSLA', 'BTC-USD', 'INFY.NS'].map(t => (
            <button
              key={t}
              onClick={() => { setInputTicker(t); }}
              className="px-3 py-1 rounded-lg text-xs border border-white/10 text-brand-muted hover:text-white hover:border-white/30 transition-colors"
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-4 rounded-xl text-sm flex gap-2 items-start">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          {error}
        </div>
      )}

      {loading && (
        <div className="glass-panel p-20 text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-blue mx-auto mb-4" />
          <p className="text-brand-muted">Fetching market data & running AI analysis…</p>
        </div>
      )}

      {/* ── Report Content (captured for PDF) ── */}
      {data && !loading && (
        <div ref={reportRef} className="space-y-5 bg-brand-dark p-2">

          {/* Report Title Bar */}
          <div className="glass-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-blue/20 border border-brand-blue/40 flex items-center justify-center text-lg font-bold text-brand-blue">
                {ticker.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{data.ticker}</h2>
                <p className="text-brand-muted text-sm">{data.name} · {data.sector}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">
                {ticker.includes('USD') ? '$' : '₹'}{price?.toLocaleString()}
              </div>
              <div className={`flex items-center gap-1 justify-end text-sm font-semibold ${isUp ? 'text-brand-blue' : 'text-red-500'}`}>
                {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {isUp ? '+' : ''}{changePct.toFixed(2)}%
              </div>
              <p className="text-brand-muted text-xs mt-1">Report: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'RSI (14)', value: data.rsi, icon: Activity,
                color: data.rsi > 70 ? 'text-red-400' : data.rsi < 30 ? 'text-brand-blue' : 'text-yellow-400',
                note: data.rsi > 70 ? 'Overbought' : data.rsi < 30 ? 'Oversold' : 'Neutral' },
              { label: 'AI Signal', value: data.ai_prediction.action, icon: Zap,
                color: isBullish ? 'text-brand-blue' : 'text-red-400', note: `${data.ai_prediction.confidence}% confidence` },
              { label: 'SMA 20', value: data.sma_20 ? `${ticker.includes('USD') ? '$' : '₹'}${data.sma_20}` : 'N/A', icon: BarChart2,
                color: 'text-white', note: '20-day avg' },
              { label: 'SMA 50', value: data.sma_50 ? `${ticker.includes('USD') ? '$' : '₹'}${data.sma_50}` : 'N/A', icon: Star,
                color: 'text-white', note: '50-day avg' },
            ].map(({ label, value, icon: Icon, color, note }) => (
              <div key={label} className="glass-panel p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-brand-muted text-xs uppercase tracking-wider">{label}</span>
                  <Icon className="w-3.5 h-3.5 text-brand-muted" />
                </div>
                <div className={`text-xl font-bold ${color}`}>{value}</div>
                <div className="text-brand-muted text-xs mt-1">{note}</div>
              </div>
            ))}
          </div>

          {/* AI Analysis Summary */}
          <div className="glass-panel p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-brand-blue/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
            <h3 className="font-bold text-white mb-4 flex items-center gap-2 relative">
              <Zap className="w-5 h-5 text-brand-blue" /> AI Analysis Summary
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative">
              <div className="space-y-3">
                {[
                  { label: 'Overall Sentiment', value: <SentimentBadge sentiment={data.ai_prediction.sentiment} /> },
                  { label: 'Recommended Action', value: <span className="text-white font-bold">{data.ai_prediction.action}</span> },
                  { label: 'Price Target', value: <span className="text-white font-semibold">{ticker.includes('USD') ? '$' : '₹'}{data.ai_prediction.target_price?.toLocaleString()}</span> },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-brand-muted text-sm">{label}</span>
                    {value}
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Support Level', value: `${ticker.includes('USD') ? '$' : '₹'}${data.ai_prediction.support?.toLocaleString()}` },
                  { label: 'Resistance Level', value: `${ticker.includes('USD') ? '$' : '₹'}${data.ai_prediction.resistance?.toLocaleString()}` },
                  { label: 'Volume', value: data.volume ? `${(data.volume / 1e6).toFixed(2)}M` : 'N/A' },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-brand-muted text-sm">{label}</span>
                    <span className="text-white font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Confidence bar */}
            <div className="mt-5 relative">
              <div className="flex justify-between text-xs text-brand-muted mb-2">
                <span>AI Confidence Score</span>
                <span className="font-semibold text-white">{data.ai_prediction.confidence}%</span>
              </div>
              <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${isBullish ? 'bg-gradient-to-r from-brand-blue to-cyan-400' : 'bg-gradient-to-r from-red-600 to-red-400'}`}
                  style={{ width: `${data.ai_prediction.confidence}%` }}
                />
              </div>
            </div>
          </div>

          {/* Price Chart */}
          <div className="glass-panel p-5">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-blue" /> Price History (Last 60 Sessions)
            </h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="repPriceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                  <XAxis dataKey="time" stroke="#444" tick={{ fill: '#555', fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis stroke="#444" tick={{ fill: '#555', fontSize: 10 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} tickFormatter={v => v.toLocaleString()} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="sma20" stroke="#facc15" strokeWidth={1} dot={false} name="SMA20" />
                  <Line type="monotone" dataKey="sma50" stroke="#f97316" strokeWidth={1} dot={false} name="SMA50" />
                  <Area type="monotone" dataKey="price" stroke="#38bdf8" strokeWidth={2} fillOpacity={1} fill="url(#repPriceGrad)" name="Price" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* RSI + MACD side by side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-panel p-5">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-purple-400" /> RSI (14)
              </h3>
              <div className="h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                    <XAxis dataKey="time" stroke="#444" tick={{ fill: '#555', fontSize: 9 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis stroke="#444" tick={{ fill: '#555', fontSize: 9 }} tickLine={false} axisLine={false} domain={[0, 100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'OB', fill: '#ef4444', fontSize: 9 }} />
                    <ReferenceLine y={30} stroke="#38bdf8" strokeDasharray="4 4" label={{ value: 'OS', fill: '#38bdf8', fontSize: 9 }} />
                    <Line type="monotone" dataKey="rsi" stroke="#a78bfa" strokeWidth={2} dot={false} name="RSI" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-5">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" /> MACD
              </h3>
              <div className="h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                    <XAxis dataKey="time" stroke="#444" tick={{ fill: '#555', fontSize: 9 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis stroke="#444" tick={{ fill: '#555', fontSize: 9 }} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={0} stroke="#555" />
                    <Line type="monotone" dataKey="macd" stroke="#38bdf8" strokeWidth={2} dot={false} name="MACD" />
                    <Line type="monotone" dataKey="macd_signal" stroke="#facc15" strokeWidth={1.5} dot={false} name="Signal" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Volume */}
          <div className="glass-panel p-5">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-brand-blue" /> Volume History
            </h3>
            <div className="h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.history} margin={{ top: 0, right: 5, left: -20, bottom: 0 }}>
                  <XAxis dataKey="time" hide />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="volume" fill="#38bdf8" opacity={0.5} name="Volume" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="glass-panel p-4 border border-yellow-500/20 bg-yellow-500/5">
            <p className="text-yellow-400/80 text-xs text-center">
              ⚠ This report is generated by AI for informational purposes only. It does not constitute financial advice. 
              Always do your own research before making investment decisions.
            </p>
          </div>

          {/* Report Footer */}
          <div className="text-center text-xs text-brand-muted py-2">
            Generated by TradeAI · {new Date().toLocaleString('en-IN')} · AI-Powered Market Intelligence
          </div>
        </div>
      )}

      {/* Empty state */}
      {!data && !loading && !error && (
        <div className="glass-panel p-20 text-center">
          <FileText className="w-12 h-12 text-brand-blue mx-auto mb-4 opacity-40" />
          <p className="text-white font-semibold mb-2">No Report Generated Yet</p>
          <p className="text-brand-muted text-sm">Enter a ticker symbol above and click "Generate" to create a full AI analysis report</p>
        </div>
      )}
    </div>
  );
}
