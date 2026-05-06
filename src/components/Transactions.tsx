import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, ArrowUpDown, ChevronRight, CheckCircle2, AlertCircle, Clock, MoreVertical, Edit3, Trash2 } from 'lucide-react';

export default function Transactions() {
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTxs = async () => {
      try {
        const response = await fetch('/api/transactions', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const data = await response.json();
        setTxs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTxs();
  }, []);

  const filteredTxs = txs.filter(tx => 
    tx.event_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.sport?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Betting Activity</h1>
          <p className="text-[#94A3B8] text-sm italic">Showing parsed transactions from your statements.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative group">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#475569] group-focus-within:text-[#22C55E] transition-colors" />
            <input 
              type="text" 
              placeholder="Search event or sport..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white/5 border border-white/10 focus:border-[#22C55E]/50 rounded-2xl py-3 pl-12 pr-6 text-sm outline-none transition-all w-64"
            />
          </div>
          <button className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
            <Filter size={20} className="text-[#94A3B8]" />
          </button>
        </div>
      </div>

      <div className="bg-[#151921] border border-[#2D3748] rounded-[32px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#2D3748]">
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-[#475569]">Status</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-[#475569]">Event / Sport</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-[#475569]">Stake / Payout</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-[#475569]">P&L</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-[#475569]">Date</th>
                <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-[#475569]">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredTxs.map((tx, idx) => (
                  <motion.tr 
                    key={tx.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => navigate(`/transactions/${tx.id}`)}
                    className="group hover:bg-white/[0.02] border-b border-[#2D3748]/30 transition-colors cursor-pointer"
                  >
                    <td className="px-8 py-6">
                      {tx.confidence_score > 0.9 ? (
                        <div className="flex items-center gap-2 text-[#22C55E] text-xs font-bold">
                          <CheckCircle2 size={16} /> Verified
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-[#F59E0B] text-xs font-bold">
                          <AlertCircle size={16} /> Review
                        </div>
                      )}
                    </td>
                    <td className="px-8 py-6">
                      <div>
                        <div className="font-bold flex items-center gap-2">{tx.event_name} <span className="text-[10px] text-[#22C55E] group-hover:opacity-100 opacity-0 transition-opacity"><ChevronRight size={12} /></span></div>
                        <div className="text-xs text-[#94A3B8]">{tx.sport} • {tx.bet_type}</div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-sm font-medium">
                        <span className="text-[#94A3B8]">${tx.stake.toLocaleString()}</span>
                        <span className="mx-2 text-[#2D3748]">/</span>
                        <span>${tx.payout.toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`text-sm font-bold ${tx.profit_loss >= 0 ? 'text-[#22C55E]' : 'text-red-500'}`}>
                        {tx.profit_loss >= 0 ? '+' : ''}{tx.profit_loss.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-sm text-[#94A3B8]">
                        {new Date(tx.timestamp).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex gap-2">
                        <button className="p-2 hover:bg-white/5 rounded-lg text-[#475569] hover:text-[#22C55E] transition-all">
                          <Edit3 size={16} />
                        </button>
                        <button className="p-2 hover:bg-white/5 rounded-lg text-[#475569] hover:text-red-500 transition-all">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {loading && (
            <div className="p-12 text-center">
              <div className="inline-block w-8 h-8 border-2 border-[#22C55E]/20 border-t-[#22C55E] rounded-full animate-spin" />
            </div>
          )}

          {!loading && filteredTxs.length === 0 && (
            <div className="p-20 text-center text-[#94A3B8]">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={24} />
              </div>
              <p className="font-bold">No transactions found</p>
              <p className="text-sm">Try adjusting your search filters or upload a statement.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
