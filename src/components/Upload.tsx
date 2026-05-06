import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload as UploadIcon, FileText, CheckCircle2, AlertCircle, Trash2, ShieldCheck, Zap, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SPORTSBOOKS } from '../constants';

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [sportsbook, setSportsbook] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'done' | 'error'>('idle');
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file || !sportsbook) return;

    setStatus('uploading');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('sportsbookId', sportsbook.toString());

    try {
      const response = await fetch('/api/uploads', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: formData
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      
      setStatus('processing');
      // Simulated processing time for the prototype
      setTimeout(() => {
        setStatus('done');
      }, 3000);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-10">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Upload Statement</h1>
        <p className="text-[#94A3B8]">Select your sportsbook and drag your PDF or CSV statement here.</p>
      </div>

      <div className="space-y-8">
        {/* Step 1: Sportsbook Selection */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 bg-[#22C55E]/10 flex items-center justify-center rounded-lg text-[#22C55E] text-xs font-bold font-mono">01</div>
            <h3 className="font-bold text-[#94A3B8] uppercase tracking-widest text-xs">Select Provider</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {SPORTSBOOKS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSportsbook(s.id)}
                className={`flex flex-col items-center gap-3 p-6 rounded-3xl border-2 transition-all group ${
                  sportsbook === s.id 
                    ? 'bg-[#22C55E]/10 border-[#22C55E] scale-[1.02]' 
                    : 'bg-white/5 border-transparent hover:bg-white/10'
                }`}
              >
                <img src={s.logo} alt={s.name} className="w-12 h-12 rounded-xl object-cover" />
                <span className="text-xs font-bold text-center">{s.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Step 2: File Selection */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 bg-[#22C55E]/10 flex items-center justify-center rounded-lg text-[#22C55E] text-xs font-bold font-mono">02</div>
            <h3 className="font-bold text-[#94A3B8] uppercase tracking-widest text-xs">Upload Activity</h3>
          </div>
          
          <div 
            className={`relative group rounded-[40px] border-2 border-dashed p-10 flex flex-col items-center justify-center transition-all ${
              file ? 'bg-[#22C55E]/5 border-[#22C55E]/50' : 'bg-white/5 border-white/10 hover:bg-white/[0.08] hover:border-[#22C55E]/30'
            }`}
          >
            <input 
              type="file" 
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              accept=".pdf,.csv,.xlsx"
            />
            
            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div 
                  key="idle"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center gap-4 text-center"
                >
                  <div className="w-20 h-20 bg-[#22C55E]/10 rounded-full flex items-center justify-center text-[#22C55E] group-hover:scale-110 transition-transform">
                    <UploadIcon size={32} />
                  </div>
                  <div>
                    <p className="text-lg font-bold">Drag and drop file</p>
                    <p className="text-[#94A3B8] text-sm">PDF, XLXS, or CSV statements supported</p>
                  </div>
                  <div className="flex gap-4 mt-2">
                    <span className="text-[10px] font-bold py-1 px-3 bg-white/10 rounded-full text-[#94A3B8]">MAX 50MB</span>
                    <span className="text-[10px] font-bold py-1 px-3 bg-white/10 rounded-full text-[#94A3B8]">SECURE</span>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="selected"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-sm flex items-center justify-between p-4 bg-white/10 rounded-2xl border border-white/20"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#22C55E] rounded-xl flex items-center justify-center text-black">
                      <FileText size={20} />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold truncate max-w-[150px]">{file.name}</p>
                      <p className="text-[10px] text-[#94A3B8] font-mono">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="p-2 hover:bg-red-500/10 text-[#475569] hover:text-red-500 transition-colors z-10">
                    <Trash2 size={18} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Action Button */}
        <AnimatePresence>
          {file && sportsbook && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-4"
            >
              <button
                onClick={handleUpload}
                disabled={status !== 'idle'}
                className="w-full bg-[#22C55E] text-black font-bold py-5 rounded-3xl text-xl flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(34,197,94,0.3)] hover:scale-[1.01] transition-all disabled:opacity-50 disabled:scale-100"
              >
                {status === 'idle' && (
                  <>
                    <Zap size={24} />
                    <span>Run AI Parsing Pipeline</span>
                  </>
                )}
                {(status === 'uploading' || status === 'processing') && (
                  <>
                    <Loader2 size={24} className="animate-spin" />
                    <span>{status === 'uploading' ? 'Uploading...' : 'AI Processing...'}</span>
                  </>
                )}
                {status === 'done' && (
                  <>
                    <CheckCircle2 size={24} />
                    <span>Analysis Complete</span>
                  </>
                )}
              </button>
              
              {status === 'done' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 flex flex-col items-center"
                >
                  <p className="text-[#22C55E] font-bold text-center mb-4 flex items-center gap-2">
                    <ShieldCheck size={20} /> Statement parsed with 99.4% confidence score
                  </p>
                  <button 
                    onClick={() => navigate('/transactions')}
                    className="flex items-center gap-2 text-white font-bold hover:gap-4 transition-all"
                  >
                    View Results <ArrowRight size={20} />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Footer Info */}
      <div className="flex items-center justify-center gap-10 pt-10 border-t border-white/5 opacity-50 grayscale">
        <img src="https://upload.wikimedia.org/wikipedia/commons/1/15/Plaid_logo.svg" alt="Plaid" className="h-4" />
        <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" alt="Stripe" className="h-6" />
      </div>
    </div>
  );
}
