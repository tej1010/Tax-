import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ShieldCheck, TrendingUp, Zap, PieChart, ChevronRight } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#0B0E14] overflow-hidden relative">
      {/* Background Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#22C55E]/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#22C55E]/5 blur-[120px] rounded-full" />

      {/* Header */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-[#22C55E] rounded-xl flex items-center justify-center font-bold text-black italic text-xl shadow-[0_0_20px_rgba(34,197,94,0.3)]">B</div>
          <span className="text-2xl font-bold tracking-tight">BetTax <span className="text-[#22C55E]">AI</span></span>
        </div>
        <Link to="/auth" className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all text-sm font-medium">
          Sign In
        </Link>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-[#22C55E]/10 border border-[#22C55E]/20 rounded-full text-[#22C55E] text-xs font-semibold mb-8"
        >
          <Zap size={14} />
          <span>NOW SUPPORTING DRAFTKINGS & FANDUEL</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-6xl md:text-8xl font-bold tracking-tight mb-8 leading-[0.9]"
        >
          Financial Intelligence <br /> 
          <span className="text-[#94A3B8]">for Sports Bettors.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-2xl text-lg text-[#94A3B8] mb-12"
        >
          Stop struggling with spreadsheets. Upload your sportsbook statements and let AI automate your P&L, tax liability, and betting analytics.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Link to="/auth" className="group relative px-10 py-5 bg-[#22C55E] text-black font-bold rounded-2xl text-lg shadow-[0_0_30px_rgba(34,197,94,0.4)] hover:scale-105 transition-all flex items-center gap-3">
            Get Started Free
            <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-40 w-full max-w-5xl">
          <FeatureCard 
            icon={<ShieldCheck className="text-[#22C55E]" size={32} />}
            title="Tax Intelligence"
            description="Automatically estimate state and federal gambling tax liabilities."
          />
          <FeatureCard 
            icon={<Zap className="text-[#22C55E]" size={32} />}
            title="AI Extraction"
            description="Our AI models parse thousands of transactions in seconds with 99.9% accuracy."
          />
          <FeatureCard 
            icon={<PieChart className="text-[#22C55E]" size={32} />}
            title="Visual Analytics"
            description="Deep dive into your betting trends with premium fintech-grade dashboards."
          />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <div className="p-8 bg-white/5 border border-white/10 rounded-3xl text-left hover:border-[#22C55E]/30 transition-all group">
      <div className="mb-6 p-3 bg-white/5 w-fit rounded-2xl group-hover:bg-[#22C55E]/10 transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-[#94A3B8] text-sm leading-relaxed">{description}</p>
    </div>
  );
}
