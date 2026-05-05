/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Recycle, 
  Lightbulb, 
  ShieldAlert, 
  MapPin, 
  Trash2, 
  ArrowRight,
  Loader2,
  AlertCircle,
  TrendingUp,
  LayoutDashboard,
  History,
  Crown,
  Lock,
  CheckCircle2,
  Leaf
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { getWasteGuide, WasteGuide } from './services/geminiService';
import { IMPACT_MOCK_DATA, CARBON_OFFSET_KG_PER_ITEM } from './constants';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemAnim = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [guide, setGuide] = useState<WasteGuide | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchedItem, setSearchedItem] = useState('');
  
  // Navigation & Premium State
  const [currentTab, setCurrentTab] = useState<'search' | 'impact'>('search');
  const [isPremium, setIsPremium] = useState(false);
  const [recycledLog, setRecycledLog] = useState<{item: string, date: string, type?: string}[]>([]);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const handleSearch = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const finalQuery = customQuery || query;
    if (!finalQuery.trim()) return;

    setLoading(true);
    setError(null);
    setSearchedItem(finalQuery);

    try {
      const result = await getWasteGuide(finalQuery);
      setGuide(result);
    } catch (err) {
      setError('Something went wrong. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const logRecycled = (item: string) => {
    setRecycledLog(prev => [{
      item,
      date: new Date().toLocaleDateString(),
      type: 'Other' // This could be inferred from Gemini response in a real app
    }, ...prev]);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  const carbonOffset = useMemo(() => (recycledLog.length * CARBON_OFFSET_KG_PER_ITEM).toFixed(1), [recycledLog]);

  const quickSearchTags = ['Coffee Grounds', 'Batteries', 'Pizza Boxes', 'Glass Bottles', 'Old Phone'];

  const upgradeToPro = () => {
    // Simulate payment
    setIsPremium(true);
    setCurrentTab('impact');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-emerald-100">
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div className="flex items-center gap-3">
            <motion.div 
              initial={{ rotate: -10, scale: 0.9 }}
              whileHover={{ rotate: 10, scale: 1.1 }}
              animate={{ rotate: 0, scale: 1 }}
              className="bg-emerald-600 p-2.5 rounded-xl text-white shadow-lg shadow-emerald-100 cursor-pointer"
              onClick={() => setCurrentTab('search')}
            >
              <Recycle size={24} strokeWidth={2.5} />
            </motion.div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">WasteWise</h1>
          </div>

          <nav className="flex items-center bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200">
            <button 
              onClick={() => setCurrentTab('search')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                currentTab === 'search' 
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-100' 
                : 'text-slate-500 hover:text-emerald-600'
              }`}
            >
              <Search size={18} />
              Search
            </button>
            <button 
              onClick={() => setCurrentTab('impact')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                currentTab === 'impact' 
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-100' 
                : 'text-slate-500 hover:text-emerald-600'
              }`}
            >
              <LayoutDashboard size={18} />
              My Impact
            </button>
            <div className="w-px h-6 bg-slate-200 mx-2" />
            <button 
              onClick={upgradeToPro}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all border ${
                isPremium 
                ? 'border-amber-200 bg-amber-50 text-amber-700' 
                : 'border-transparent text-amber-600 hover:bg-amber-50'
              }`}
            >
              {isPremium ? <CheckCircle2 size={18} /> : <Crown size={18} />}
              {isPremium ? 'PRO' : 'Upgrade'}
            </button>
          </nav>
        </header>

        {currentTab === 'search' ? (
          <>
            {/* Search Bar */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative mb-12"
            >
              <form onSubmit={handleSearch} className="relative">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What are you getting rid of?"
                  className="block w-full pl-14 pr-32 py-5 bg-white border-none rounded-2xl shadow-sm text-lg font-medium text-slate-900 ring-1 ring-slate-200 focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                />
                <button 
                  type="submit"
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" size={18} /> : <>Find Out <ArrowRight size={18} /></>}
                </button>
              </form>

              {/* Quick Tags */}
              <div className="mt-5 flex flex-wrap gap-2">
                {quickSearchTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      setQuery(tag);
                      handleSearch(undefined, tag);
                    }}
                    className="text-xs font-semibold px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all text-slate-500 hover:text-emerald-700 shadow-sm"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Loading/Error States */}
            <AnimatePresence>
              {loading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center py-20"
                >
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-emerald-100 rounded-full" />
                    <div className="absolute inset-0 border-4 border-emerald-600 rounded-full border-t-transparent animate-spin" />
                  </div>
                  <p className="mt-6 text-slate-400 font-medium animate-pulse">Analyzing materials...</p>
                </motion.div>
              )}

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-5 bg-rose-50 border border-rose-100 rounded-2xl text-rose-700 mb-8"
                >
                  <AlertCircle size={20} />
                  <p className="font-medium text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bento Results */}
            <AnimatePresence mode="wait">
              {guide && !loading && (
                <motion.div
                  key={searchedItem}
                  variants={container}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-12 auto-rows-min lg:grid-rows-6 gap-6"
                >
                  <div className="col-span-12 mb-2 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-800">
                      Insights for <span className="text-emerald-600 underline decoration-slate-200 underline-offset-4">{searchedItem}</span>
                    </h2>
                    <button 
                      onClick={() => logRecycled(searchedItem)}
                      className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-sm font-bold border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                    >
                      <CheckCircle2 size={18} />
                      Log as Recycled
                    </button>
                  </div>

                  {/* 1. Creative Upcycling */}
                  <motion.div 
                    variants={itemAnim} 
                    className="col-span-12 lg:col-span-7 lg:row-span-4 bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <span className="p-2.5 bg-amber-50 rounded-xl text-amber-600">
                        <Lightbulb size={22} />
                      </span>
                      <h3 className="text-lg font-bold text-slate-800 tracking-tight">Creative Upcycling</h3>
                    </div>
                    <div className="space-y-4">
                      {guide.upcycling.ideas.map((idea, i) => (
                        <div key={i} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-amber-200 transition-colors group">
                          <h4 className="font-bold text-amber-700 text-xs mb-1.5 uppercase tracking-wider flex items-center gap-2">
                            <span className="text-[10px] w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center">{i + 1}</span>
                            Idea
                          </h4>
                          <p className="text-sm text-slate-600 leading-relaxed font-medium">{idea}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* 2. Safety First */}
                  <motion.div 
                    variants={itemAnim}
                    className="col-span-12 lg:col-span-5 lg:row-span-3 bg-rose-50 rounded-3xl p-8 shadow-sm border border-rose-100"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <span className="p-2.5 bg-rose-600 rounded-xl text-white shadow-md shadow-rose-200">
                        <ShieldAlert size={22} />
                      </span>
                      <h3 className="text-lg font-bold text-rose-900 tracking-tight">Safety First</h3>
                    </div>
                    <ul className="space-y-4">
                      {guide.safety.hazards.map((hazard, i) => (
                        <li key={`h-${i}`} className="flex gap-4 items-start group">
                          <div className="mt-2 h-2 w-2 rounded-full bg-rose-400 shrink-0 ring-4 ring-rose-100" />
                          <p className="text-sm text-rose-800 leading-relaxed"><strong className="font-bold">Caution:</strong> {hazard}</p>
                        </li>
                      ))}
                      {guide.safety.precautions.map((p, i) => (
                        <li key={`p-${i}`} className="flex gap-4 items-start">
                          <div className="mt-2 h-2 w-2 rounded-full bg-rose-300 shrink-0 opacity-50" />
                          <p className="text-sm text-rose-700/80 italic leading-relaxed">{p}</p>
                        </li>
                      ))}
                    </ul>
                  </motion.div>

                  {/* 4. Local Disposal */}
                  <motion.div 
                    variants={itemAnim}
                    className="col-span-12 lg:col-span-5 lg:row-span-3 bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <span className="p-2.5 bg-sky-50 rounded-xl text-sky-600 border border-sky-100">
                          <MapPin size={22} />
                        </span>
                        <h3 className="text-lg font-bold text-slate-800 tracking-tight">Local Disposal</h3>
                      </div>
                      <div className="space-y-2 text-sm text-slate-600 mb-6">
                        {guide.disposal.locations.map((loc, i) => (
                          <p key={i} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100 group hover:bg-sky-50 hover:border-sky-100 transition-colors">
                            <span className="font-medium">{loc}</span> 
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100 uppercase tracking-tighter">Accepted</span>
                          </p>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <p className="text-[11px] text-slate-500 font-medium italic leading-relaxed">
                        {guide.disposal.notes}
                      </p>
                    </div>
                  </motion.div>

                  {/* 3. Recycling How-To */}
                  <motion.div 
                    variants={itemAnim}
                    className="col-span-12 lg:col-span-7 lg:row-span-2 bg-slate-900 rounded-3xl p-8 shadow-xl flex flex-col justify-center text-white"
                  >
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                      <span className="p-2.5 bg-emerald-600 rounded-xl text-white">
                        <Recycle size={20} />
                      </span>
                      Recycling How-To
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {guide.recycling.steps.slice(0, 3).map((step, i) => (
                        <div key={i} className="relative">
                          <span className="text-emerald-400 text-[10px] font-bold block mb-2 uppercase tracking-widest bg-emerald-400/10 w-fit px-2 py-0.5 rounded">Step 0{i + 1}</span>
                          <p className="text-xs text-slate-300 font-medium leading-relaxed">{step}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          /* Impact Dashboard */
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-12 auto-rows-min lg:grid-rows-6 gap-6"
          >
            {/* CO2 Counter */}
            <motion.div 
              variants={itemAnim}
              className="col-span-12 lg:col-span-4 lg:row-span-2 bg-emerald-600 rounded-3xl p-8 text-white flex flex-col justify-between shadow-lg shadow-emerald-100 overflow-hidden relative"
            >
              <div className="absolute -right-6 -top-6 text-emerald-500 opacity-20">
                <Leaf size={140} />
              </div>
              <div className="relative">
                <h3 className="text-sm font-bold uppercase tracking-widest opacity-80 mb-2">Personal Carbon Offset</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-6xl font-black">{carbonOffset}</span>
                  <span className="text-xl font-bold opacity-80">kg CO₂</span>
                </div>
              </div>
              <p className="text-xs font-medium opacity-70 mt-4 flex items-center gap-2 italic">
                <TrendingUp size={14} />
                Equivalent to planting {(Number(carbonOffset) / 20).toFixed(2)} trees this year.
              </p>
            </motion.div>

            {/* Recycling Log */}
            <motion.div 
              variants={itemAnim}
              className="col-span-12 lg:col-span-8 lg:row-span-3 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span className="p-2.5 bg-slate-50 rounded-xl text-slate-600">
                    <History size={22} />
                  </span>
                  <h3 className="text-lg font-bold text-slate-800 tracking-tight">Recycling Log</h3>
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{recycledLog.length} items logged</span>
              </div>
              
              <div className="flex-grow overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                {recycledLog.length > 0 ? recycledLog.map((log, i) => (
                  <motion.div 
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    key={i} 
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group hover:bg-emerald-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-emerald-600 group-hover:scale-110 transition-transform">
                        <Trash2 size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800 capitalize leading-none mb-1">{log.item}</p>
                        <p className="text-[10px] text-slate-400 font-medium">Logged on {log.date}</p>
                      </div>
                    </div>
                    <div className="text-[10px] font-bold text-emerald-600 bg-emerald-100/50 px-2.5 py-1 rounded-lg">
                      +0.5kg
                    </div>
                  </motion.div>
                )) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
                    <History size={48} className="opacity-10 mb-4" />
                    <p className="text-sm font-medium">Your recycling history will appear here.</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Waste Stats - Locked if not Premium */}
            <motion.div 
              variants={itemAnim}
              className="col-span-12 lg:col-span-12 lg:row-span-3 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative group"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <span className="p-2.5 bg-amber-50 rounded-xl text-amber-600">
                    <TrendingUp size={22} />
                  </span>
                  <h3 className="text-lg font-bold text-slate-800 tracking-tight">Waste Analytics</h3>
                </div>
                {!isPremium && (
                  <div className="flex items-center gap-2 bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider animate-pulse">
                    <Lock size={12} />
                    PRO Feature
                  </div>
                )}
              </div>

              <div className={`grid grid-cols-1 md:grid-cols-2 gap-12 transition-all duration-700 ${!isPremium ? 'blur-md grayscale opacity-40 pointer-events-none' : ''}`}>
                {/* Pie Chart */}
                <div className="h-[250px] relative">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center mb-4">Waste Composition</h4>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={IMPACT_MOCK_DATA.pie}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {IMPACT_MOCK_DATA.pie.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} 
                      />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Bar Chart */}
                <div className="h-[250px]">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center mb-4">Weekly Activity</h4>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={IMPACT_MOCK_DATA.bar}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B', fontWeight: 600 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B', fontWeight: 600 }} />
                      <Tooltip 
                        cursor={{ fill: 'rgba(16, 185, 129, 0.05)' }}
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} 
                      />
                      <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {!isPremium && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-10">
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white/90 backdrop-blur-sm p-10 rounded-[40px] shadow-2xl border border-amber-100 max-w-sm"
                  >
                    <div className="inline-flex items-center gap-2 bg-amber-400 text-white px-4 py-1.5 rounded-full text-xs font-black mb-6 shadow-lg shadow-amber-200 uppercase tracking-wider">
                      <Crown size={14} />
                      WasteWise Pro
                    </div>
                    <h4 className="text-2xl font-black text-slate-800 mb-2">Visualize Your Progress</h4>
                    <p className="text-sm text-slate-500 font-medium mb-8 leading-relaxed">
                      Unlock detailed analytics, custom recycling goals, and visual trend reports.
                    </p>
                    <button 
                      onClick={upgradeToPro}
                      className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-95 group shadow-xl shadow-slate-200"
                    >
                      <span className="text-amber-400">Unlock Pro</span>
                      <span className="opacity-40">•</span>
                      <span>$2</span>
                    </button>
                    <p className="mt-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest">One-time payment • Lifetime access</p>
                  </motion.div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* Success Toast */}
        <AnimatePresence>
          {showSuccessToast && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="fixed bottom-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 z-50 border border-slate-700"
            >
              <div className="bg-emerald-500 p-1 rounded-full text-white">
                <CheckCircle2 size={16} />
              </div>
              <p className="text-sm font-bold">Successfully logged to My Impact!</p>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="mt-20 py-8 text-center border-t border-slate-100">
          <p className="text-[11px] font-medium text-slate-400 tracking-wide">
            © 2026 WasteWise | Empowering Sustainable Living
          </p>
        </footer>
      </main>
    </div>
  );
}


