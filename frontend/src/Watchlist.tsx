import { useState, useEffect } from 'react';
import { Star, Plus, Trash2, TrendingUp, TrendingDown, Loader } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

interface WatchItem {
  id: string;
  ticker: string;
  price?: number;
  change_pct?: number;
}

export default function Watchlist() {
  const { user } = useAuth();
  const [items, setItems] = useState<WatchItem[]>([]);
  const [newTicker, setNewTicker] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const loadWatchlist = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:8000/api/watchlist/${user.id}`);
      const base: WatchItem[] = res.data;

      // Fetch prices in parallel
      const withPrices = await Promise.all(
        base.map(async item => {
          try {
            const p = await axios.get(`http://localhost:8000/api/stocks/${item.ticker}/quick`);
            return { ...item, price: p.data.price, change_pct: p.data.change_pct };
          } catch {
            return item;
          }
        })
      );
      setItems(withPrices);
    } catch (e) {
      setError('Could not load watchlist');
    }
    setLoading(false);
  };

  const addItem = async () => {
    if (!newTicker.trim() || !user) return;
    setAdding(true);
    setError('');
    try {
      await axios.post('http://localhost:8000/api/watchlist', {
        ticker: newTicker.trim().toUpperCase(),
        user_id: user.id,
      });
      setNewTicker('');
      await loadWatchlist();
    } catch {
      setError('Could not add ticker. It may already be in your list.');
    }
    setAdding(false);
  };

  const removeItem = async (ticker: string) => {
    if (!user) return;
    try {
      await axios.delete(`http://localhost:8000/api/watchlist/${user.id}/${ticker}`);
      setItems(prev => prev.filter(i => i.ticker !== ticker));
    } catch {
      setError('Could not remove item');
    }
  };

  useEffect(() => { loadWatchlist(); }, [user]);

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <Star className="w-7 h-7 text-yellow-400" /> My Watchlist
          </h1>
          <p className="text-brand-muted text-sm mt-1">Track your favourite stocks</p>
        </div>
      </div>

      {/* Add ticker */}
      <div className="glass-panel p-4 flex gap-3">
        <input
          value={newTicker}
          onChange={e => setNewTicker(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && addItem()}
          className="flex-1 bg-[#0f0f0f] border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-blue/60 transition-colors"
          placeholder="Add ticker e.g. AAPL, TCS.NS, BTC-USD"
        />
        <button
          onClick={addItem}
          disabled={adding || !newTicker.trim()}
          className="bg-brand-blue text-black font-bold px-5 py-2.5 rounded-lg hover:bg-brand-blue-dark transition-colors text-sm disabled:opacity-50 flex items-center gap-2"
        >
          {adding ? <Loader className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Add
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-3 rounded-xl text-sm">{error}</div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-blue" />
        </div>
      ) : items.length === 0 ? (
        <div className="glass-panel p-16 text-center">
          <Star className="w-12 h-12 text-yellow-400/30 mx-auto mb-4" />
          <p className="text-white font-semibold mb-2">Your watchlist is empty</p>
          <p className="text-brand-muted text-sm">Add tickers above to start tracking them</p>
        </div>
      ) : (
        <div className="glass-panel overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-brand-muted">
                <th className="text-left px-5 py-3 font-medium">Ticker</th>
                <th className="text-right px-5 py-3 font-medium">Price</th>
                <th className="text-right px-5 py-3 font-medium">Change</th>
                <th className="text-right px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id} className="border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors group">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center text-sm font-bold text-brand-blue">
                        {item.ticker.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{item.ticker}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right font-bold text-white">
                    {item.price != null ? `${item.ticker.includes('USD') ? '$' : '₹'}${item.price.toLocaleString()}` : '—'}
                  </td>
                  <td className={`px-5 py-4 text-right font-semibold ${(item.change_pct ?? 0) >= 0 ? 'text-brand-blue' : 'text-red-500'}`}>
                    <span className="flex items-center justify-end gap-1">
                      {(item.change_pct ?? 0) >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      {item.change_pct != null ? `${item.change_pct >= 0 ? '+' : ''}${item.change_pct.toFixed(2)}%` : '—'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link
                        to={`/dashboard?ticker=${item.ticker}`}
                        className="text-xs px-3 py-1.5 border border-brand-blue/40 text-brand-blue rounded-lg hover:bg-brand-blue/10 transition-colors"
                      >
                        Analyze
                      </Link>
                      <button
                        onClick={() => removeItem(item.ticker)}
                        className="p-1.5 text-brand-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
