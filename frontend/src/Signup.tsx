import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { TrendingUp, Zap, Shield } from 'lucide-react';

const FEATURES = [
  { icon: TrendingUp, text: 'AI-powered stock predictions' },
  { icon: Zap,        text: 'Real-time market analysis' },
  { icon: Shield,     text: 'Secure & encrypted data' },
];

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleEmailSignup = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setError(error.message);
    } else {
      setMessage('Account created! You can now log in.');
      setTimeout(() => navigate('/login'), 1800);
    }
    setLoading(false);
  };

  const handleGoogleSignup = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    if (error) setError(error.message);
  };

  return (
    <div className="min-h-screen bg-brand-dark flex">
      {/* ── Left brand panel ── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden flex-col">
        <img
          src="/tradeai_brand_hero.png"
          alt="TradeAI platform"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <div className="relative z-10 flex flex-col justify-between h-full p-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-blue/30 border border-brand-blue/60 backdrop-blur flex items-center justify-center">
              <span className="text-brand-blue font-bold text-lg">T</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-white">
              Trade<span className="text-brand-blue">AI</span>
            </span>
          </div>

          <div className="mb-12">
            <h2 className="text-4xl font-bold text-white leading-tight mb-4">
              Start Investing<br />
              <span className="text-brand-blue neon-text">Smarter Today</span>
            </h2>
            <p className="text-white/60 text-lg mb-8">
              Join thousands of investors using AI to get the edge they need.
            </p>
            <div className="space-y-3">
              {FEATURES.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-blue/20 border border-brand-blue/30 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-brand-blue" />
                  </div>
                  <span className="text-white/80 text-sm">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative overflow-y-auto">
        <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-brand-blue/5 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md py-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-brand-blue/20 border border-brand-blue/50 flex items-center justify-center">
              <span className="text-brand-blue font-bold text-sm">T</span>
            </div>
            <span className="font-bold text-lg tracking-tight">
              Trade<span className="text-brand-blue">AI</span>
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white mb-1">Create account</h1>
          <p className="text-brand-muted mb-8">Join TradeAI and start your AI trading journey</p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-3 rounded-xl text-sm mb-6 flex items-start gap-2">
              <span className="mt-0.5">⚠</span>
              <span>{error}</span>
            </div>
          )}
          {message && (
            <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 p-3 rounded-xl text-sm mb-6 flex items-start gap-2">
              <span className="mt-0.5">✓</span>
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleEmailSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-brand-muted mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-brand-blue/60 transition-all"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-muted mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-brand-blue/60 transition-all"
                placeholder="At least 6 characters"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-muted mb-1.5">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-white placeholder-white/25 focus:outline-none transition-all ${
                  confirmPassword && confirmPassword !== password
                    ? 'border-red-500/60 focus:border-red-500'
                    : confirmPassword && confirmPassword === password
                    ? 'border-emerald-500/60 focus:border-emerald-500'
                    : 'border-white/10 focus:border-brand-blue/60'
                }`}
                placeholder="••••••••"
                required
              />
              {confirmPassword && confirmPassword !== password && (
                <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
              )}
              {confirmPassword && confirmPassword === password && (
                <p className="text-emerald-400 text-xs mt-1">✓ Passwords match</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-blue text-black font-bold py-3.5 rounded-xl hover:bg-brand-blue-dark transition-all mt-2 disabled:opacity-60 flex items-center justify-center gap-2 text-sm"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  Creating account…
                </>
              ) : 'Create Account →'}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <hr className="flex-1 border-white/10" />
            <span className="text-brand-muted text-xs">or continue with</span>
            <hr className="flex-1 border-white/10" />
          </div>

          <button
            onClick={handleGoogleSignup}
            type="button"
            className="w-full bg-white text-black font-semibold py-3 rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          <p className="mt-8 text-center text-sm text-brand-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-blue hover:text-brand-blue-dark font-medium transition-colors">
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
