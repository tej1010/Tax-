import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ShieldCheck, Download, Calendar, Info, Calculator, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TaxDetail() {
  const navigate = useNavigate();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8 pb-10"
    >
      <button 
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-2 text-[#94A3B8] hover:text-white transition-colors group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </button>

      <div className="flex flex-col md:flex-row justify-between gap-6 md:items-center">
        <div>
          <h1 className="text-4xl font-black tracking-tight">Tax Intelligence Report</h1>
          <p className="text-[#94A3B8] font-medium">Reporting Year 2024 • Quarterly Estimate Q2</p>
        </div>
        <button className="px-8 py-4 bg-[#22C55E] text-black rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]">
          <Download size={18} /> Export CPA Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 bg-white/5 border border-white/10 rounded-[32px] space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Calculator className="text-[#22C55E]" /> Calculation Logic
          </h3>
          <div className="space-y-4">
            <TaxRow label="Gross Gambling Winnings" value="$12,450.00" />
            <TaxRow label="Deductible Losses" value="($4,800.00)" isDeduction />
            <div className="h-px bg-white/10 my-2" />
            <TaxRow label="Net Taxable Income" value="$7,650.00" highlight />
          </div>
          
          <div className="p-6 bg-[#0B0E14] rounded-2xl border border-white/5 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-[#94A3B8]">Federal Tax Rate (Est.)</span>
              <span className="font-bold">24.0%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#94A3B8]">Effective State Rate (NY)</span>
              <span className="font-bold">6.5%</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-8 bg-white/5 border border-white/10 rounded-[32px] bg-gradient-to-br from-white/5 to-[#22C55E]/5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-4">Total Tax Liability</p>
            <h2 className="text-5xl font-black text-[#22C55E] mb-2 font-mono tracking-tighter">$2,333.25</h2>
            <p className="text-sm text-[#94A3B8]">Based on automated state-specific tax logic for your primary residence (New York).</p>
          </div>

          <div className="p-8 bg-blue-500/10 border border-blue-500/20 rounded-[32px] flex items-start gap-4">
            <Info className="text-blue-400 mt-1" size={24} />
            <div>
              <h4 className="font-bold text-blue-400 text-lg">Safe Harbor Notice</h4>
              <p className="text-sm text-blue-400/80 leading-relaxed">To avoid underpayment penalties, ensure your quarterly payments cover at least 90% of your 2024 liability or 100% of your 2023 tax.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 bg-white/5 border border-white/10 rounded-[32px]">
        <h3 className="text-xl font-bold mb-6">Recent Filings & Statements</h3>
        <div className="space-y-4">
          {[1,2,3].map(i => (
             <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/20 transition-all cursor-pointer group">
               <div className="flex items-center gap-4">
                 <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-[#94A3B8] group-hover:text-white">
                   <Calendar size={18} />
                 </div>
                 <div>
                   <p className="font-bold">2024 Q{4-i} Estimate</p>
                   <p className="text-[10px] text-[#94A3B8] font-bold uppercase">Filed March 1{i}, 2024</p>
                 </div>
               </div>
               <ExternalLink size={18} className="text-[#475569] group-hover:text-[#22C55E]" />
             </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function TaxRow({ label, value, isDeduction = false, highlight = false }: { label: string; value: string; isDeduction?: boolean; highlight?: boolean }) {
  return (
    <div className={`flex justify-between items-center ${highlight ? 'py-2' : ''}`}>
      <span className={`${highlight ? 'font-black text-lg' : 'text-sm font-medium'} text-[#94A3B8]`}>{label}</span>
      <span className={`${highlight ? 'font-black text-xl text-[#22C55E]' : 'text-sm font-bold'} ${isDeduction ? 'text-red-400' : ''}`}>
        {value}
      </span>
    </div>
  );
}
