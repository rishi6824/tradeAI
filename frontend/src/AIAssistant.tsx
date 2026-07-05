import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Loader, Zap, TrendingUp, Search } from 'lucide-react';
import axios from 'axios';

/* ── Minimal markdown renderer ─────────────────────────────────────────────── */
function MarkdownLine({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`/g;
  let last = 0; let m: RegExpExecArray | null;
  let key = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(<span key={key++}>{text.slice(last, m.index)}</span>);
    if (m[1]) parts.push(<strong key={key++} className="text-white font-semibold">{m[1]}</strong>);
    else if (m[2]) parts.push(<em key={key++} className="italic">{m[2]}</em>);
    else if (m[3]) parts.push(<code key={key++} className="bg-white/10 px-1 rounded text-brand-blue font-mono text-xs">{m[3]}</code>);
    last = regex.lastIndex;
  }
  parts.push(<span key={key}>{text.slice(last)}</span>);
  return <>{parts}</>;
}

function RenderMarkdown({ content }: { content: string }) {
  return (
    <div className="space-y-1 text-sm leading-relaxed">
      {content.split('\n').map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />;
        if (line.startsWith('# '))   return <h3 key={i} className="text-white font-bold text-base mt-2">{line.slice(2)}</h3>;
        if (line.startsWith('## '))  return <h4 key={i} className="text-brand-blue font-semibold mt-2">{line.slice(3)}</h4>;
        if (line.startsWith('- ') || line.startsWith('• '))
          return <div key={i} className="flex gap-2"><span className="text-brand-blue mt-0.5">•</span><span className="text-brand-muted"><MarkdownLine text={line.slice(2)} /></span></div>;
        return <p key={i} className="text-brand-muted"><MarkdownLine text={line} /></p>;
      })}
    </div>
  );
}

/* ── Quick prompts ─────────────────────────────────────────────────────────── */
const QUICK = [
  "What is the best entry strategy for this stock?",
  "Explain the RSI signal and what it means",
  "What are the key risks I should watch for?",
  "Give me a swing trade plan for next 2 weeks",
  "What's the stop loss and target price?",
];

const API = 'http://localhost:8000';

interface Message { role: 'user' | 'assistant'; content: string; }

export default function AIAssistant() {
  const [messages, setMessages]     = useState<Message[]>([]);
  const [input, setInput]           = useState('');
  const [ticker, setTicker]         = useState('');
  const [stockCtx, setStockCtx]     = useState<any>(null);
  const [loading, setLoading]       = useState(false);
  const [loadingCtx, setLoadingCtx] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadStock = async () => {
    if (!ticker.trim()) return;
    setLoadingCtx(true);
    try {
      const res = await axios.get(`${API}/api/stocks/${ticker.trim().toUpperCase()}`);
      setStockCtx(res.data);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `✅ Loaded **${res.data.ticker}** (${res.data.name}) — Price: **${res.data.current_price}**, RSI: **${res.data.rsi}**, Signal: **${res.data.ai_prediction.action}**. Ask me anything about this stock!`,
      }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ Could not load stock data. Check the ticker symbol.' }]);
    }
    setLoadingCtx(false);
  };

  const analyzeWithAI = async (question: string) => {
    const userMsg: Message = { role: 'user', content: question };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      let reply: string;
      if (stockCtx) {
        const res = await axios.post(`${API}/api/ai/analyze`, { ticker: stockCtx.ticker, question });
        reply = res.data.analysis;
      } else {
        const res = await axios.post(`${API}/api/ai/chat`, {
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
        });
        reply = res.data.reply;
      }
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ Could not reach AI. Check if backend is running.' }]);
    }
    setLoading(false);
  };

  const handleSend = () => { if (input.trim()) analyzeWithAI(input.trim()); };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pt-2 pb-4 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Bot className="w-7 h-7 text-brand-blue" /> AI Trading Assistant
          </h1>
          <p className="text-brand-muted text-sm mt-0.5">Powered by DeepSeek R1 via OpenRouter</p>
        </div>
        {stockCtx && (
          <div className="glass-panel px-4 py-2 flex items-center gap-2 text-sm">
            <Zap className="w-4 h-4 text-brand-blue" />
            <span className="text-white font-semibold">{stockCtx.ticker}</span>
            <span className={`font-bold ${stockCtx.ai_prediction?.sentiment === 'Bullish' ? 'text-brand-blue' : 'text-red-400'}`}>
              {stockCtx.ai_prediction?.action}
            </span>
          </div>
        )}
      </div>

      {/* Stock Loader */}
      <div className="glass-panel p-3 mb-4 flex gap-2 flex-shrink-0">
        <input
          value={ticker}
          onChange={e => setTicker(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && loadStock()}
          className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder-brand-muted"
          placeholder="Load stock context (e.g. TCS.NS, AAPL, RELIANCE.NS)..."
        />
        <button
          onClick={loadStock}
          disabled={loadingCtx || !ticker.trim()}
          className="bg-brand-blue/20 border border-brand-blue/40 text-brand-blue px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-brand-blue/30 transition-colors disabled:opacity-50 flex items-center gap-1.5"
        >
          {loadingCtx ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
          Load
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
        {messages.length === 0 && (
          <div className="text-center py-16">
            <Bot className="w-14 h-14 text-brand-blue/40 mx-auto mb-4" />
            <p className="text-white font-semibold mb-2">TradeAI Assistant Ready</p>
            <p className="text-brand-muted text-sm mb-8">Load a stock above, then ask for trading analysis, strategies, or insights.</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {QUICK.map(q => (
                <button key={q} onClick={() => analyzeWithAI(q)}
                  className="px-3 py-1.5 border border-white/10 text-brand-muted hover:text-white hover:border-white/30 rounded-xl text-xs transition-colors text-left">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-brand-blue/20 border border-brand-blue/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot className="w-4 h-4 text-brand-blue" />
              </div>
            )}
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
              msg.role === 'user'
                ? 'bg-brand-blue text-black ml-12'
                : 'glass-panel'
            }`}>
              {msg.role === 'user'
                ? <p className="text-sm font-medium">{msg.content}</p>
                : <RenderMarkdown content={msg.content} />
              }
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <User className="w-4 h-4 text-brand-muted" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-brand-blue/20 border border-brand-blue/40 flex items-center justify-center">
              <Bot className="w-4 h-4 text-brand-blue" />
            </div>
            <div className="glass-panel px-4 py-3 flex items-center gap-2">
              <Loader className="w-4 h-4 text-brand-blue animate-spin" />
              <span className="text-brand-muted text-sm">Analyzing with DeepSeek R1…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick action bar */}
      {messages.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 flex-shrink-0">
          {QUICK.slice(0, 3).map(q => (
            <button key={q} onClick={() => analyzeWithAI(q)}
              className="px-3 py-1.5 border border-white/10 text-brand-muted hover:text-white hover:border-white/30 rounded-xl text-xs transition-colors whitespace-nowrap flex-shrink-0 flex items-center gap-1.5">
              <TrendingUp className="w-3 h-3" />{q}
            </button>
          ))}
        </div>
      )}

      {/* Input box */}
      <div className="glass-panel flex gap-3 p-3 flex-shrink-0">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
          disabled={loading}
          className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder-brand-muted"
          placeholder="Ask about entry points, risk management, strategies…"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="bg-brand-blue text-black p-2 rounded-xl hover:bg-brand-blue-dark transition-colors disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
