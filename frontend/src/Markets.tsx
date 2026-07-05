import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, Globe } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

interface IndexData {
  name: string;
  symbol: string;
  price: number;
  change_pct: number;
}

const HOT_STOCKS = [
  { ticker: 'TCS.NS', label: 'TCS' },
  { ticker: 'RELIANCE.NS', label: 'Reliance' },
  { ticker: 'INFY.NS', label: 'Infosys' },
  { ticker: 'HDFCBANK.NS', label: 'HDFC Bank' },
  { ticker: 'AAPL', label: 'Apple' },
  { ticker: 'TSLA', label: 'Tesla' },
  { ticker: 'MSFT', label: 'Microsoft' },
  { ticker: 'BTC-USD', label: 'Bitcoin' },
  { ticker: 'ETH-USD', label: 'Ethereum' },
];

export default function Markets() {
  const [indices, setIndices] = useState<IndexData[]>([]);
  const [hotStocks, setHotStocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [indicesRes, ...stockRes] = await Promise.allSettled([
        axios.get('http://localhost:8000/api/market/indices'),
        ...HOT_STOCKS.map(s => axios.get(`http://localhost:8000/api/stocks/${s.ticker}/quick`)),
      ]);

      if (indicesRes.status === 'fulfilled') setIndices(indicesRes.value.data);

      const stocks = stockRes.map((res, i) => {
        if (res.status === 'fulfilled') {
          return { ...res.value.data, label: HOT_STOCKS[i].label };
        }
        return { ticker: HOT_STOCKS[i].ticker, label: HOT_STOCKS[i].label, price: null, change_pct: null };
      });
      setHotStocks(stocks);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <Globe className="w-7 h-7 text-brand-blue" /> Global Markets
          </h1>
          <p className="text-brand-muted text-sm mt-1">Live indices and hot stocks</p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-lg text-brand-muted hover:text-white hover:border-white/30 transition-colors text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-blue" />
        </div>
      )}

      {/* Global Indices */}
      {!loading && (
        <>
          <div>
            <h2 className="text-lg font-semibold text-white mb-3">Global Indices</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {indices.map(idx => (
                <div key={idx.symbol} className="glass-panel p-4">
                  <p className="text-brand-muted text-xs mb-1 truncate">{idx.name}</p>
                  <p className="text-white font-bold text-lg">{idx.price?.toLocaleString()}</p>
                  <p className={`text-sm font-semibold flex items-center gap-1 mt-1 ${idx.change_pct >= 0 ? 'text-brand-blue' : 'text-red-500'}`}>
                    {idx.change_pct >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {idx.change_pct >= 0 ? '+' : ''}{idx.change_pct}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Hot Stocks Table */}
          <div>
            <h2 className="text-lg font-semibold text-white mb-3">Hot Stocks & Crypto</h2>
            <div className="glass-panel overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-brand-muted">
                    <th className="text-left px-5 py-3 font-medium">Stock</th>
                    <th className="text-left px-5 py-3 font-medium hidden sm:table-cell">Symbol</th>
                    <th className="text-right px-5 py-3 font-medium">Price</th>
                    <th className="text-right px-5 py-3 font-medium">Change</th>
                    <th className="text-right px-5 py-3 font-medium hidden md:table-cell">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {hotStocks.map((stock, i) => (
                    <tr key={stock.ticker} className="border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center text-xs font-bold text-brand-blue">
                            {stock.label.charAt(0)}
                          </div>
                          <span className="font-medium text-white">{stock.label}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-brand-muted hidden sm:table-cell">{stock.ticker}</td>
                      <td className="px-5 py-3 text-right font-semibold text-white">
                        {stock.price != null ? `${stock.ticker.includes('USD') ? '$' : '₹'}${stock.price?.toLocaleString()}` : '—'}
                      </td>
                      <td className={`px-5 py-3 text-right font-semibold ${(stock.change_pct ?? 0) >= 0 ? 'text-brand-blue' : 'text-red-500'}`}>
                        {stock.change_pct != null ? `${stock.change_pct >= 0 ? '+' : ''}${stock.change_pct?.toFixed(2)}%` : '—'}
                      </td>
                      <td className="px-5 py-3 text-right hidden md:table-cell">
                        <Link
                          to={`/dashboard?ticker=${stock.ticker}`}
                          className="text-xs px-3 py-1.5 border border-brand-blue/40 text-brand-blue rounded-lg hover:bg-brand-blue/10 transition-colors"
                        >
                          Analyze →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
