import { Link } from 'react-router-dom';
import { Zap, TrendingUp, BarChart2, Shield } from 'lucide-react';

export default function Landing() {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <div className="relative overflow-hidden pt-20 pb-32">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-blue-glow rounded-full blur-[100px] -z-10 pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-blue/10 border border-brand-blue/30 text-brand-blue font-medium text-sm mb-8">
            <Zap className="w-4 h-4" />
            <span>Next-Generation AI Trading</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6">
            Master the Markets with <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-cyan-400">
              Artificial Intelligence
            </span>
          </h1>
          
          <p className="mt-4 text-xl text-brand-muted max-w-2xl mx-auto mb-10">
            Get institutional-grade stock predictions, real-time sentiment analysis, and advanced technical indicators in one beautifully designed platform.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/signup" 
              className="w-full sm:w-auto px-8 py-4 bg-brand-blue text-black font-bold rounded-lg hover:bg-brand-blue-dark transition-colors shadow-[0_0_20px_rgba(56,189,248,0.4)]"
            >
              Start Trading Now
            </Link>
            <Link 
              to="/login" 
              className="w-full sm:w-auto px-8 py-4 bg-brand-card border border-white/10 text-white font-semibold rounded-lg hover:bg-white/5 transition-colors"
            >
              Log In to Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white">Why Choose TradeAI?</h2>
          <p className="text-brand-muted mt-4">Everything you need to make profitable decisions.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-8">
            <div className="w-12 h-12 bg-brand-blue/20 rounded-xl flex items-center justify-center mb-6">
              <BarChart2 className="w-6 h-6 text-brand-blue" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Live Market Data</h3>
            <p className="text-brand-muted leading-relaxed">
              Track your favorite stocks with zero-latency updates and beautifully responsive interactive charts.
            </p>
          </div>

          <div className="glass-panel p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-blue-glow blur-2xl rounded-full -mr-10 -mt-10"></div>
            <div className="w-12 h-12 bg-brand-blue/20 rounded-xl flex items-center justify-center mb-6">
              <TrendingUp className="w-6 h-6 text-brand-blue" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Predictive AI</h3>
            <p className="text-brand-muted leading-relaxed">
              Our custom-trained models analyze millions of data points to forecast trend reversals and breakouts.
            </p>
          </div>

          <div className="glass-panel p-8">
            <div className="w-12 h-12 bg-brand-blue/20 rounded-xl flex items-center justify-center mb-6">
              <Shield className="w-6 h-6 text-brand-blue" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Risk Management</h3>
            <p className="text-brand-muted leading-relaxed">
              Automatically calculate support, resistance, and optimal stop-loss levels to protect your portfolio.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
