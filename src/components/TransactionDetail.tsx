import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ShieldCheck, Calendar, Wallet, Trophy, Hash, Clock, AlertCircle, Edit3, Trash2, ExternalLink } from 'lucide-react';

export default function TransactionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tx, setTx] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        // In a real app, we'd have a specific /api/transactions/:id endpoint
        // For this prototype, we'll fetch all and find the one (sql.js doesn't persist across sessions well in memory)
        const response = await fetch('/api/transactions', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const transactions = await response.json();
        const found = transactions.find((t: any) => t.id.toString() === id);
        setTx(found);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) return <div className="p-10 text-center animate-pulse">Loading transaction...</div>;
  if (!tx) return (
    <div className="p-20 text-center">
      <AlertCircle size={48} className="mx-auto mb-4 text-red-500" />
      <h2 className="text-2xl font-bold">Transaction Not Found</h2>
      <button onClick={() => navigate('/transactions')} className="mt-4 text-[#22C55E] flex items-center gap-2 mx-auto">
        <ArrowLeft size={16} /> Back to Activity
      </button>
    </div>
  );

  const isWin = tx.profit_loss > 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8 pb-10"
    >
      <button 
        onClick={() => navigate('/transactions')}
        className="flex items-center gap-2 text-[#94A3B8] hover:text-white transition-colors group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Back to Activity
      </button>

      <div className="flex flex-col md:flex-row justify-between gap-6 md:items-center">
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-3xl flex items-center justify-center ${isWin ? 'bg-[#22C55E]/10 text-[#22C55E]' : 'bg-red-500/10 text-red-500'}`}>
            <Trophy size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{tx.event_name}</h1>
            <p className="text-[#94A3B8] font-medium">{tx.sport} • {tx.bet_type}</p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button className="flex-1 md:flex-none px-6 py-3 bg-white/5 border border-white/10 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all">
            <Edit3 size={18} /> Edit
          </button>
          <button className="flex-1 md:flex-none px-6 py-3 bg-[#22C55E] text-black rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-all">
            <ShieldCheck size={18} /> Verify
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DetailStat label="Profit / Loss" value={`$${tx.profit_loss.toLocaleString()}`} color={isWin ? 'text-[#22C55E]' : 'text-red-500'} />
        <DetailStat label="Stake Amount" value={`$${tx.stake.toLocaleString()}`} />
        <DetailStat label="Total Payout" value={`$${tx.payout.toLocaleString()}`} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-8 bg-white/5 border border-white/10 rounded-[32px]">
            <h3 className="text-lg font-bold mb-6">Bet Details</h3>
            <div className="space-y-4">
              <InfoRow icon={<Calendar size={18} />} label="Date" value={new Date(tx.timestamp).toLocaleDateString()} />
              <InfoRow icon={<Clock size={18} />} label="Time" value={new Date(tx.timestamp).toLocaleTimeString()} />
              <InfoRow icon={<Wallet size={18} />} label="Sportsbook" value={tx.sportsbook_name || 'DraftKings'} />
              <InfoRow icon={<Hash size={18} />} label="Transaction ID" value={`TX-${tx.id}BTAI`} />
            </div>
          </div>

          <div className="p-8 bg-[#22C55E]/5 border border-[#22C55E]/20 rounded-[32px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#22C55E]">AI Confidence Score</h3>
              <span className="text-2xl font-black text-[#22C55E]">{(tx.confidence_score * 100).toFixed(1)}%</span>
            </div>
            <p className="text-sm text-[#22C55E]/80 mb-6 font-medium">This transaction was parsed from a digital statement using our proprietary BetTax-V2 model.</p>
            <div className="h-1.5 w-full bg-[#22C55E]/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#22C55E] rounded-full" 
                style={{ width: `${tx.confidence_score * 100}%` }} 
              />
            </div>
          </div>
        </div>

        <div className="p-8 bg-white/5 border border-white/10 rounded-[32px] flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center text-[#94A3B8]">
            <ExternalLink size={40} />
          </div>
          <div>
            <h3 className="text-xl font-bold mb-2">Original Statement</h3>
            <p className="text-sm text-[#94A3B8] max-w-[200px] mx-auto">View the original source file for this transaction.</p>
          </div>
          <button className="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-2xl font-bold transition-all w-full">
            View Source PDF
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function DetailStat({ label, value, color = 'text-white' }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-8 bg-white/5 border border-white/10 rounded-[32px]">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-1">{label}</p>
      <p className={`text-2xl font-black ${color}`}>{value}</p>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1">
      <div className="flex items-center gap-3 text-[#94A3B8]">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <span className="text-sm font-bold">{value}</span>
    </div>
  );
}
