import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Receipt, Upload as UploadIcon, Settings, LogOut, ChevronRight, TrendingUp, Wallet, ShieldCheck, PieChart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { THEME } from './constants';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import TransactionDetail from './components/TransactionDetail';
import TaxDetail from './components/TaxDetail';
import Upload from './components/Upload';
import Auth from './components/Auth';
import Landing from './components/Landing';

// --- Auth Context Substitute ---
const useAuth = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData: any, token: string) => {
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  return { user, loading, login, logout };
};

const Navigation = ({ user, logout }: { user: any; logout: any }) => {
  const navigate = useNavigate();
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 md:top-0 md:left-0 md:bottom-0 md:w-64 bg-[#0B0E14] border-t md:border-t-0 md:border-r border-[#2D3748] z-50">
      <div className="flex md:flex-col items-center md:items-start justify-around md:justify-start h-16 md:h-full p-2 md:p-6">
        <div className="hidden md:flex items-center gap-2 mb-10 px-2">
          <div className="w-8 h-8 bg-[#22C55E] rounded-lg flex items-center justify-center font-bold text-black italic">B</div>
          <span className="text-xl font-bold tracking-tight">Sports Tax <span className="text-[#22C55E]">AI</span></span>
        </div>

        <div className="flex md:flex-col w-full gap-1 md:gap-4">
          <NavItem to="/dashboard" icon={<LayoutDashboard size={20} />} label="Dashboard" />
          <NavItem to="/transactions" icon={<Receipt size={20} />} label="Activity" />
          <NavItem to="/upload" icon={<UploadIcon size={20} />} label="Upload" />
          <NavItem to="/settings" icon={<Settings size={20} />} label="Settings" />
        </div>

        <div className="hidden md:flex mt-auto w-full pt-6 border-t border-[#2D3748]">
          <button 
            onClick={() => { logout(); navigate('/'); }}
            className="flex items-center gap-3 w-full px-4 py-3 text-[#94A3B8] hover:text-white transition-colors"
          >
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

const NavItem = ({ to, icon, label }: { to: string; icon: any; label: string }) => (
  <Link 
    to={to} 
    className="flex flex-col md:flex-row items-center gap-1 md:gap-4 px-4 py-3 text-[#94A3B8] hover:text-[#22C55E] transition-all rounded-xl hover:bg-white/5 group"
  >
    <div className="group-hover:scale-110 transition-transform">{icon}</div>
    <span className="hidden sm:block text-[10px] md:text-sm font-medium">{label}</span>
  </Link>
);

export default function App() {
  const { user, loading, login, logout } = useAuth();

  if (loading) return (
    <div className="min-h-screen bg-[#0B0E14] flex items-center justify-center">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        className="w-12 h-12 border-4 border-[#22C55E]/20 border-t-[#22C55E] rounded-full"
      />
    </div>
  );

  return (
    <Router>
      <div className="min-h-screen bg-[#0B0E14] text-white font-sans selection:bg-[#22C55E]/30">
        <Routes>
          <Route path="/" element={!user ? <Landing /> : <Navigate to="/dashboard" />} />
          <Route path="/auth" element={!user ? <Auth onLogin={login} /> : <Navigate to="/dashboard" />} />
          
          <Route path="/*" element={
            user ? (
              <div className="flex flex-col md:flex-row min-h-screen">
                <Navigation user={user} logout={logout} />
                <main className="flex-1 pb-20 md:pb-0 md:pl-64">
                  <div className="max-w-6xl mx-auto p-4 md:p-8">
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard user={user} />} />
                      <Route path="/transactions" element={<Transactions />} />
                      <Route path="/transactions/:id" element={<TransactionDetail />} />
                      <Route path="/tax-report" element={<TaxDetail />} />
                      <Route path="/upload" element={<Upload />} />
                      <Route path="/settings" element={<div className="p-10 text-center text-[#94A3B8]">Settings Component Coming Soon</div>} />
                      <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                  </div>
                </main>
              </div>
            ) : <Navigate to="/" />
          } />
        </Routes>
      </div>
    </Router>
  );
}
