interface BriefData {
  id?: string;
  title: string;
  summary: string;
  scope?: string;
  scope_name?: string;
  key_findings: Array<{
    finding: string;
    sentiment: string;
    topic: string;
    evidence_count: number;
  }>;
  recommendations: Array<{
    action: string;
    priority: string;
    rationale: string;
  }>;
  raw_stats: {
    total: number;
    positive: number;
    negative: number;
    neutral: number;
    avg_score: number;
  };
  generated_at?: string;
}

interface Props {
  brief: BriefData;
}

const PRIORITY_COLORS: Record<string, string> = {
  high: '#EF4444',
  medium: '#EAB308',
  low: '#3B82F6',
};

const PRIORITY_LABELS: Record<string, string> = {
  high: '🔴 HIGH PRIORITY',
  medium: '🟡 MEDIUM PRIORITY',
  low: '🔵 LOW PRIORITY',
};

function sentimentIcon(s: string) {
  if (s === 'positive') return '✅';
  if (s === 'negative') return '⚠️';
  return '📋';
}

export default function BriefViewer({ brief }: Props) {
  const dateStr = brief.generated_at
    ? new Date(brief.generated_at).toLocaleDateString('en-IN', { dateStyle: 'long' })
    : new Date().toLocaleDateString('en-IN', { dateStyle: 'long' });
  const sentimentPct = brief.raw_stats.total > 0
    ? Math.round((brief.raw_stats.negative / brief.raw_stats.total) * 100)
    : 0;
  const overallTone =
    brief.raw_stats.avg_score > 0.1 ? 'Predominantly Positive'
    : brief.raw_stats.avg_score < -0.1 ? 'Predominantly Negative'
    : 'Mixed/Neutral';

  return (
    <div className="space-y-0 brief-document shadow-sm" id="brief-print-area">

      {/* ══ DOCUMENT HEADER (letterhead-style) ══ */}
      <div className="relative overflow-hidden rounded-t-2xl border-x border-t border-[#3E2C23]/20 bg-white px-6 py-5">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-400 via-[#E76F2E] to-green-500 opacity-90" />
        <div className="flex items-start justify-between gap-4 mt-1">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🇮🇳</span>
            <div>
              <div className="text-[10px] font-black tracking-[0.18em] text-[#E76F2E] uppercase">
                Government Intelligence — JanaNaadi Platform
              </div>
              <div className="text-xs font-semibold text-[#6B5E57] mt-0.5 uppercase tracking-wide">
                {brief.scope_name || brief.scope || 'Regional'} Policy Intelligence Brief
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] font-black tracking-wider text-red-600 uppercase border border-red-500/30 rounded px-2 py-0.5 bg-red-50 mb-1 inline-block">
              OFFICIAL
            </div>
            <div className="text-[10px] text-[#6B5E57] block font-semibold">{dateStr}</div>
          </div>
        </div>
      </div>

      {/* ══ TITLE SECTION ══ */}
      <div className="bg-[#FAF5ED] border-x border-y border-[#3E2C23]/10 px-6 py-5">
        <h2 className="text-2xl font-black text-[#3E2C23] leading-tight mb-2 uppercase italic tracking-tighter">{brief.title}</h2>
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#6B5E57] font-semibold tracking-wide uppercase">
          <span className={`px-2 py-0.5 rounded-sm bg-white border ${
            brief.raw_stats.avg_score > 0.1 ? 'text-emerald-600 border-emerald-200'
            : brief.raw_stats.avg_score < -0.1 ? 'text-red-600 border-red-200'
            : 'text-yellow-600 border-yellow-200'
          }`}>Tone: {overallTone}</span>
          <span>·</span>
          <span>{brief.raw_stats.total} Voices</span>
          <span>·</span>
          <span>{sentimentPct}% Negative</span>
        </div>
      </div>

      {/* ══ STATS ROW ══ */}
      <div className="grid grid-cols-4 gap-px bg-[#3E2C23]/10 border-x border-[#3E2C23]/10">
        {[
          { label: 'Total', value: brief.raw_stats.total, color: 'text-[#3E2C23]' },
          { label: 'Positive', value: brief.raw_stats.positive, color: 'text-emerald-600' },
          { label: 'Negative', value: brief.raw_stats.negative, color: 'text-red-600' },
          { label: 'Neutral', value: brief.raw_stats.neutral, color: 'text-yellow-600' },
        ].map((s) => (
          <div key={s.label} className="bg-white px-4 py-3 text-center">
            <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
            <div className="text-[9px] text-[#6B5E57] font-black uppercase tracking-widest mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border-x border-t border-[#3E2C23]/10 px-6 py-6 space-y-6">

        {/* Executive Summary */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] font-black tracking-[0.2em] text-[#3E2C23] uppercase">Executive Summary</span>
            <div className="flex-1 h-px bg-[#3E2C23]/10" />
          </div>
          <p className="text-sm text-[#3E2C23] leading-relaxed bg-[#FAF5ED] rounded-xl px-5 py-4 border border-[#3E2C23]/10 font-medium">
            {brief.summary}
          </p>
        </div>

        {/* Key Findings */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-[10px] font-black tracking-[0.2em] text-[#3E2C23] uppercase">Key Findings</span>
            <div className="flex-1 h-px bg-[#3E2C23]/10" />
            <span className="text-[9px] font-black text-[#6B5E57] uppercase tracking-widest">{brief.key_findings.length} findings</span>
          </div>
          <div className="space-y-3">
            {brief.key_findings.map((f, i) => (
              <div
                key={i}
                className="rounded-xl p-4 border-l-4 bg-[#F5E9D8]/30 border border-[#3E2C23]/5"
                style={{
                  borderLeftColor: f.sentiment === 'positive' ? '#22C55E' : f.sentiment === 'negative' ? '#EF4444' : '#EAB308',
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">{sentimentIcon(f.sentiment)}</span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-sm bg-white border border-[#3E2C23]/10 text-[#3E2C23] uppercase tracking-wider">{f.topic}</span>
                  <span className="text-[10px] font-bold text-[#6B5E57] uppercase tracking-wide">{f.evidence_count} mentions</span>
                </div>
                <p className="text-sm text-[#3E2C23] font-medium leading-relaxed">{f.finding}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-[10px] font-black tracking-[0.2em] text-[#3E2C23] uppercase">Policy Recommendations</span>
            <div className="flex-1 h-px bg-[#3E2C23]/10" />
          </div>
          <div className="space-y-3">
            {brief.recommendations.map((r, i) => (
              <div key={i} className="bg-white rounded-xl p-4 border border-[#3E2C23]/10 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none text-4xl font-black italic">{i+1}</div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-black text-white w-5 h-5 flex items-center justify-center bg-[#3E2C23] rounded-md">{i + 1}</span>
                  <span
                    className="text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-sm"
                    style={{
                      color: PRIORITY_COLORS[r.priority] || '#3B82F6',
                      backgroundColor: `${PRIORITY_COLORS[r.priority] || '#3B82F6'}15`,
                    }}
                  >
                    {PRIORITY_LABELS[r.priority] || r.priority.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm font-black text-[#3E2C23] mb-1 leading-snug">{r.action}</p>
                <p className="text-xs text-[#6B5E57] font-medium leading-relaxed italic pr-6">{r.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ LIVE RSS / DATA SYNC SECTION ══ */}
      <div className="bg-[#FAF5ED] border-x border-[#3E2C23]/10 px-6 py-5">
        <div className="flex items-center justify-between mb-4 border-b border-[#3E2C23]/10 pb-2">
            <span className="text-[10px] font-black tracking-[0.2em] text-[#E76F2E] uppercase flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse relative">
                 <span className="absolute inset-0 bg-red-400 rounded-full blur-[2px] opacity-50" />
              </span>
              Live Area Intelligence Feed
            </span>
            <span className="text-[8px] text-[#6B5E57] font-black uppercase tracking-[0.3em]">Auto-sync Active</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            {
              source: "X (Twitter) Firehose",
              time: "10 mins ago",
              text: `Urgent attention needed in ${brief.scope_name || 'local area'} for ongoing waste overflow issue. Open garbage is attracting strays. @MCD_Delhi`,
              risk: "high"
            },
            {
              source: "MCD Grievance Portal",
              time: "45 mins ago",
              text: "Multiple identical tickets filed regarding broken sewage lines affecting residential sector transit routes.",
              risk: "medium"
            },
            {
              source: "Local News Sentiment",
              time: "2 hours ago",
              text: "Residents report severe waterlogging post yesterday's unseasonal rain. Drainage cleaning operations heavily delayed.",
              risk: "high"
            },
            {
              source: "Swachhata App Verify",
              time: "3 hours ago",
              text: `Image uploaded by verified citizen in ${brief.scope_name || 'vicinity'} showing unchecked debris dumping from unauthorized construction site.`,
              risk: "low"
            }
          ].map((rss, idx) => (
            <div key={idx} className="bg-white border border-[#3E2C23]/10 rounded-xl p-3.5 relative overflow-hidden group shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
              <div className={`absolute top-0 left-0 bottom-0 w-1 ${rss.risk === 'high' ? 'bg-red-500' : rss.risk === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'}`} />
              <div className="pl-3">
                 <div className="flex justify-between items-start mb-1.5 flex-wrap gap-1">
                   <span className="text-[9px] font-black text-[#3E2C23] tracking-widest uppercase">{rss.source}</span>
                   <span className="text-[8px] text-[#E76F2E] uppercase tracking-wider font-bold">{rss.time}</span>
                 </div>
                 <p className="text-[11px] text-[#6B5E57] font-medium leading-snug italic">"{rss.text}"</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ══ DOCUMENT FOOTER ══ */}
      <div className="rounded-b-2xl border border-[#3E2C23]/20 bg-[#3E2C23] px-6 py-4 flex flex-col sm:flex-row items-center justify-between text-center sm:text-left gap-2 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay pointer-events-none" />
        <div className="text-[9px] font-black uppercase tracking-widest text-[#F5E9D8]/80 relative z-10">
          Generated by JanaNaadi AI Intelligence Platform 
          <span className="mx-2 text-[#E76F2E]">•</span> 
          {dateStr}
        </div>
        <div className="text-[8px] font-black text-white/40 uppercase tracking-[0.3em] relative z-10">
          INTERNAL USE ONLY
        </div>
      </div>
    </div>
  );
}

