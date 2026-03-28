import React, { useState } from 'react';
import { MapPin, AlertTriangle, GitMerge, ShieldCheck, Search, Info, SlidersHorizontal, Eye, Network, RotateCcw, Building2 } from 'lucide-react';
import Xarrow, { Xwrapper } from 'react-xarrows';

export const OntologyPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<'policy' | 'reality'>('policy');
  const [showInfo, setShowInfo] = useState(false);
  const [severityFilter, setSeverityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // Hardcode explicit connection definitions for Xarrow
  const connections = [
    // L1 to L2
    { start: 'node-l1-delhi', end: 'node-l2-1', color: '#ef4444', head: true },
    { start: 'node-l1-delhi', end: 'node-l2-2', color: '#ef4444', head: true },
    { start: 'node-l1-delhi', end: 'node-l2-3', color: '#ef4444', head: true },
    { start: 'node-l1-delhi', end: 'node-l2-4', color: '#f97316', head: true },
    { start: 'node-l1-delhi', end: 'node-l2-5', color: '#f97316', head: true },

    // L2 to L3
    { start: 'node-l2-1', end: 'node-l3-1', color: '#D1D5DB', dash: true },
    { start: 'node-l2-1', end: 'node-l3-2', color: '#D1D5DB', dash: true },
    
    { start: 'node-l2-2', end: 'node-l3-2', color: '#D1D5DB', dash: true },
    
    { start: 'node-l2-3', end: 'node-l3-3', color: '#D1D5DB', dash: true },
    { start: 'node-l2-3', end: 'node-l3-4', color: '#D1D5DB', dash: true },
    
    { start: 'node-l2-4', end: 'node-l3-6', color: '#D1D5DB', dash: true },
    
    { start: 'node-l2-5', end: 'node-l3-3', color: '#D1D5DB', dash: true },
    

    // L3 to L4
    { start: 'node-l3-1', end: 'node-l4-1', color: '#10B981' },
    { start: 'node-l3-2', end: 'node-l4-1', color: '#10B981' },
    { start: 'node-l3-2', end: 'node-l4-2', color: '#10B981' },
    
    { start: 'node-l3-3', end: 'node-l4-3', color: '#10B981' },
    { start: 'node-l3-4', end: 'node-l4-3', color: '#10B981' },
    
    { start: 'node-l3-5', end: 'node-l4-4', color: '#10B981' },
    { start: 'node-l3-6', end: 'node-l4-5', color: '#10B981' },
  ];

  return (
    <div className="p-4 bg-[#FDFBF7] min-h-screen flex flex-col font-sans">
      
      {/* ═══ HEADER ═══ */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#E76F2E] flex items-center justify-center text-white shadow-sm">
            <Network size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#2D2420] uppercase tracking-tighter italic flex items-center gap-2">
              KNOWLEDGE <span className="text-[#E76F2E]">ONTOLOGY</span>
            </h1>
            <p className="text-[10px] font-black text-[#8A7E78] uppercase tracking-[0.2em] mt-0.5">
              DELHI'S • CIVIC ISSUES • CAUSES • GOVERNMENT ACTIONS • PUBLIC OUTCOMES
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowInfo(true)}
            className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-800 transition-colors shadow-sm"
          >
            <Info size={20} />
          </button>
          <div className="flex bg-[#FAF5ED] p-1 rounded-full border border-gray-200">
             <button
              onClick={() => setViewMode('policy')}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all ${
                viewMode === 'policy' ? 'bg-white text-gray-800 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'
              }`}
             >
               <Eye size={16} className={viewMode === 'policy' ? 'text-[#E76F2E]' : ''} />
               <div className="flex flex-col text-left">
                 <span>Policy View</span>
                 <span className="text-[9px] font-normal opacity-70">Structured & focused</span>
               </div>
             </button>
             <button
              onClick={() => setViewMode('reality')}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all ${
                viewMode === 'reality' ? 'bg-white text-gray-800 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'
              }`}
             >
               <Network size={16} />
               <div className="flex flex-col text-left">
                 <span>Reality View</span>
                 <span className="text-[9px] font-normal opacity-70">Show all relationships</span>
               </div>
             </button>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900 leading-tight">Delhi's Civic Challenges & How They Connect</h2>
        <p className="text-sm text-gray-500">Explore how issues in different areas are caused by key factors and how government actions are addressing them, based on public sentiment and impact analysis.</p>
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden relative">
        
        {/* ═══ LEFT SIDEBAR ═══ */}
        <div className="w-72 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col overflow-y-auto shrink-0 z-20 relative">
           <h3 className="text-sm font-black text-gray-800 uppercase flex items-center gap-3 mb-5">
              <SlidersHorizontal size={18} className="text-[#E76F2E]" /> DATA FILTERS
           </h3>

           <div className="space-y-5">
              <div className="relative">
                 <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                 <input 
                   type="text" 
                   placeholder="Search issues, schemes, wards..."
                   className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#E76F2E] transition-colors placeholder:text-gray-400"
                 />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">DEPARTMENT</label>
                <select className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none appearance-none">
                  <option>All Departments</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">ISSUE TYPE</label>
                <select className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none appearance-none">
                  <option>All Issue Types</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">SEVERITY LEVEL</label>
                <div className="flex bg-gray-50 rounded-lg p-1 border border-gray-200 text-xs text-center font-medium">
                   {['All', 'High', 'Medium', 'Low'].map(sev => (
                     <div 
                       key={sev} 
                       onClick={() => setSeverityFilter(sev.toLowerCase() as any)}
                       className={`flex-1 py-1.5 rounded-md cursor-pointer transition-colors ${severityFilter === sev.toLowerCase() ? 'bg-white shadow-sm border border-gray-100 font-bold text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                     >
                       {sev}
                     </div>
                   ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">MINIMUM EFFECTIVENESS</label>
                <div className="relative pt-2">
                  <input type="range" className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#E76F2E]" />
                  <div className="flex justify-between text-[10px] text-gray-500 font-bold mt-2">
                    <span>0%</span><span>100%</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-2">VIEW MODE</label>
                <div className="space-y-2">
                   <div className="border shadow-sm border-[#E76F2E]/30 bg-[#FFF9F5] p-3 rounded-xl flex items-start gap-3 cursor-pointer">
                      <div className="w-4 h-4 rounded-full border-4 border-[#E76F2E] mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-gray-800">Policy View</div>
                        <div className="text-[10px] text-gray-500">Recommended • Clear overview</div>
                      </div>
                   </div>
                   <div className="border border-gray-100 bg-white p-3 rounded-xl flex items-start gap-3 cursor-pointer hover:border-gray-200">
                      <div className="w-4 h-4 rounded-full border border-gray-300 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-gray-800">Reality View</div>
                        <div className="text-[10px] text-gray-500">All relationships visible</div>
                      </div>
                   </div>
                </div>
              </div>

              <button className="w-full flex items-center justify-center gap-2 py-2 mt-4 text-xs font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
                <RotateCcw size={14} /> Reset Filters
              </button>
           </div>
        </div>

        {/* ═══ MAIN GRAPH CANVAS ═══ */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-auto relative z-10 custom-scrollbar">
          <Xwrapper>
            <div className="min-w-[1200px] h-full flex flex-col pt-8 pb-4 relative px-8">
              
              {/* GRID COLUMNS */}
              <div className="flex-1 flex justify-between gap-12 z-10">
                
                {/* COL 1: HOTSPOTS */}
                <div className="w-[180px] flex flex-col">
                   <div className="flex items-center gap-2 mb-10 pl-4 border-b border-gray-100 pb-2">
                     <MapPin size={18} className="text-blue-500" />
                     <div>
                       <h4 className="text-xs font-black text-gray-800 uppercase">HOTSPOTS (Areas)</h4>
                       <p className="text-[9px] text-gray-500">Where issues are concentrated</p>
                     </div>
                   </div>
                   
                   <div className="flex-1 flex items-center justify-center -mt-20">
                     {/* Source Node */}
                     <div id="node-l1-delhi" className="w-[150px] h-[150px] rounded-full bg-[#24334f] flex flex-col items-center justify-center text-white shadow-2xl flex-shrink-0 relative">
                        <MapPin size={24} className="mb-2 text-blue-300" fill="currentColor" />
                        <span className="font-extrabold text-2xl tracking-tight mb-1">DELHI</span>
                        <span className="text-[9px] text-blue-200 uppercase tracking-widest opacity-80">Multiple Wards</span>
                     </div>
                   </div>
                </div>

                {/* COL 2: ISSUES */}
                <div className="w-[250px] flex flex-col justify-between space-y-4">
                   <div className="flex items-center gap-2 mb-4 pl-2 border-b border-gray-100 pb-2 shrink-0">
                     <AlertTriangle size={18} className="text-red-500" />
                     <div>
                       <h4 className="text-xs font-black text-gray-800 uppercase">KEY ISSUES</h4>
                       <p className="text-[9px] text-gray-500">Actual mapped areas</p>
                     </div>
                   </div>

                   <div id="node-l2-1" className="bg-[#FEF2F2] border border-red-200 rounded-xl p-3 shadow-sm relative w-full h-[90px] flex flex-col shrink-0">
                     <div className="flex justify-between items-start mb-1.5">
                       <div className="flex items-center gap-2 text-red-700 font-bold text-xs"><AlertTriangle size={12} strokeWidth={3} /> Drainage Blockage</div>
                       <span className="bg-red-50 text-red-600 text-[8px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">Critical</span>
                     </div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Severe wastewater accumulation flooding arterial routes.</p>
                     <div className="text-[10px] font-black text-gray-800 bg-white px-2 py-0.5 rounded border border-gray-200 mt-auto inline-block w-max">#02 Seelampur</div>
                   </div>
                   
                   <div id="node-l2-2" className="bg-[#FEF2F2] border border-red-200 rounded-xl p-3 shadow-sm relative w-full h-[90px] flex flex-col shrink-0">
                     <div className="flex justify-between items-start mb-1.5">
                       <div className="flex items-center gap-2 text-red-700 font-bold text-xs"><AlertTriangle size={12} strokeWidth={3} /> Waste Overflow</div>
                       <span className="bg-red-50 text-red-600 text-[8px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">Critical</span>
                     </div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Landfill spillover, illegal dumping, and fire hazards.</p>
                     <div className="flex gap-2 mt-auto">
                        <span className="text-[10px] font-black text-gray-800 bg-white px-2 py-0.5 rounded border border-gray-200">#01 Bhalswa</span>
                        <span className="text-[10px] font-black text-gray-800 bg-white px-2 py-0.5 rounded border border-gray-200">#05 Bawana</span>
                     </div>
                   </div>

                   <div id="node-l2-3" className="bg-[#FEF2F2] border border-red-200 rounded-xl p-3 shadow-sm relative w-full h-[90px] flex flex-col shrink-0">
                     <div className="flex justify-between items-start mb-1.5">
                       <div className="flex items-center gap-2 text-red-700 font-bold text-xs"><AlertTriangle size={12} strokeWidth={3} /> Air & Industrial Poll.</div>
                       <span className="bg-red-50 text-red-600 text-[8px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">Critical</span>
                     </div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Industrial pollution spikes and unregulated local dust sources.</p>
                     <div className="text-[10px] font-black text-gray-800 bg-white px-2 py-0.5 rounded border border-gray-200 mt-auto inline-block w-max">#04 Okhla Ph II</div>
                   </div>

                   <div id="node-l2-4" className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-3 shadow-sm relative w-full h-[90px] flex flex-col shrink-0">
                     <div className="flex justify-between items-start mb-1.5">
                       <div className="flex items-center gap-2 text-orange-700 font-bold text-xs"><AlertTriangle size={12} strokeWidth={3} /> Road & Sewage Leaks</div>
                       <span className="bg-orange-50 text-orange-600 text-[8px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">Critical</span>
                     </div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Deep road damages mixed with raw sewage overflow.</p>
                     <div className="text-[10px] font-black text-gray-800 bg-white px-2 py-0.5 rounded border border-gray-200 mt-auto inline-block w-max">#03 Najafgarh</div>
                   </div>

                   <div id="node-l2-5" className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-3 shadow-sm relative w-full h-[90px] flex flex-col shrink-0">
                     <div className="flex justify-between items-start mb-1.5">
                       <div className="flex items-center gap-2 text-orange-700 font-bold text-xs"><AlertTriangle size={12} strokeWidth={3} /> Traffic & Encroach.</div>
                       <span className="bg-orange-50 text-orange-600 text-[8px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">High</span>
                     </div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Severe commercial gridlock and unchecked street vendors.</p>
                     <div className="text-[10px] font-black text-gray-800 bg-white px-2 py-0.5 rounded border border-gray-200 mt-auto inline-block w-max">#06 Karol Bagh</div>
                   </div>
                   
                   {/* Spacing dummy */}
                   <div className="h-4 shrink-0"></div>
                </div>

                {/* COL 3: FACTORS */}
                <div className="w-[260px] flex flex-col justify-between space-y-4 py-[30px]">
                   <div className="flex items-center gap-2 mb-4 pl-2 border-b border-gray-100 pb-2 shrink-0">
                     <GitMerge size={18} className="text-green-600" />
                     <div>
                       <h4 className="text-xs font-black text-gray-800 uppercase">KEY FACTORS</h4>
                       <p className="text-[9px] text-gray-500">Root causes behind the issues</p>
                     </div>
                   </div>

                   <div id="node-l3-1" className="bg-white border-2 border-gray-200 rounded-full pl-3 pr-2 py-1.5 flex items-center justify-between shadow-[0_4px_10px_rgba(0,0,0,0.03)] h-[36px] z-10 shrink-0">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                        <GitMerge size={14} className="text-gray-400" /> Drainage System Failure
                      </div>
                   </div>
                   <div id="node-l3-2" className="bg-white border-2 border-gray-200 rounded-full pl-3 pr-2 py-1.5 flex items-center justify-between shadow-[0_4px_10px_rgba(0,0,0,0.03)] h-[36px] z-10 shrink-0">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                        <GitMerge size={14} className="text-gray-400" /> Poor Waste Management
                      </div>
                   </div>
                   <div id="node-l3-3" className="bg-white border-2 border-gray-200 rounded-full pl-3 pr-2 py-1.5 flex items-center justify-between shadow-[0_4px_10px_rgba(0,0,0,0.03)] h-[36px] z-10 shrink-0">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                        <GitMerge size={14} className="text-gray-400" /> Unregulated Encroachment
                      </div>
                   </div>
                   <div id="node-l3-4" className="bg-white border-2 border-gray-200 rounded-full pl-3 pr-2 py-1.5 flex items-center justify-between shadow-[0_4px_10px_rgba(0,0,0,0.03)] h-[36px] z-10 shrink-0">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                        <GitMerge size={14} className="text-gray-400" /> Industrial Toxic Emissions
                      </div>
                   </div>
                   <div id="node-l3-5" className="bg-white border-2 border-gray-200 rounded-full pl-3 pr-2 py-1.5 flex items-center justify-between shadow-[0_4px_10px_rgba(0,0,0,0.03)] h-[36px] z-10 shrink-0">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                        <GitMerge size={14} className="text-gray-400" /> Water Infrastructure Gaps
                      </div>
                   </div>
                   <div id="node-l3-6" className="bg-white border-2 border-gray-200 rounded-full pl-3 pr-2 py-1.5 flex items-center justify-between shadow-[0_4px_10px_rgba(0,0,0,0.03)] h-[36px] z-10 shrink-0">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                        <GitMerge size={14} className="text-gray-400" /> Poor Road Maintenance
                      </div>
                   </div>
                   
                   <div className="h-4 shrink-0"></div>
                </div>

                {/* COL 4: ACTIONS */}
                <div className="w-[270px] flex flex-col justify-between space-y-4">
                   <div className="flex items-center gap-2 mb-4 pl-2 border-b border-gray-100 pb-2 shrink-0">
                     <Building2 size={18} className="text-blue-700" />
                     <div>
                       <h4 className="text-xs font-black text-gray-800 uppercase">GOVERNMENT ACTIONS</h4>
                       <p className="text-[9px] text-gray-500">Schemes & initiatives in place</p>
                     </div>
                   </div>

                   <div id="node-l4-1" className="bg-[#F4F9FF] border border-blue-100 rounded-xl p-3 relative shadow-sm h-[95px] flex flex-col z-10 shrink-0">
                     <div className="absolute top-2 right-2 bg-yellow-50 border border-yellow-200 rounded-full px-2 py-0.5 text-yellow-600 font-bold text-[10px]">45%</div>
                     <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 mb-0.5"><Building2 size={12} className="text-blue-500" /> Drainage Master Plan 2024</div>
                     <div className="text-[8px] text-gray-500 uppercase font-bold mb-1 tracking-widest pl-5">MCD + Delhi Jal Board</div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Desilting drains, new stormwater networks, pump upgrades in vulnerable zones.</p>
                     <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-600"><span className="w-1.5 h-1.5 rounded-full bg-yellow-400"></span> Moderate effectiveness</div>
                   </div>

                   <div id="node-l4-2" className="bg-[#FEF2F2] border border-red-100 rounded-xl p-3 relative shadow-sm h-[95px] flex flex-col z-10 shrink-0">
                     <div className="absolute top-2 right-2 bg-red-50 border border-red-200 rounded-full px-2 py-0.5 text-red-600 font-bold text-[10px]">38%</div>
                     <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 mb-0.5"><Building2 size={12} className="text-blue-500" /> Integrated Waste Management</div>
                     <div className="text-[8px] text-gray-500 uppercase font-bold mb-1 tracking-widest pl-5">MCD (SWM Dept.)</div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Door-to-door collection, segregation drives, composting plants, MRF centers.</p>
                     <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-600"><span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Low effectiveness</div>
                   </div>

                   <div id="node-l4-3" className="bg-[#F4F9FF] border border-blue-100 rounded-xl p-3 relative shadow-sm h-[95px] flex flex-col z-10 shrink-0">
                     <div className="absolute top-2 right-2 bg-yellow-50 border border-yellow-200 rounded-full px-2 py-0.5 text-yellow-600 font-bold text-[10px]">52%</div>
                     <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 mb-0.5"><Building2 size={12} className="text-blue-500" /> Zoning & Encroachment Drive</div>
                     <div className="text-[8px] text-gray-500 uppercase font-bold mb-1 tracking-widest pl-5">DPCC + Traffic Police</div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Clearing illegal setups, rigorous localized anti-pollution checks.</p>
                     <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-600"><span className="w-1.5 h-1.5 rounded-full bg-yellow-400"></span> Moderate effectiveness</div>
                   </div>

                   <div id="node-l4-4" className="bg-[#F0FDF4] border border-green-200 rounded-xl p-3 relative shadow-sm h-[95px] flex flex-col z-10 shrink-0">
                     <div className="absolute top-2 right-2 bg-green-50 border border-green-200 rounded-full px-2 py-0.5 text-green-600 font-bold text-[10px]">68%</div>
                     <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 mb-0.5"><Building2 size={12} className="text-blue-500" /> Jal Reform Initiative</div>
                     <div className="text-[8px] text-gray-500 uppercase font-bold mb-1 tracking-widest pl-5">Delhi Jal Board</div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Pipeline upgrades, new borewells, regular tanker scheduling, leak repairs.</p>
                     <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-600"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Effective</div>
                   </div>

                   <div id="node-l4-5" className="bg-[#FEF2F2] border border-red-100 rounded-xl p-3 relative shadow-sm h-[95px] flex flex-col z-10 shrink-0">
                     <div className="absolute top-2 right-2 bg-red-50 border border-red-200 rounded-full px-2 py-0.5 text-red-600 font-bold text-[10px]">35%</div>
                     <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 mb-0.5"><Building2 size={12} className="text-blue-500" /> Road Repair & Maintenance</div>
                     <div className="text-[8px] text-gray-500 uppercase font-bold mb-1 tracking-widest pl-5">PWD</div>
                     <p className="text-[9px] text-gray-600 mb-2 leading-tight flex-1">Pothole filling drives, road resurfacing, grievance-based repairs.</p>
                     <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-600"><span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Low effectiveness</div>
                   </div>
                   
                   <div className="h-4 shrink-0"></div>
                </div>
              </div>
              
              {/* Render dynamic responsive connections mapping the IDs above */}
              {connections.map((c, i) => (
                <Xarrow
                  key={i}
                  start={c.start}
                  end={c.end}
                  color={c.color}
                  strokeWidth={2}
                  path="straight"
                  dashness={c.dash ? { strokeLen: 4, nonStrokeLen: 4 } : false}
                  headSize={c.head ? 4 : 0}
                  showHead={c.head || false}
                  startAnchor="right"
                  endAnchor="left"
                  curveness={0}
                />
              ))}

            </div>
          </Xwrapper>

          {/* ═══ BOTTOM LEGEND ═══ */}
          <div className="m-6 mt-8 bg-[#FAF9F6] rounded-xl border border-gray-200 p-5 shadow-sm relative z-20">
            <h3 className="text-sm font-black text-gray-800 mb-4 tracking-tight">How to Read This Graph</h3>
            <div className="grid grid-cols-4 gap-6 items-start">
              
              <div className="col-span-1 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#202E4A] flex-shrink-0 mt-0.5 shadow-sm" />
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">Hotspots</h4>
                    <p className="text-[9px] text-gray-500 mt-0.5 leading-tight">The entire city of Delhi is experiencing these issues across multiple wards</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded px-1 bg-red-500 flex items-center justify-center text-white flex-shrink-0 mt-0.5"><span className="text-[10px] font-bold">!</span></div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">Issues</h4>
                    <p className="text-[9px] text-gray-500 mt-0.5 leading-tight">Civic problems reported by citizens, shown with example affected wards and mention counts</p>
                  </div>
                </div>
              </div>

              <div className="col-span-1 space-y-4">
                <div className="flex items-start gap-3">
                  <GitMerge className="text-green-600 flex-shrink-0 mt-0.5" size={18} />
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">Key Factors</h4>
                    <p className="text-[9px] text-gray-500 mt-0.5 leading-tight">Root causes that contribute to multiple issues</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded bg-purple-100 flex items-center justify-center text-purple-600 flex-shrink-0 mt-0.5 border border-purple-200"><Building2 size={12} /></div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">Government Actions</h4>
                    <p className="text-[9px] text-gray-500 mt-0.5 leading-tight">Schemes deployed to address the root causes and issues, with effectiveness based on public sentiment</p>
                  </div>
                </div>
              </div>

              <div className="col-span-2 flex flex-col justify-center space-y-3 pl-8 border-l border-gray-200">
                <div className="flex items-center gap-3">
                   <svg width="40" height="10"><path d="M0,5 L30,5 M25,0 L35,5 L25,10" fill="none" stroke="#ef4444" strokeWidth="2"/></svg>
                   <span className="text-[10px] text-gray-700 font-bold">Strong Causal Link <span className="font-normal text-gray-500">(e.g., causes)</span></span>
                </div>
                <div className="flex items-center gap-3">
                   <svg width="40" height="10"><path d="M0,5 L30,5 M25,0 L35,5 L25,10" fill="none" stroke="#10B981" strokeWidth="2"/></svg>
                   <span className="text-[10px] text-gray-700 font-bold">Direct Connection <span className="font-normal text-gray-500">(e.g., targets)</span></span>
                </div>
                <div className="flex items-center gap-3">
                   <svg width="40" height="10"><path d="M0,5 L40,5" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeDasharray="4,4"/></svg>
                   <span className="text-[10px] text-gray-700 font-bold">Correlation <span className="font-normal text-gray-500">(e.g., co-occurrence)</span></span>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default OntologyPage;
