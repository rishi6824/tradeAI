import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { User, Mail, Calendar, Shield, Edit3, Check, X } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const [editName, setEditName] = useState(false);
  const [displayName, setDisplayName] = useState(
    user?.email?.split('@')[0] ?? 'Trader'
  );
  const [tempName, setTempName] = useState(displayName);
  const [saved, setSaved] = useState(false);

  const handleSaveName = () => {
    setDisplayName(tempName);
    setEditName(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const joinDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', {
        year: 'numeric', month: 'long', day: 'numeric',
      })
    : 'N/A';

  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="pt-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
          <User className="w-7 h-7 text-brand-blue" /> My Profile
        </h1>
        <p className="text-brand-muted text-sm mt-1">Manage your account details</p>
      </div>

      {/* Avatar + name card */}
      <div className="glass-panel p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 relative">
          {/* Avatar circle */}
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-blue/40 to-cyan-600/30 border border-brand-blue/40 flex items-center justify-center text-3xl font-bold text-brand-blue shadow-lg">
              {initials}
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-brand-dark" />
          </div>

          <div className="flex-1">
            {/* Editable display name */}
            <div className="flex items-center gap-2 mb-1">
              {editName ? (
                <>
                  <input
                    value={tempName}
                    onChange={e => setTempName(e.target.value)}
                    className="bg-white/5 border border-brand-blue/50 rounded-lg px-3 py-1.5 text-white text-xl font-bold focus:outline-none focus:border-brand-blue"
                    autoFocus
                  />
                  <button onClick={handleSaveName} className="text-emerald-400 hover:text-emerald-300 transition-colors">
                    <Check className="w-5 h-5" />
                  </button>
                  <button onClick={() => { setEditName(false); setTempName(displayName); }} className="text-red-400 hover:text-red-300 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-white">{displayName}</h2>
                  <button
                    onClick={() => { setEditName(true); setTempName(displayName); }}
                    className="text-brand-muted hover:text-brand-blue transition-colors"
                    title="Edit name"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {saved && <span className="text-emerald-400 text-xs">✓ Saved</span>}
                </>
              )}
            </div>
            <p className="text-brand-muted text-sm">{user?.email}</p>
            <span className="inline-block mt-2 px-2 py-0.5 bg-brand-blue/10 border border-brand-blue/30 text-brand-blue text-xs rounded-full">
              Free Plan
            </span>
          </div>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-panel p-5">
          <div className="flex items-center gap-3 mb-1">
            <Mail className="w-4 h-4 text-brand-blue" />
            <span className="text-brand-muted text-xs uppercase tracking-wider font-medium">Email Address</span>
          </div>
          <p className="text-white font-medium mt-1">{user?.email ?? 'N/A'}</p>
          <p className="text-brand-muted text-xs mt-1">Primary contact email</p>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center gap-3 mb-1">
            <Calendar className="w-4 h-4 text-brand-blue" />
            <span className="text-brand-muted text-xs uppercase tracking-wider font-medium">Member Since</span>
          </div>
          <p className="text-white font-medium mt-1">{joinDate}</p>
          <p className="text-brand-muted text-xs mt-1">Account creation date</p>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center gap-3 mb-1">
            <Shield className="w-4 h-4 text-brand-blue" />
            <span className="text-brand-muted text-xs uppercase tracking-wider font-medium">Security</span>
          </div>
          <p className="text-white font-medium mt-1">Password Login</p>
          <p className="text-brand-muted text-xs mt-1">Authentication method</p>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center gap-3 mb-1">
            <User className="w-4 h-4 text-brand-blue" />
            <span className="text-brand-muted text-xs uppercase tracking-wider font-medium">User ID</span>
          </div>
          <p className="text-white font-medium mt-1 truncate text-sm font-mono">{user?.id ?? 'N/A'}</p>
          <p className="text-brand-muted text-xs mt-1">Unique account identifier</p>
        </div>
      </div>

      {/* Stats */}
      <div className="glass-panel p-6">
        <h3 className="text-white font-semibold mb-4">Account Activity</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            { label: 'Analyses Run', value: '—' },
            { label: 'Reports Saved', value: '—' },
            { label: 'Watchlist Items', value: '—' },
          ].map(s => (
            <div key={s.label}>
              <p className="text-2xl font-bold text-brand-blue">{s.value}</p>
              <p className="text-brand-muted text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
