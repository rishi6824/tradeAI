import { useState, type ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Dashboard from './Dashboard';
import Login from './Login';
import Signup from './Signup';
import Landing from './Landing';
import Markets from './Markets';
import Watchlist from './Watchlist';
import Profile from './Profile';
import Report from './Report';
import AIAssistant from './AIAssistant';
import Predict from './Predict';
import PaperTrade from './PaperTrade';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Menu, X, BarChart2, Globe, Star, LogOut, User, FileText, Bot, Target, ShoppingCart } from 'lucide-react';

const PrivateRoute = ({ children }: { children: ReactNode }) => {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-blue" />
      </div>
    );
  }
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const Navigation = () => {
  const { session, user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const loc = useLocation();

  const isActive = (path: string) => loc.pathname === path;

  const navLinkClass = (path: string) =>
    `flex items-center gap-1.5 text-sm font-medium transition-colors ${
      isActive(path) ? 'text-brand-blue' : 'text-brand-muted hover:text-white'
    }`;

  const initials = user?.email?.slice(0, 2).toUpperCase() ?? 'U';

  return (
    <nav className="border-b border-white/5 bg-brand-card/60 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={session ? '/dashboard' : '/'} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-blue/20 border border-brand-blue/50 flex items-center justify-center">
              <span className="text-brand-blue font-bold text-base">T</span>
            </div>
            <span className="font-bold text-lg tracking-tight hidden sm:block">
              Trade<span className="text-brand-blue">AI</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-7">
            {session ? (
              <>
                <Link to="/dashboard" className={navLinkClass('/dashboard')}>
                  <BarChart2 className="w-4 h-4" /> Dashboard
                </Link>
                <Link to="/markets" className={navLinkClass('/markets')}>
                  <Globe className="w-4 h-4" /> Markets
                </Link>
                <Link to="/watchlist" className={navLinkClass('/watchlist')}>
                  <Star className="w-4 h-4" /> Watchlist
                </Link>
                <Link to="/ai" className={navLinkClass('/ai')}>
                  <Bot className="w-4 h-4" /> AI Chat
                </Link>
                <Link to="/predict" className={navLinkClass('/predict')}>
                  <Target className="w-4 h-4" /> Predict
                </Link>
                <Link to="/trade" className={navLinkClass('/trade')}>
                  <ShoppingCart className="w-4 h-4" /> Paper Trade
                </Link>

                {/* Profile dropdown */}
                <div className="relative ml-2">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="w-8 h-8 rounded-full bg-brand-blue/20 border border-brand-blue/40 flex items-center justify-center text-brand-blue font-bold text-sm hover:bg-brand-blue/30 transition-colors"
                  >
                    {initials}
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-brand-card border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-white/5">
                        <p className="text-white text-sm font-semibold truncate">{user?.email}</p>
                        <p className="text-brand-muted text-xs">Free Plan</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-brand-muted hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <User className="w-4 h-4" /> Profile
                      </Link>
                      <button
                        onClick={() => { signOut(); setProfileOpen(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <a href="#features" className="text-brand-muted hover:text-white text-sm font-medium transition-colors">Features</a>
                <Link to="/login" className="text-white hover:text-brand-blue text-sm font-medium transition-colors">Log In</Link>
                <Link
                  to="/signup"
                  className="bg-brand-blue text-black font-semibold px-4 py-2 rounded-lg text-sm hover:bg-brand-blue-dark transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile burger */}
          <button
            className="md:hidden p-2 text-brand-muted hover:text-white transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/5 bg-brand-dark">
          <div className="px-4 py-4 space-y-1">
            {session ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/5 transition-colors">
                  <BarChart2 className="w-4 h-4 text-brand-blue" /> Dashboard
                </Link>
                <Link to="/markets" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-muted hover:text-white hover:bg-white/5 transition-colors">
                  <Globe className="w-4 h-4 text-brand-blue" /> Markets
                </Link>
                <Link to="/watchlist" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-muted hover:text-white hover:bg-white/5 transition-colors">
                  <Star className="w-4 h-4 text-yellow-400" /> Watchlist
                </Link>
                <Link to="/ai" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-muted hover:text-white hover:bg-white/5 transition-colors">
                  <Bot className="w-4 h-4 text-brand-blue" /> AI Chat
                </Link>
                <Link to="/predict" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-muted hover:text-white hover:bg-white/5 transition-colors">
                  <Target className="w-4 h-4 text-brand-blue" /> Predict
                </Link>
                <Link to="/trade" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-muted hover:text-white hover:bg-white/5 transition-colors">
                  <ShoppingCart className="w-4 h-4 text-brand-blue" /> Paper Trade
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-muted hover:text-white hover:bg-white/5 transition-colors">
                  <User className="w-4 h-4 text-brand-blue" /> Profile
                </Link>
                <div className="pt-2 border-t border-white/5">
                  <button
                    onClick={() => { signOut(); setMobileOpen(false); }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-500/10 w-full transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/5 transition-colors">Log In</Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm font-bold text-brand-blue hover:bg-brand-blue/10 transition-colors">Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Overlay to close profile dropdown */}
      {profileOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
      )}
    </nav>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Full-screen routes (no nav / wrapper) */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* App shell routes (with nav + padding) */}
          <Route path="/*" element={
            <div className="min-h-screen bg-brand-dark text-brand-text flex flex-col">
              <Navigation />
              <main className="flex-1 w-full max-w-7xl mx-auto py-6 md:py-8">
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                  <Route path="/markets" element={<PrivateRoute><Markets /></PrivateRoute>} />
                  <Route path="/watchlist" element={<PrivateRoute><Watchlist /></PrivateRoute>} />
                  <Route path="/report" element={<PrivateRoute><Report /></PrivateRoute>} />
                  <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                  <Route path="/ai" element={<PrivateRoute><AIAssistant /></PrivateRoute>} />
                  <Route path="/predict" element={<PrivateRoute><Predict /></PrivateRoute>} />
                  <Route path="/trade" element={<PrivateRoute><PaperTrade /></PrivateRoute>} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}


export default App;
