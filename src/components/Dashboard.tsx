import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, Wallet, ShieldCheck, Calendar, ArrowUpRight, ArrowDownRight, Info } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const data = [
  { name: 'Jan', pl: 1200 },
  { name: 'Feb', pl: 800 },
  { name: 'Mar', pl: 2400 },
  { name: 'Apr', pl: 1800 },
  { name: 'May', pl: 3200 },
  { name: 'Jun', pl: 2800 },
];

export default function Dashboard({ user }: { user: any }) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const data = await response.json();
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="h-32 bg-white/5 rounded-3xl" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-40 bg-white/5 rounded-3xl" />
      <div className="h-40 bg-white/5 rounded-3xl" />
      <div className="h-40 bg-white/5 rounded-3xl" />
    </div>
  </div>;

  return (
    <div className="space-y-8 pb-10">
      {/* Header Stat Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#94A3B8] mb-1">Portfolio Summary</h2>
          <div className="flex items-baseline gap-3">
            <h1 className="text-5xl font-bold tracking-tight">${stats?.net.toLocaleString()}</h1>
            <span className="flex items-center text-[#22C55E] text-sm font-bold bg-[#22C55E]/10 px-2 py-0.5 rounded-lg">
              <TrendingUp size={14} className="mr-1" />
              +12.5%
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <div 
            onClick={() => navigate('/tax-report')}
            className="px-4 py-3 bg-white/5 border border-white/10 rounded-2xl flex flex-col cursor-pointer hover:bg-white/10 transition-colors"
          >
            <span className="text-[10px] font-bold text-[#94A3B8] uppercase">Est. Tax Liability</span>
            <span className="text-lg font-bold text-[#F59E0B]">${stats?.estimated_tax.toLocaleString()}</span>
          </div>
          <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-2xl flex flex-col">
            <span className="text-[10px] font-bold text-[#94A3B8] uppercase">Reporting Year</span>
            <span className="text-lg font-bold">2024</span>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          label="Total Winnings" 
          value={`$${stats?.winnings.toLocaleString()}`} 
          icon={<TrendingUp className="text-[#22C55E]" />}
          color="green"
          onClick={() => navigate('/transactions')}
        />
        <StatCard 
          label="Total Losses" 
          value={`$${stats?.losses.toLocaleString()}`} 
          icon={<TrendingDown className="text-red-500" />}
          color="red"
          onClick={() => navigate('/transactions')}
        />
        <StatCard 
          label="Estimated Post-Tax" 
          value={`$${(stats?.net - stats?.estimated_tax).toLocaleString()}`} 
          icon={<Wallet className="text-blue-400" />}
          color="blue"
          onClick={() => navigate('/tax-report')}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-8 bg-white/5 border border-white/10 rounded-[32px]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold">P&L Performance</h3>
            <div className="flex gap-2">
              {['1W', '1M', '3M', 'YTD'].map(p => (
                <button key={p} className="px-3 py-1 text-[10px] font-bold rounded-lg bg-white/5 hover:bg-[#22C55E]/10 transition-colors">{p}</button>
              ))}
            </div>
          </div>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorPl" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#151921', borderColor: '#2D3748', borderRadius: '16px' }}
                  itemStyle={{ color: '#22C55E' }}
                />
                <Area type="monotone" dataKey="pl" stroke="#22C55E" strokeWidth={3} fillOpacity={1} fill="url(#colorPl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-8 bg-white/5 border border-white/10 rounded-[32px]">
          <h3 className="text-xl font-bold mb-8">Sportsbook Breakdown</h3>
          <div className="space-y-6">
            <SportsbookProgess name="DraftKings" amount={4500} total={7500} color="#22C55E" />
            <SportsbookProgess name="FanDuel" amount={2200} total={7500} color="#3B82F6" />
            <SportsbookProgess name="BetMGM" amount={800} total={7500} color="#F59E0B" />
          </div>
        </div>
      </div>

      {/* Tax Info Card */}
      <div 
        onClick={() => navigate('/tax-report')}
        className="p-6 bg-blue-500/10 border border-blue-500/20 rounded-3xl flex items-start gap-4 cursor-pointer hover:bg-blue-500/20 transition-all"
      >
        <Info className="text-blue-400 mt-1" size={20} />
        <div>
          <h4 className="font-bold text-blue-400">Quarterly Estimate Reminder</h4>
          <p className="text-sm text-blue-400/80 leading-relaxed">Based on your winnings, your Q2 estimated tax payment of <span className="font-bold">$1,240</span> is due by June 15. Consult your CPA or use our generated report.</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, onClick }: { label: string; value: string; icon: any; color: string; onClick?: () => void }) {
  const borderColors: any = {
    green: 'group-hover:border-[#22C55E]/50',
    red: 'group-hover:border-red-500/50',
    blue: 'group-hover:border-blue-400/50'
  };

  return (
    <div 
      onClick={onClick}
      className={`p-8 bg-white/5 border border-white/10 rounded-[32px] transition-all group hover:bg-white/[0.07] cursor-pointer`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-[#0B0E14] rounded-2xl shadow-inner">{icon}</div>
        <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-[#94A3B8]">
          Detail <ArrowUpRight size={12} />
        </div>
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-[#94A3B8] mb-1">{label}</p>
      <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
    </div>
  );
}

function SportsbookProgess({ name, amount, total, color }: { name: string; amount: number; total: number; color: string }) {
  const percentage = (amount / total) * 100;
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <span className="font-bold text-sm">{name}</span>
        <span className="text-[#94A3B8] text-xs font-bold">${amount.toLocaleString()}</span>
      </div>
      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full rounded-full" 
          style={{ backgroundColor: color }} 
        />
      </div>
    </div>
  );
}
