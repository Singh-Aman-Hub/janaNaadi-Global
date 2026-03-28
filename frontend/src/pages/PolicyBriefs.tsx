import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { listBriefs, getBriefDetail, generateBrief, getDistricts, getConstituencies, getWards } from '../api/admin';
import { getStateRankings } from '../api/public';
import BriefViewer from '../components/BriefViewer';
import { formatDate } from '../utils/formatters';
import { Search, Printer, FileText, Sparkles, ChevronRight, Activity, Zap, Layers } from 'lucide-react';
import { type BriefSummary, type GeoOption } from '../types/api';

export default function PolicyBriefs() {
  const [briefs, setBriefs] = useState<BriefSummary[]>([]);
  const [selectedBrief, setSelectedBrief] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [states, setStates] = useState<GeoOption[]>([]);
  const [briefSearch, setBriefSearch] = useState('');

  // Generate form state — scope + cascading parent selectors
  const [genScope, setGenScope] = useState('state');
  const [genScopeId, setGenScopeId] = useState('');
  // cascade parents
  const [selStateId, setSelStateId] = useState('');
  const [selDistrictId, setSelDistrictId] = useState('');
  const [selConstId, setSelConstId] = useState('');
  // cascading options
  const [districts, setDistricts] = useState<GeoOption[]>([]);
  const [constituencies, setConstituencies] = useState<GeoOption[]>([]);
  const [wards, setWards] = useState<GeoOption[]>([]);
  // loading states for each level
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingConst, setLoadingConst] = useState(false);
  const [loadingWards, setLoadingWards] = useState(false);

  const [mockDb, setMockDb] = useState<any[]>([]);

  useEffect(() => {
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString();
    
    setMockDb([
      {
        id: 'mock-1',
        title: 'North Zone Sanitation & Waste Alert',
        summary: 'A critical analysis of the North Zone indicates a severe waste management backlog, notably around the Bhalswa area. Citizen sentiment remains predominantly negative due to unseasonal rain exacerbating open dumping.',
        scope: 'district',
        scope_name: 'North Zone',
        key_findings: [
          { finding: 'Open garbage dumps spreading uncontrollably due to rains.', sentiment: 'negative', topic: 'Waste Management', evidence_count: 420 },
          { finding: 'Immediate health hazard warnings issued by local clinics.', sentiment: 'negative', topic: 'Healthcare', evidence_count: 156 }
        ],
        recommendations: [
          { action: 'Deploy emergency cleanup crew to Bhalswa.', priority: 'high', rationale: 'Prevent immediate outbreak of vector-borne diseases.' },
          { action: 'Increase truck dispatch frequency by 2x.', priority: 'medium', rationale: 'Clear the existing backlog before the weekend.' }
        ],
        raw_stats: { total: 1205, positive: 150, negative: 850, neutral: 205, avg_score: -0.65 },
        generated_at: yesterday
      },
      {
        id: 'mock-2',
        title: 'NCT Delhi General Traffic & Infrastructure Matrix',
        summary: 'A comprehensive overview of National Capital Territory infrastructure complaints up to yesterday. The primary concern is road degradation and severe traffic bottlenecks at key intersections.',
        scope: 'state',
        scope_name: 'NCT Delhi (All Zones)',
        key_findings: [
          { finding: 'Major potholes reported on Outer Ring Road causing immense delays.', sentiment: 'negative', topic: 'Road Repair', evidence_count: 890 },
          { finding: 'New smart traffic lights explicitly reducing wait time by 15% during peak hours.', sentiment: 'positive', topic: 'Traffic Congestion', evidence_count: 340 }
        ],
        recommendations: [
          { action: 'Initiate patchwork repair on Outer Ring Road.', priority: 'high', rationale: 'Minimize accidents and traffic stalling during monsoon season.' },
          { action: 'Expand smart traffic lights to 50 more junctions.', priority: 'low', rationale: 'Proven to ease congestion and improve long-term citizen sentiment.' }
        ],
        raw_stats: { total: 4500, positive: 1200, negative: 2100, neutral: 1200, avg_score: -0.15 },
        generated_at: twoDaysAgo
      }
    ]);

    getStateRankings().then((data: any[]) => {
      setStates(data.map((s: any) => ({ id: s.state_id, name: s.state })));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    loadBriefs();
  }, [mockDb]);

  const changeScope = (scope: string) => {
    setGenScope(scope);
    setGenScopeId('');
    setSelStateId('');
    setSelDistrictId('');
    setSelConstId('');
    setDistricts([]);
    setConstituencies([]);
    setWards([]);
  };

  const handleStateSelect = async (stateId: string) => {
    setSelStateId(stateId);
    setSelDistrictId('');
    setSelConstId('');
    setGenScopeId('');
    setDistricts([]);
    setConstituencies([]);
    setWards([]);
    if (!stateId) return;
    setLoadingDistricts(true);
    try {
      const data = await getDistricts(Number(stateId));
      setDistricts(data);
    } finally {
      setLoadingDistricts(false);
    }
    if (genScope === 'district') setGenScopeId('');
  };

  const handleDistrictSelect = async (districtId: string) => {
    setSelDistrictId(districtId);
    setSelConstId('');
    setGenScopeId('');
    setConstituencies([]);
    setWards([]);
    if (!districtId) return;
    if (genScope === 'district') {
      setGenScopeId(districtId);
      return;
    }
    setLoadingConst(true);
    try {
      const data = await getConstituencies(Number(districtId));
      setConstituencies(data);
    } finally {
      setLoadingConst(false);
    }
  };

  const handleConstSelect = async (constId: string) => {
    setSelConstId(constId);
    setGenScopeId('');
    setWards([]);
    if (!constId) return;
    if (genScope === 'constituency') {
      setGenScopeId(constId);
      return;
    }
    setLoadingWards(true);
    try {
      const data = await getWards(Number(constId));
      setWards(data);
    } finally {
      setLoadingWards(false);
    }
  };

  const loadBriefs = async () => {
    setLoading(true);
    setTimeout(() => {
      setBriefs(mockDb.map(b => ({
        id: b.id,
        title: b.title,
        scope: b.scope,
        scope_name: b.scope_name,
        generated_at: b.generated_at
      })));
      setLoading(false);
    }, 400);
  };

  const viewBrief = async (id: string) => {
    const brief = mockDb.find(b => b.id === id);
    if (brief) setSelectedBrief(brief);
  };

  const handleGenerate = async () => {
    if (!genScopeId) return;
    setGenerating(true);
    
    setTimeout(() => {
      const scopeNameMap: Record<string, string> = {
        'nct-delhi': 'NCT Delhi (All Zones)',
        'north': 'North Zone', 'south': 'South Zone', 'east': 'East Zone', 'west': 'West Zone', 'central': 'Central Zone',
        'najafgarh': 'Najafgarh Zone', 'rohini': 'Rohini Zone', 'narela': 'Narela Zone', 'karol-bagh': 'Karol Bagh Zone', 'civil-lines': 'Civil Lines Zone',
        'w18': 'Bhalswa Ward', 'gk': 'Greater Kailash', 'hk': 'Hauz Khas',
        'nj1': 'Najafgarh Town', 'dw1': 'Dwarka Sector 1-5',
        'w43': 'Seelampur Ward', 'mv': 'Mayur Vihar',
        'bw': 'Bawana', 'nr': 'Narela',
        'kb': 'Karol Bagh', 'rn': 'Rajendra Nagar'
      };
      
      const sName = scopeNameMap[genScopeId] || `Target Entity (${genScopeId})`;
      const isNegative = Math.random() > 0.4;
      const tVoices = Math.floor(Math.random() * 5000) + 500;
      
      const newBrief = {
        id: `mock-gen-${Date.now()}`,
        title: `${sName} ${isNegative ? 'Critical' : 'Operational'} Intelligence Report`,
        summary: `Real-time synthesis up to yesterday for ${sName}. The data highlights significant citizen activity regarding municipal services. The overarching tone is ${isNegative ? 'concerning, requiring immediate intervention' : 'stable, with some areas of improvement'}.`,
        scope: genScope,
        scope_name: sName,
        key_findings: [
          { 
             finding: `High volume of discussions regarding localized infrastructure in ${sName}.`, 
             sentiment: isNegative ? 'negative' : 'neutral', 
             topic: 'Infrastructure', 
             evidence_count: Math.floor(tVoices * 0.4) 
          },
          { 
             finding: `Recent MCD initiatives have garnered ${isNegative ? 'mixed' : 'positive'} feedback from residents.`, 
             sentiment: isNegative ? 'neutral' : 'positive', 
             topic: 'Civic Engagement', 
             evidence_count: Math.floor(tVoices * 0.2) 
          }
        ],
        recommendations: [
          { action: `Dispatch local review committee to ${sName}.`, priority: isNegative ? 'high' : 'medium', rationale: 'Verify citizen claims and establish ground truth.' },
          { action: 'Increase digital communication outreach.', priority: 'low', rationale: 'Improve transparency of ongoing works.' }
        ],
        raw_stats: { 
           total: tVoices, 
           positive: Math.floor(tVoices * (isNegative ? 0.2 : 0.5)), 
           negative: Math.floor(tVoices * (isNegative ? 0.6 : 0.2)), 
           neutral: Math.floor(tVoices * 0.2), 
           avg_score: isNegative ? -0.4 : 0.3 
        },
        generated_at: new Date(Date.now() - 86400000).toISOString()
      };
      
      setMockDb(prev => [newBrief, ...prev]);
      setSelectedBrief(newBrief);
      setGenerating(false);
    }, 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 space-y-12 bg-[#F5E9D8] min-h-screen"
    >
      {/* 🏙️ HEADER — MCD BRIEF CORE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-[24px] bg-gradient-saffron flex items-center justify-center text-white mcd-glow-saffron shadow-2xl relative">
            <FileText size={32} />
          </div>
          <div>
            <h1 className="text-5xl font-black uppercase tracking-tighter leading-none italic">
              STRATEGIC <span className="text-[#E76F2E]">BRIEFS</span>
            </h1>
            <p className="text-[11px] font-black text-[#6B5E57] uppercase tracking-[0.4em] mt-3 italic">
              MCD Municipal Intelligence & Policy Extraction
            </p>
          </div>
        </div>
        
        {selectedBrief && (
          <button
            onClick={() => window.print()}
            className="flex items-center gap-3 px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black text-[#E76F2E] uppercase tracking-widest transition-all border border-white/5"
          >
            <Printer size={16} /> Export Intelligence PDF
          </button>
        )}
      </div>

      {/* 🕹️ GENERATOR CONSOLE */}
      <div className="bg-white border border-[#3E2C23]/10 shadow-sm relative overflow-hidden group rounded-3xl p-8 mb-12">
        <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform">
           <Sparkles size={200} className="text-[#3E2C23]" />
        </div>
        
        <h2 className="text-xl font-black uppercase tracking-tighter mb-10 italic text-[#3E2C23] flex items-center gap-4">
          <Zap size={20} className="text-[#E76F2E]" />
          INITIALIZE <span className="text-[#E76F2E]">AI GENERATION</span>
        </h2>
        
        <div className="relative z-10 flex flex-wrap gap-10 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] font-black text-[#6B5E57] uppercase tracking-[0.2em] block mb-4 ml-1">Intelligence Scope</label>
            <select
              value={genScope}
              onChange={(e) => {
                 setGenScope(e.target.value);
                 setGenScopeId('');
                 setSelDistrictId(''); // using districtId as zoneId
              }}
              className="w-full bg-[#F5E9D8] border-2 border-[#3E2C23]/15 rounded-2xl px-6 py-4 text-sm text-[#3E2C23] font-black uppercase focus:border-[#E76F2E]/40 transition-all appearance-none cursor-pointer"
            >
              <option value="state">Global MCD Matrix</option>
              <option value="district">MCD Zone Intelligence</option>
              <option value="ward">Target Ward Analysis</option>
            </select>
          </div>

          {genScope === 'state' ? (
            <div className="flex-1 min-w-[240px]">
              <label className="text-[10px] font-black text-[#6B5E57] uppercase tracking-[0.2em] block mb-4 ml-1">Target Entity</label>
              <select
                value={genScopeId}
                onChange={(e) => setGenScopeId(e.target.value)}
                className="w-full bg-[#F5E9D8] border-2 border-[#3E2C23]/15 rounded-2xl px-6 py-4 text-sm text-[#3E2C23] font-black uppercase focus:border-[#E76F2E]/40 transition-all appearance-none cursor-pointer"
              >
                <option value="">Select Platform Entity…</option>
                <option value="nct-delhi">NCT Delhi (All Zones)</option>
              </select>
            </div>
          ) : (
            <>
              <div className="flex-1 min-w-[200px]">
                <label className="text-[10px] font-black text-[#6B5E57] uppercase tracking-[0.2em] block mb-4 ml-1">Sync MCD Zone</label>
                <select
                  value={selDistrictId}
                  onChange={(e) => {
                     setSelDistrictId(e.target.value);
                     if (genScope === 'district') setGenScopeId(e.target.value);
                     else setGenScopeId(''); // reset ward if zone changes
                  }}
                  className="w-full bg-[#F5E9D8] border-2 border-[#3E2C23]/15 rounded-2xl px-6 py-4 text-sm text-[#3E2C23] font-black uppercase focus:border-[#E76F2E]/40 transition-all appearance-none cursor-pointer"
                >
                  <option value="">Select MCD Zone…</option>
                  <option value="north">North Zone</option>
                  <option value="south">South Zone</option>
                  <option value="east">East Zone</option>
                  <option value="west">West Zone</option>
                  <option value="central">Central Zone</option>
                  <option value="najafgarh">Najafgarh Zone</option>
                  <option value="rohini">Rohini Zone</option>
                  <option value="narela">Narela Zone</option>
                  <option value="karol-bagh">Karol Bagh Zone</option>
                  <option value="civil-lines">Civil Lines Zone</option>
                </select>
              </div>

              {/* Ward dropdown */}
              {genScope === 'ward' && selDistrictId && (
                <div className="flex-1 min-w-[200px]">
                  <label className="text-[10px] font-black text-[#6B5E57] uppercase tracking-[0.2em] block mb-4 ml-1">
                    Target Ward
                  </label>
                  <select
                    value={genScopeId}
                    onChange={(e) => setGenScopeId(e.target.value)}
                    className="w-full bg-[#F5E9D8] border-2 border-[#3E2C23]/15 rounded-2xl px-6 py-4 text-sm text-[#3E2C23] font-black uppercase focus:border-[#E76F2E]/40 transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Select Target Ward…</option>
                    {selDistrictId === 'south' && (
                        <>
                           <option value="w18">Bhalswa Ward</option>
                           <option value="gk">Greater Kailash</option>
                           <option value="hk">Hauz Khas</option>
                        </>
                    )}
                    {selDistrictId === 'najafgarh' && (
                        <>
                           <option value="nj1">Najafgarh Town</option>
                           <option value="dw1">Dwarka Sector 1-5</option>
                        </>
                    )}
                    {selDistrictId === 'east' && (
                        <>
                           <option value="w43">Seelampur Ward</option>
                           <option value="mv">Mayur Vihar</option>
                        </>
                    )}
                    {selDistrictId === 'narela' && (
                        <>
                           <option value="bw">Bawana</option>
                           <option value="nr">Narela</option>
                        </>
                    )}
                     {selDistrictId === 'karol-bagh' && (
                        <>
                           <option value="kb">Karol Bagh</option>
                           <option value="rn">Rajendra Nagar</option>
                        </>
                    )}
                     <option value="other-1">Sector Alpha</option>
                     <option value="other-2">Sector Beta</option>
                  </select>
                </div>
              )}
            </>
          )}

          <button
            onClick={handleGenerate}
            disabled={generating || !genScopeId}
            className="px-12 py-5 bg-gradient-saffron hover:scale-105 disabled:opacity-30 disabled:scale-100 rounded-2xl text-lg font-black text-white mcd-glow-saffron transition-all shadow-2xl uppercase tracking-tighter flex items-center gap-4"
          >
            {generating ? <Activity size={24} className="animate-spin" /> : <Sparkles size={24} />}
            {generating ? 'GENERATING...' : 'GENERATE BRIEF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Brief List Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white shadow-sm border border-[#3E2C23]/10 p-6 rounded-3xl min-h-[500px]">
            <h3 className="text-xl font-black uppercase tracking-tighter mb-8 italic text-[#3E2C23] flex items-center gap-4">
              <Layers size={20} className="text-blue-500" />
               VAULT <span className="text-[#E76F2E]">LOGS</span>
            </h3>
            
            <div className="relative mb-8 group">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B5E57] group-focus-within:text-[#E76F2E] transition-colors" />
              <input
                value={briefSearch}
                onChange={(e) => setBriefSearch(e.target.value)}
                placeholder="Search vault sync…"
                className="w-full bg-[#F5E9D8] border-2 border-[#3E2C23]/15 rounded-xl pl-12 pr-4 py-3 text-[10px] text-[#3E2C23] font-black uppercase focus:border-[#E76F2E]/40 transition-all placeholder-[#6B5E57]"
              />
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-40">
                   <Activity size={32} className="text-[#3E2C23] animate-pulse" />
                   <p className="text-[8px] font-black uppercase tracking-widest text-[#3E2C23]">Syncing Logs...</p>
                </div>
              ) : briefs.length === 0 ? (
                <div className="text-[#6B5E57] text-[10px] font-black uppercase tracking-widest p-10 text-center">No logs detected</div>
              ) : (
                briefs
                  .filter((b) =>
                    !briefSearch ||
                    b.title.toLowerCase().includes(briefSearch.toLowerCase()) ||
                    (b.scope_name || '').toLowerCase().includes(briefSearch.toLowerCase())
                  )
                  .map((b) => (
                  <button
                    key={b.id}
                    onClick={() => viewBrief(b.id)}
                    className={`w-full text-left rounded-2xl p-6 transition-all border group ${
                      selectedBrief?.id === b.id 
                        ? 'bg-[#E76F2E]/15 border-[#E76F2E]/40 shadow-sm' 
                        : 'bg-[#FAF5ED]/50 border-[#3E2C23]/5 hover:border-[#3E2C23]/20 hover:bg-[#FAF5ED]'
                    }`}
                  >
                    <div className={`font-black text-sm uppercase tracking-tight mb-2 group-hover:translate-x-1 transition-transform text-[#3E2C23]`}>{b.title}</div>
                    <div className="text-[9px] font-black text-[#6B5E57] uppercase tracking-widest flex items-center gap-2">
                       <span className="text-[#E76F2E]">{b.scope_name || b.scope}</span> 
                       <span className="text-[#6B5E57]/40">|</span> 
                       {formatDate(b.generated_at)}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Brief Detail Main Viewer */}
        <div className="lg:col-span-3">
          {selectedBrief ? (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white shadow-sm border border-[#3E2C23]/10 rounded-2xl min-h-[600px] overflow-hidden">
               <BriefViewer brief={selectedBrief} />
            </motion.div>
          ) : (
            <div className="bg-white rounded-[60px] border border-[#3E2C23]/10 shadow-sm border-dashed p-60 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-white/[0.01] pointer-events-none" />
              <FileText size={100} className="mx-auto text-[#3E2C23] mb-10 opacity-30" />
              <p className="text-[#6B5E57] font-black uppercase tracking-[0.6em] text-[10px]">Select intelligence brief to visualize or initialize generation sequence</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
