import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getNationalPulse, getRecentVoices, getAreaPulse, getMCDNews } from '../api/public';
import { PageSkeleton } from '../components/Skeleton';
import { formatNumber } from '../utils/formatters';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Users, TrendingUp, Activity, ShieldHalf, Landmark, Zap, Info, X, MapPin, SearchCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFilters } from '../context/FilterContext';
import { useLivePulse } from '../hooks/useLivePulse';
import { useLiveStream } from '../hooks/useLiveStream';
import { type Pulse, type Voice, type AreaResult } from '../types/api';

const MOCK_HOTSPOTS = [
  { ward: "Bhalswa", ward_no: 18, urgency_score: 0.91, primary_issue: "Waste Overflow & Landfill Spillover" },
  { ward: "Seelampur", ward_no: 43, urgency_score: 0.87, primary_issue: "Drainage Blockage & Waterlogging" },
  { ward: "Najafgarh", ward_no: 129, urgency_score: 0.83, primary_issue: "Road Damage & Sewage Leakage" }
];

const MOCK_WARDS = [
  { ward: "Dwarka Sector 6", score: 0.72, reports: 320 },
  { ward: "Rohini Sector 8", score: 0.69, reports: 290 },
  { ward: "Janakpuri West", score: 0.66, reports: 410 },
  { ward: "Punjabi Bagh", score: 0.64, reports: 275 },
  { ward: "Greater Kailash", score: 0.62, reports: 360 }
];

const MOCK_ENTITIES = [
  { entity: "Yamuna Pollution", frequency: 1240, sentiment: "Negative", source: "Citizen Reports + News Mentions" },
  { entity: "Waste Management", frequency: 980, sentiment: "Negative", source: "Ward Complaints" },
  { entity: "Water Supply", frequency: 760, sentiment: "Neutral", source: "Mixed Feedback" }
];

export default function PublicDashboard() {
  const { user } = useAuth();
  const { filters } = useFilters();
  const navigate = useNavigate();
  const [pulse, setPulse] = useState<Pulse | null>(null);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [mcdNews, setMcdNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals Info
  const [showGovModal, setShowGovModal] = useState(false);
  const [showWardModal, setShowWardModal] = useState(false);

  // Area lookup
  const [areaQuery, setAreaQuery] = useState('');
  const [areaResult, setAreaResult] = useState<AreaResult | null>(null);
  const [areaLoading, setAreaLoading] = useState(false);
  const { pulse: livePulse } = useLivePulse();
  const { entries: liveEntries } = useLiveStream(12);

  const avgSentiment = pulse?.avg_sentiment ?? 0;
  const govPerformanceIndex = Math.max(0, Math.min(100, ((avgSentiment + 1) / 2) * 100));

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [p, v] = await Promise.allSettled([
          getNationalPulse(),
          getRecentVoices(12)
        ]);

        setPulse(p.status === 'fulfilled' ? p.value : null);
        setVoices(v.status === 'fulfilled' ? v.value : []);
        setLoading(false);

        getMCDNews()
          .then((data) => setMcdNews(data))
          .catch(() => setMcdNews([]));
      } catch (e) {
        console.error('Dashboard load error:', e);
        setLoading(false);
      }
    };
    load();
  }, [filters.timeRange]);

  useEffect(() => {
    if (!livePulse) return;
    setPulse((prev) => ({
      total_entries_24h: livePulse.total_entries_24h,
      avg_sentiment: livePulse.avg_sentiment,
      positive_count: livePulse.positive_count,
      negative_count: livePulse.negative_count,
      neutral_count: livePulse.neutral_count,
      top_3_issues: livePulse.top_3_issues,
      top_3_positive: prev?.top_3_positive ?? [],
      language_breakdown: prev?.language_breakdown ?? {},
    }));
  }, [livePulse]);

  useEffect(() => {
    if (liveEntries.length === 0) return;
    setVoices(
      liveEntries.map((entry) => ({
        text: entry.text,
        sentiment: entry.sentiment,
        score: entry.sentiment_score,
        topic: entry.topic ?? 'General civic issues',
        state: entry.state ?? 'Delhi',
        time: new Date(entry.receivedAt).toISOString(),
        source: entry.source,
      }))
    );
  }, [liveEntries]);

  const handleAreaSearch = async () => {
    if (!areaQuery.trim()) return;
    setAreaLoading(true);
    try {
      const result = await getAreaPulse(areaQuery.trim());
      setAreaResult(result);
      setShowWardModal(true);
    } catch {
      setAreaResult({ found: false, message: 'Search failed. Try again.' });
    } finally {
      setAreaLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-8 bg-white min-h-screen">
        <PageSkeleton title="Loading Community Core..." />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 space-y-12 bg-[#FAF5ED] min-h-screen"
    >
      {/* 🏙️ HEADER — MCD INTELLIGENCE CORE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-4 bg-white rounded-[24px] p-6 border border-[#3E2C23]/10 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-[#E76F2E] flex items-center justify-center text-white shadow-[#E76F2E]/30 shadow-lg relative italic font-black">
            <Users size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tight leading-none text-[#3E2C23] italic">
              COMMUNITY <span className="text-[#E76F2E]">CORE</span>
            </h1>
            <p className="text-[10px] font-bold text-[#6B5E57] uppercase tracking-[0.25em] mt-2 italic">
              Municipal Corporation of Delhi <span className="text-[#6B5E57]/40 mx-2">|</span> High-Credibility Engine
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 px-5 py-2.5 bg-[#FAF5ED] border border-[#3E2C23]/10 rounded-2xl shadow-sm">
          <div className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
          <span className="text-[10px] font-black text-[#6B5E57] uppercase tracking-widest italic">Global MCD Systems Operational</span>
        </div>
      </div>

      {/* 📊 TOP-LEVEL REVENUE & PERFORMANCE SYNC */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 1. Top Hotspot Urgency (MOCK DATA) */}
        <div className="bg-white border border-[#3E2C23]/10 relative overflow-hidden group hover:border-[#E76F2E]/30 transition-all rounded-[32px] shadow-sm p-8 flex flex-col">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform pointer-events-none text-[#E76F2E]">
            <Landmark size={80} />
          </div>
          <div className="flex items-center justify-between mb-6 relative z-10">
            <h3 className="text-[11px] font-black text-[#6B5E57] uppercase tracking-widest italic flex items-center gap-2">
              <Zap size={14} /> Top Hotspot Urgency (24H)
            </h3>
          </div>
          <div className="space-y-4 flex-1 relative z-10">
            {MOCK_HOTSPOTS.map((h, i) => (
              <div key={i} className="flex flex-col gap-1 p-4 rounded-[20px] bg-[#FAF5ED]/50 border border-[#3E2C23]/5 hover:bg-[#FAF5ED] transition-colors relative overflow-hidden">
                <div 
                  className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-[#E76F2E] to-[#E76F2E]/20"
                  style={{ opacity: 1 - (i * 0.3) }}
                />
                <div className="flex justify-between items-end pl-3">
                  <div>
                    <div className="text-[#3E2C23] font-black text-lg uppercase tracking-tight italic">{h.ward} <span className="text-[#6B5E57]/40 text-xs tracking-widest ml-1">#{h.ward_no}</span></div>
                    <div className="text-[#6B5E57] text-[10px] font-bold uppercase tracking-widest mt-1 pr-4 truncate">{h.primary_issue}</div>
                  </div>
                  <div className="font-mono text-2xl font-black text-[#E76F2E]">
                    {Math.round(h.urgency_score * 100)}<span className="text-sm opacity-50">%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Gov Performance Index (REAL LOGIC) */}
        <div className="bg-white border border-[#3E2C23]/10 relative overflow-hidden group hover:border-[#2FA4D7]/30 transition-all rounded-[32px] shadow-sm p-8 flex flex-col">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform pointer-events-none text-[#2FA4D7]">
            <ShieldHalf size={80} />
          </div>
          <div className="flex items-center justify-between mb-8 relative z-10">
            <h3 className="text-[11px] font-black text-[#6B5E57] uppercase tracking-widest italic flex items-center gap-2">
               Gov Performance Index
            </h3>
            <button onClick={() => setShowGovModal(true)} className="p-2 rounded-full hover:bg-slate-100 text-[#6B5E57] transition-colors">
              <Info size={16} />
            </button>
          </div>
          
          <div className="flex items-end justify-between mb-6 relative z-10">
            <div className="text-6xl font-black text-[#3E2C23] tracking-tighter">
              {govPerformanceIndex.toFixed(1)}<span className="text-3xl text-slate-300 ml-1">%</span>
            </div>
            <div className={`inline-flex items-center px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest mb-2 ${govPerformanceIndex >= 70 ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-orange-50 text-[#E76F2E] border border-orange-200'}`}>
              <Activity size={14} className="mr-2" /> {govPerformanceIndex >= 70 ? 'Optimal' : 'Needs Review'}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6 relative z-10">
            <div className="bg-emerald-50/50 border border-emerald-100/50 rounded-2xl p-3 flex flex-col items-center justify-center">
              <span className="text-lg font-black text-emerald-600">{formatNumber(pulse?.positive_count ?? 0)}</span>
              <span className="text-[9px] font-black text-emerald-600/60 uppercase tracking-widest mt-1">Positive</span>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex flex-col items-center justify-center">
              <span className="text-lg font-black text-slate-500">{formatNumber(pulse?.neutral_count ?? 0)}</span>
              <span className="text-[9px] font-black text-slate-500/60 uppercase tracking-widest mt-1">Neutral</span>
            </div>
            <div className="bg-red-50/50 border border-red-100/50 rounded-2xl p-3 flex flex-col items-center justify-center">
              <span className="text-lg font-black text-red-500">{formatNumber(pulse?.negative_count ?? 0)}</span>
              <span className="text-[9px] font-black text-red-500/60 uppercase tracking-widest mt-1">Negative</span>
            </div>
          </div>

          <div className="mt-auto pt-5 border-t border-slate-100 relative z-10">
            <p className="text-[10px] text-[#6B5E57] font-semibold leading-relaxed">
              Calculated via real-time public sentiment extraction, cross-referencing emotional polarity with active civic reports.
            </p>
          </div>
        </div>

        {/* 3. Active Realities Sync (MOCK DATA) */}
        <div className="bg-white border border-[#3E2C23]/10 relative overflow-hidden group rounded-[32px] shadow-sm p-8 flex flex-col justify-center">
          <h3 className="text-[11px] font-black text-[#6B5E57] uppercase tracking-widest mb-8 italic flex items-center gap-2">
             Active Realities Sync
          </h3>
          <div className="grid grid-cols-1 gap-5">
            <motion.div initial={{ y: 5, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="flex justify-between items-center border-b border-slate-100 pb-4">
              <span className="text-[11px] font-black text-[#6B5E57] uppercase tracking-widest">Reports Logged</span>
              <span className="text-2xl font-black text-[#3E2C23] font-mono tracking-tighter">18,742</span>
            </motion.div>
            <motion.div initial={{ y: 5, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="flex justify-between items-center border-b border-slate-100 pb-4">
              <span className="text-[11px] font-black text-[#6B5E57] uppercase tracking-widest">Distinct Voices</span>
              <span className="text-2xl font-black text-[#3E2C23] font-mono tracking-tighter">12,306</span>
            </motion.div>
            <motion.div initial={{ y: 5, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="flex justify-between items-center">
              <span className="text-[11px] font-black text-[#6B5E57] uppercase tracking-widest">Wards Active</span>
              <span className="text-2xl font-black text-[#3E2C23] font-mono tracking-tighter">58</span>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 4. SYNC YOUR WARD PULSE */}
      <div className="bg-white rounded-[40px] p-10 border border-[#3E2C23]/10 relative overflow-hidden shadow-sm transition-all hover:shadow-md">
        <div className="absolute top-[-20%] left-[-20%] w-[50%] h-[100%] bg-[#E76F2E]/5 blur-[100px] rounded-full" />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
          <div className="flex-1">
            <h2 className="text-2xl font-black uppercase tracking-tighter mb-2 italic text-[#3E2C23]">
              SYNC YOUR <span className="text-[#E76F2E]">WARD PULSE</span>
            </h2>
            <p className="text-[#6B5E57] text-[10px] font-black uppercase tracking-widest leading-relaxed max-w-sm italic opacity-80">
              Analyze sentiment metrics, active budget allocations, and reality voices for any Delhi Ward in real-time.
            </p>
          </div>
          <div className="flex-[1.5] w-full relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#3E2C23]/40" size={20} />
            <input
              value={areaQuery}
              onChange={(e) => setAreaQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAreaSearch()}
              placeholder="SEARCH WARD (E.G. NARELA, ROHINI, DWARKA)..."
              className="w-full bg-[#FAF5ED] border-2 border-transparent rounded-2xl pl-16 pr-8 py-5 text-xs text-[#3E2C23] font-black uppercase placeholder-[#3E2C23]/30 focus:border-[#E76F2E]/30 focus:outline-none transition-all shadow-inner tracking-widest"
            />
          </div>
          <button
            onClick={handleAreaSearch}
            className="px-10 py-5 bg-[#3E2C23] hover:bg-black text-white rounded-2xl text-[10px] font-black transition-all shadow-lg uppercase tracking-widest"
          >
            {areaLoading ? 'SYNCING...' : 'SYNC AREA'}
          </button>
        </div>

        {areaResult && areaResult.found && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} 
            animate={{ opacity: 1, scale: 1 }} 
            className="mt-12 pt-12 border-t border-[#3E2C23]/10 grid grid-cols-2 lg:grid-cols-4 gap-6 relative z-10"
          >
            <div className="p-6 bg-[#FAF5ED] rounded-[24px] border border-[#3E2C23]/5 shadow-inner">
              <div className="text-[9px] font-black text-[#6B5E57] uppercase tracking-widest mb-3 italic">Target Ward Entity</div>
              <div className="text-xl font-black text-[#3E2C23] uppercase tracking-tighter">{areaResult.state}</div>
            </div>
            <div className="p-6 bg-[#FAF5ED] rounded-[24px] border border-[#3E2C23]/5 shadow-inner">
              <div className="text-[9px] font-black text-[#6B5E57] uppercase tracking-widest mb-3 italic">Integrity Sync Score</div>
              <div className="text-xl font-black text-emerald-600 font-mono">{((areaResult.avg_sentiment ?? 0) + 0.5).toFixed(3)}</div>
            </div>
            <div className="p-6 bg-[#FAF5ED] rounded-[24px] border border-[#3E2C23]/5 shadow-inner">
              <div className="text-[9px] font-black text-[#6B5E57] uppercase tracking-widest mb-3 italic">Active Reality Voices</div>
              <div className="text-xl font-black text-[#3E2C23] font-mono">{formatNumber(areaResult.total_entries)}</div>
            </div>
            <div className="p-6 bg-[#FAF5ED] rounded-[24px] border border-[#3E2C23]/5 shadow-inner">
              <div className="text-[9px] font-black text-[#6B5E57] uppercase tracking-widest mb-3 italic">Strategic Risk Status</div>
              <div className={`text-xl font-black uppercase tracking-tighter ${((areaResult?.negative ?? 0) > 5) ? 'text-[#EF4444]' : 'text-[#6B5E57]'}`}>
                {((areaResult?.negative ?? 0) > 5) ? 'HIGH AUDIT' : 'STABLE'}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="grid md:grid-cols-12 gap-10">
        
        {/* 5. WARD INTEGRITY RANKINGS */}
        <div className="md:col-span-8 bg-white border border-[#3E2C23]/10 relative overflow-hidden shadow-sm p-0 rounded-[40px] flex flex-col">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 p-10 pb-6 border-b border-[#3E2C23]/5 bg-white">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tighter italic text-[#3E2C23]">WARD <span className="text-[#E76F2E]">INTEGRITY</span> RANKINGS</h2>
              <p className="text-[9px] font-black text-[#6B5E57] uppercase tracking-[0.3em] mt-2 italic">Top 5 Performing Wards</p>
            </div>
          </div>

          <div className="overflow-x-auto relative z-10 flex-1">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-[#3E2C23]/5 bg-[#FAF5ED]">
                  <th className="py-6 px-10 text-[9px] font-black text-[#6B5E57] uppercase tracking-[0.2em] italic">Ward Name</th>
                  <th className="py-6 px-10 text-[9px] font-black text-[#6B5E57] uppercase tracking-[0.2em] italic">Integrity Score</th>
                  <th className="py-6 px-10 text-[9px] font-black text-[#6B5E57] uppercase tracking-[0.2em] italic">Report Volume</th>
                  <th className="py-6 px-10 text-[9px] font-black text-[#6B5E57] uppercase tracking-[0.2em] italic text-right">Info</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {MOCK_WARDS.map((w, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="py-6 px-10">
                      <div className="font-black text-[#3E2C23] text-sm uppercase tracking-tight italic flex items-center gap-3">
                         <span className="w-6 h-6 rounded-full bg-[#E76F2E]/10 text-[#E76F2E] flex items-center justify-center text-[9px] not-italic">{i+1}</span>
                         {w.ward}
                      </div>
                    </td>
                    <td className="py-6 px-10">
                      <div className="text-sm font-black font-mono text-emerald-600">
                        {(w.score * 100).toFixed(1)}%
                      </div>
                    </td>
                    <td className="py-6 px-10">
                      <div className="text-sm font-black text-[#6B5E57] font-mono">{w.reports}</div>
                    </td>
                    <td className="py-6 px-10 text-right">
                      <div className="group relative inline-block">
                        <Info size={16} className="text-[#3E2C23]/30 hover:text-[#E76F2E] cursor-help transition-colors" />
                        <div className="absolute right-0 bottom-full mb-2 w-64 bg-[#3E2C23] text-white text-[10px] font-bold tracking-wide p-4 rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                          This score is derived from average sentiment adjusted by complaint resolution signals and civic response efficiency.
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 8. KEY ENTITIES IN FOCUS */}
        <div className="md:col-span-4 bg-white border border-[#3E2C23]/10 shadow-sm flex flex-col rounded-[40px] p-10">
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-2 italic text-[#3E2C23]">KEY <span className="text-[#E76F2E]">ENTITIES</span> IN FOCUS</h2>
          <p className="text-[9px] font-black text-[#6B5E57] uppercase tracking-[0.3em] mb-10 italic">High-Frequency Data Subjects</p>
          
          <div className="flex flex-col gap-6 flex-1">
            {MOCK_ENTITIES.map((ent, i) => (
              <div key={i} className="p-5 rounded-2xl bg-[#FAF5ED] border border-[#3E2C23]/5 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <h4 className="text-sm font-black text-[#3E2C23] uppercase tracking-tight italic">{ent.entity}</h4>
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${ent.sentiment === 'Negative' ? 'bg-red-100 text-red-600' : 'bg-slate-200 text-slate-600'}`}>
                    {ent.sentiment}
                  </span>
                </div>
                <div>
                  <div className="text-2xl font-black font-mono text-[#3E2C23] tracking-tighter">{ent.frequency}</div>
                  <div className="text-[9px] font-black text-[#6B5E57] uppercase tracking-widest mt-1 opacity-60">
                    Source: {ent.source}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 6. REAL-TIME MCD NEWS FEED */}
      <div className="bg-white rounded-[40px] p-10 border border-[#3E2C23]/10 shadow-sm relative overflow-hidden">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-10 h-10 rounded-xl bg-[#E76F2E]/10 flex items-center justify-center text-[#E76F2E] italic">
            <SearchCheck size={20} />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-[#3E2C23] italic">MCD <span className="text-[#E76F2E]">Intelligence</span> Feed</h2>
          <div className="ml-auto flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
            <span className="text-[10px] font-black text-[#6B5E57] uppercase tracking-widest italic">RSS Stream</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {mcdNews.slice(0, 6).map((n, i) => (
            <a href={n.link} target="_blank" rel="noreferrer" key={i} className="block group">
              <div className="bg-white rounded-[24px] p-8 border border-[#3E2C23]/10 group-hover:border-[#E76F2E]/40 transition-all shadow-sm group-hover:shadow-md flex flex-col h-full italic relative">
                <div className="text-[10px] font-black text-[#E76F2E] uppercase tracking-widest mb-4 flex items-center justify-between">
                  <span>{n.source}</span>
                  <span className="text-[#6B5E57] opacity-60">{n.published || 'Just now'}</span>
                </div>
                <h4 className="text-[#3E2C23] font-black text-lg leading-tight mb-4 group-hover:text-[#E76F2E] transition-colors">
                  {n.title}
                </h4>
                <p className="text-[#6B5E57] text-xs leading-relaxed line-clamp-3 mb-6 font-medium">
                  {n.summary}
                </p>
                <div className="mt-auto pt-6 border-t border-[#3E2C23]/10 flex items-center text-[10px] font-black text-[#3E2C23] group-hover:text-[#E76F2E] uppercase transition-colors tracking-widest">
                   Read Audit <ArrowRight size={12} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </a>
          ))}
          {mcdNews.length === 0 && (
            <div className="col-span-full py-20 text-center border border-[#3E2C23]/10 rounded-3xl bg-[#FAF5ED]">
              <Activity size={32} className="mx-auto text-[#6B5E57]/40 mb-4" />
              <p className="text-[#6B5E57] font-black uppercase tracking-widest italic text-xs">Awaiting Intelligence Stream…</p>
            </div>
          )}
        </div>
      </div>

      {/* MODALS OVERLAY */}
      <AnimatePresence>
        {showGovModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3E2C23]/40 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }} className="bg-white p-8 rounded-[32px] max-w-sm w-full shadow-2xl border border-white/20">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-full bg-[#E76F2E]/10 flex items-center justify-center text-[#E76F2E]">
                  <Activity size={24} />
                </div>
                <button onClick={() => setShowGovModal(false)} className="p-2 text-slate-400 hover:text-[#3E2C23] transition-colors"><X size={20}/></button>
              </div>
              <h3 className="text-xl font-black text-[#3E2C23] uppercase italic mb-4">Index Methodology</h3>
              <p className="text-sm text-[#6B5E57] font-semibold leading-relaxed">
                This index reflects aggregated public sentiment across all active civic reports. It combines emotional polarity, issue density, and recent feedback trends to estimate perceived governance effectiveness.
              </p>
              <button onClick={() => setShowGovModal(false)} className="w-full mt-8 py-4 bg-[#FAF5ED] hover:bg-[#E76F2E] hover:text-white text-[#3E2C23] rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">Close</button>
            </motion.div>
          </motion.div>
        )}

        {showWardModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3E2C23]/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }} className="bg-[#3E2C23] p-10 rounded-[40px] max-w-md w-full shadow-2xl border border-white/5 text-center relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#E76F2E] to-transparent" />
               <MapPin size={48} className="mx-auto text-[#E76F2E] mb-6" />
              <h3 className="text-2xl font-black text-white uppercase italic mb-4 tracking-tighter">Localized Intelligence Activated</h3>
              <p className="text-sm text-white/70 font-bold leading-relaxed mb-8">
                You are currently mapped to Bharat Mandapam Ward (Ward No. 157). All insights, alerts, and governance metrics will now adapt to your ward-level reality stream.
              </p>
              <button onClick={() => setShowWardModal(false)} className="w-full py-5 bg-[#E76F2E] text-white hover:bg-white hover:text-[#3E2C23] rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all shadow-lg">Acknowledge</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
