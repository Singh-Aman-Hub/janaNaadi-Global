import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell,
} from 'recharts';
import { formatScore } from '../utils/formatters';
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';

interface CompareItem {
  id: number;
  name: string;
  avg_sentiment: number;
  top_issue: string | null;
  top_topics: string[];
  volume: number;
  positive: number;
  negative: number;
  neutral: number;
  urgency_score: number;
}

interface Props {
  items: CompareItem[];
}

const PALETTE = ['#3B82F6', '#F59E0B', '#22C55E'];
const SENTIMENT_COLORS = { positive: '#22C55E', negative: '#EF4444', neutral: '#9CA3AF' };

function SentimentArrow({ score }: { score: number }) {
  if (score > 0.1) return <TrendingUp size={14} className="text-emerald-500 inline" />;
  if (score < -0.1) return <TrendingDown size={14} className="text-red-500 inline" />;
  return <Minus size={14} className="text-[#6B5E57] inline" />;
}

function UrgencyBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct > 60 ? 'bg-red-500' : pct > 35 ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-[#FAF5ED] rounded-full overflow-hidden border border-[#3E2C23]/5">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[10px] font-black tracking-widest text-[#6B5E57] w-8 text-right">{pct}%</span>
    </div>
  );
}

export default function CompareView({ items }: Props) {
  // ----- Bar chart: sentiment + volume -----
  const barData = items.map((item, i) => ({
    name: item.name,
    sentiment: parseFloat(item.avg_sentiment.toFixed(3)),
    volume: item.volume,
    fill: PALETTE[i % PALETTE.length],
  }));

  // ----- Stacked sentiment breakdown -----
  const stackData = items.map((item, i) => ({
    name: item.name,
    Positive: item.positive,
    Negative: item.negative,
    Neutral: item.neutral,
    fill: PALETTE[i % PALETTE.length],
  }));

  // ----- Radar chart (normalized 0-100 across dimensions) -----
  const maxVol = Math.max(...items.map((i) => i.volume), 1);
  const radarData = [
    { metric: 'Volume', ...Object.fromEntries(items.map((it) => [it.name, Math.round((it.volume / maxVol) * 100)])) },
    { metric: 'Positivity', ...Object.fromEntries(items.map((it) => [it.name, Math.round(Math.max(0, it.avg_sentiment + 1) * 50)])) },
    { metric: 'Safety', ...Object.fromEntries(items.map((it) => [it.name, Math.round((1 - it.urgency_score) * 100)])) },
    { metric: 'Engagement', ...Object.fromEntries(items.map((it) => [it.name, Math.min(100, Math.round((it.positive + it.negative) / Math.max(it.volume, 1) * 100))])) },
    { metric: 'Neutral%', ...Object.fromEntries(items.map((it) => [it.name, Math.round(it.neutral / Math.max(it.volume, 1) * 100)])) },
  ];

  // ----- Winner badges -----
  const bestSentiment = [...items].sort((a, b) => b.avg_sentiment - a.avg_sentiment)[0];
  const mostVoices = [...items].sort((a, b) => b.volume - a.volume)[0];
  const leastUrgent = [...items].sort((a, b) => a.urgency_score - b.urgency_score)[0];

  return (
    <div className="space-y-10">

      {/* Winner row */}
      <div className="grid grid-cols-3 gap-6 text-center text-xs">
        {[
          { label: '🌟 Best Sentiment', winner: bestSentiment },
          { label: '📢 Most Voices', winner: mostVoices },
          { label: '🛡️ Least Urgent', winner: leastUrgent },
        ].map(({ label, winner }) => (
          <div key={label} className="bg-[#FAF5ED]/50 rounded-2xl p-4 border border-[#3E2C23]/10 shadow-sm relative overflow-hidden group hover:border-[#E76F2E]/30 transition-colors">
            <div className="text-[9px] font-black uppercase tracking-widest text-[#6B5E57] mb-1.5 italic relative z-10">{label}</div>
            <div className="font-black text-sm uppercase text-[#3E2C23] tracking-tighter italic relative z-10">{winner?.name ?? '—'}</div>
          </div>
        ))}
      </div>

      {/* Side-by-side stat cards */}
      <div className={`grid gap-6 ${items.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {items.map((item, i) => {
          const total = Math.max(item.volume, 1);
          const posP = Math.round((item.positive / total) * 100);
          const negP = Math.round((item.negative / total) * 100);
          const neuP = 100 - posP - negP;
          return (
            <div key={item.id}
              className="bg-white rounded-3xl p-6 border border-[#3E2C23]/10 shadow-sm space-y-6 relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 w-full h-1" style={{ background: PALETTE[i % PALETTE.length] }} />
              
              <div className="font-black text-lg flex items-center gap-2 uppercase tracking-tighter italic text-[#3E2C23]">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
                {item.name}
              </div>

              {/* Sentiment score */}
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-[#6B5E57] mb-1 italic">Avg Sentiment</div>
                <div className="text-3xl font-black flex items-center gap-2 tracking-tighter italic">
                  <SentimentArrow score={item.avg_sentiment} />
                  <span className={item.avg_sentiment > 0 ? 'text-emerald-500' : item.avg_sentiment < 0 ? 'text-red-500' : 'text-[#6B5E57]'}>
                    {formatScore(item.avg_sentiment)}
                  </span>
                </div>
              </div>

              {/* Sentiment bar */}
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-[#6B5E57] mb-1.5 italic">Sentiment Split</div>
                <div className="flex h-2.5 rounded-full overflow-hidden gap-0.5 border border-[#3E2C23]/5">
                  <div style={{ width: `${posP}%`, background: SENTIMENT_COLORS.positive }} className="rounded-l-full" />
                  <div style={{ width: `${negP}%`, background: SENTIMENT_COLORS.negative }} />
                  <div style={{ width: `${neuP}%`, background: SENTIMENT_COLORS.neutral }} className="rounded-r-full" />
                </div>
                <div className="flex justify-between text-[9px] font-black uppercase tracking-widest mt-1.5 text-[#6B5E57]">
                  <span className="text-emerald-600">{posP}% pos</span>
                  <span className="text-red-600">{negP}% neg</span>
                  <span>{neuP}% neu</span>
                </div>
              </div>

              {/* Urgency */}
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-[#6B5E57] mb-2 flex items-center gap-1.5 italic">
                  <AlertTriangle size={12} className="text-[#E76F2E]" /> Urgency Level
                </div>
                <UrgencyBar value={item.urgency_score} />
              </div>

              {/* Volume */}
              <div className="flex justify-between items-center bg-[#FAF5ED]/50 p-3 rounded-xl border border-[#3E2C23]/5">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#6B5E57] italic">Total Voices</span>
                <span className="font-black text-sm text-[#3E2C23]">{item.volume.toLocaleString()}</span>
              </div>

              {/* Top topics */}
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-[#6B5E57] mb-3 italic">Active Issue Matrix</div>
                <div className="flex flex-wrap gap-2">
                  {(item.top_topics || [item.top_issue]).filter(Boolean).map((t) => (
                    <span key={t} className="text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg bg-[#2FA4D7]/10 text-[#2FA4D7] border border-[#2FA4D7]/20 italic shadow-sm">
                      {t}
                    </span>
                  ))}
                  {!(item.top_topics?.length) && !item.top_issue && (
                    <span className="text-[#6B5E57] text-xs">No active tracks</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="h-px w-full bg-[#3E2C23]/10 my-8" />

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-10">
        <div className="space-y-10">
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#3E2C23] mb-6 italic flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#E76F2E] rounded-full" /> Sentiment Score Distribution
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#3E2C2315" vertical={false} />
                <XAxis dataKey="name" stroke="#6B5E57" tick={{ fontSize: 9, fontWeight: 900, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#6B5E57" tick={{ fontSize: 9, fontWeight: 900, fontFamily: 'monospace' }} domain={[-1, 1]} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#3E2C2305' }}
                  contentStyle={{ background: '#FFF', border: '1px solid rgba(62,44,35,0.1)', borderRadius: 12, color: '#3E2C23', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', fontWeight: 800, fontSize: 10, textTransform: 'uppercase' }}
                  formatter={(v: number) => [v.toFixed(3), 'Sentiment']}
                />
                <Bar dataKey="sentiment" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, i) => (
                    <Cell key={i} fill={
                      entry.sentiment > 0.1 ? '#10B981'
                      : entry.sentiment < -0.1 ? '#EF4444'
                      : '#9CA3AF'
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#3E2C23] mb-6 italic flex items-center gap-2">
              <span className="w-1.5 h-4 bg-blue-500 rounded-full" /> Voice Volume Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stackData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#3E2C2315" vertical={false} />
                <XAxis dataKey="name" stroke="#6B5E57" tick={{ fontSize: 9, fontWeight: 900, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#6B5E57" tick={{ fontSize: 9, fontWeight: 900, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#3E2C2305' }}
                  contentStyle={{ background: '#FFF', border: '1px solid rgba(62,44,35,0.1)', borderRadius: 12, color: '#3E2C23', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', fontWeight: 800, fontSize: 10, textTransform: 'uppercase' }} 
                />
                <Legend wrapperStyle={{ fontSize: 9, fontWeight: 900, textTransform: 'uppercase', color: '#6B5E57' }} iconType="circle" />
                <Bar dataKey="Positive" stackId="a" fill={SENTIMENT_COLORS.positive} radius={[0, 0, 0, 0]} />
                <Bar dataKey="Negative" stackId="a" fill={SENTIMENT_COLORS.negative} />
                <Bar dataKey="Neutral" stackId="a" fill={SENTIMENT_COLORS.neutral} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {items.length >= 2 && (
          <div className="bg-[#FAF5ED]/30 rounded-3xl p-6 border border-[#3E2C23]/5 flex items-center justify-center flex-col">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#3E2C23] mb-6 italic w-full text-center">Multi-Dimension Matchup</h3>
            <ResponsiveContainer width="100%" height={360}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#3E2C2315" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 9, fill: '#3E2C23', fontWeight: 900, fontFamily: 'monospace', textTransform: 'uppercase' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 8, fill: '#6B5E57' }} axisLine={false} />
                {items.map((item, i) => (
                  <Radar
                    key={item.id}
                    name={item.name}
                    dataKey={item.name}
                    stroke={PALETTE[i % PALETTE.length]}
                    fill={PALETTE[i % PALETTE.length]}
                    fillOpacity={0.15}
                    strokeWidth={3}
                  />
                ))}
                <Legend wrapperStyle={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase' }} iconType="circle" />
                <Tooltip 
                   contentStyle={{ background: '#FFF', border: '1px solid rgba(62,44,35,0.1)', borderRadius: 12, color: '#3E2C23', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', fontWeight: 800, fontSize: 10, textTransform: 'uppercase' }} 
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
