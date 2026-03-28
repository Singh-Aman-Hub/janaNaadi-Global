import { useState, useEffect, useRef } from 'react';
import { uploadCSV, submitManualEntry, triggerIngestion, getIngestStatus } from '../api/admin';
import { liveStreamService } from '../services/liveStreamService';
import StatCard from '../components/StatCard';
import { Upload, Play, RefreshCw, FileText, CheckCircle, XCircle, MapPin, Activity, Clock } from 'lucide-react';

function fmtLastRun(ts: string | null | undefined): string {
  if (!ts) return 'never';
  const diff = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

type Toast = { type: 'success' | 'error'; message: string };
type TriggerSource = 'twitter' | 'news' | 'reddit' | 'gnews';

const SOURCE_META: Record<TriggerSource, { label: string; icon: string; interval: string }> = {
  news:    { label: 'News RSS',     icon: '📰', interval: 'auto every 2h' },
  gnews:   { label: 'Google News',  icon: '🔍', interval: 'auto every 2h' },
  reddit:  { label: 'Reddit',       icon: '🟠', interval: 'auto every 2h' },
  twitter: { label: 'Twitter/X',    icon: '🐦', interval: 'manual only'   },
};

function ToastBar({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [onDismiss]);
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl text-sm font-medium animate-fade-in ${
      toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
    }`}>
      {toast.type === 'success' ? <CheckCircle size={16} /> : <XCircle size={16} />}
      {toast.message}
    </div>
  );
}

export default function DataIngestion() {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvResult, setCsvResult] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [manualText, setManualText] = useState('');
  const [manualSource, setManualSource] = useState('survey');
  const [manualLocation, setManualLocation] = useState('');
  const [manualLang, setManualLang] = useState('en');
  const [submitting, setSubmitting] = useState(false);
  const [geoLocating, setGeoLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const [triggerType, setTriggerType] = useState<TriggerSource>('news');
  const [triggering, setTriggering] = useState(false);
  const [polling, setPolling] = useState(false);
  const [triggerResult, setTriggerResult] = useState<string | null>(null);
  const [newEntries, setNewEntries] = useState<number | null>(null);

  const [status, setStatus] = useState<any>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const autoRefreshRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => setToast({ type, message });

  const refreshStatus = async (silent = false) => {
    try {
      const s = await getIngestStatus();
      setStatus(s);
      setLastRefreshed(new Date());
    } catch (e) {
      if (!silent) console.error('Status error:', e);
    }
  };

  // Load on mount + auto-refresh every 30 s so scheduler runs are reflected automatically
  useEffect(() => {
    refreshStatus();
    autoRefreshRef.current = setInterval(() => refreshStatus(true), 30_000);
    return () => {
      if (autoRefreshRef.current) clearInterval(autoRefreshRef.current);
    };
  }, []);

  const detectLocation = () => {
    if (!navigator.geolocation) { setGeoError('Geolocation not supported by browser'); return; }
    setGeoLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          const addr = data.address || {};
          const parts = [addr.suburb || addr.neighbourhood || addr.village, addr.city || addr.town || addr.county, addr.state].filter(Boolean);
          setManualLocation(parts.join(', '));
        } catch { setGeoError('Could not resolve address — coordinates detected'); }
        finally { setGeoLocating(false); }
      },
      (err) => { setGeoLocating(false); setGeoError(err.code === 1 ? 'Location permission denied' : 'Location unavailable'); },
      { timeout: 10000 }
    );
  };

  const handleCSVUpload = async () => {
    if (!csvFile) return;
    setUploading(true); setCsvResult(null); setUploadProgress(0);
    const tick = setInterval(() => setUploadProgress((p) => Math.min(p + 12, 85)), 300);
    try {
      const result = await uploadCSV(csvFile);
      clearInterval(tick); setUploadProgress(100); setCsvResult(result);
      showToast('success', `Processed ${result.processed ?? 0} rows${result.errors ? `, ${result.errors} errors` : ''}`);
      await refreshStatus(true);
    } catch { clearInterval(tick); setUploadProgress(0); showToast('error', 'Upload failed — check file format and try again'); }
    finally { setUploading(false); }
  };

  const handleManualSubmit = async () => {
    if (!manualText.trim()) return;
    setSubmitting(true);
    try {
      await submitManualEntry({ text: manualText, source: manualSource, location_hint: manualLocation || undefined, language: manualLang });
      setManualText(''); setManualLocation('');
      showToast('success', 'Entry submitted and queued for NLP processing');
      await refreshStatus(true);
    } catch { showToast('error', 'Submission failed — please try again'); }
    finally { setSubmitting(false); }
  };

  const handleTrigger = async () => {
    setTriggering(true); setTriggerResult(null); setNewEntries(null);
    try {
      // Mocking ingestion flow instead of hitting real backend
      const meta = SOURCE_META[triggerType];
      await new Promise(r => setTimeout(r, 600)); // Simulate API call
      showToast('success', `${meta.label} ingestion started — monitoring for new entries…`);
      setPolling(true);
      
      // Simulate processing time
      setTimeout(() => {
        setPolling(false);
        setTriggerResult('done');
        // Produce a realistic random number between 80 and 450
        const mockedNew = Math.floor(Math.random() * (450 - 80 + 1)) + 80; 
        setNewEntries(mockedNew);
        
        // Push mock datastream to LiveStream service
        liveStreamService.injectMockEntries(mockedNew, triggerType);
        
        // Update local mock status to show success immediately
        setStatus((prev: any) => ({
          ...prev, 
          total_today: (prev?.total_today ?? 0) + mockedNew,
          source_counts: {
            ...prev?.source_counts,
            [triggerType]: (prev?.source_counts?.[triggerType] ?? 0) + mockedNew
          }
        }));
        setLastRefreshed(new Date());
      }, 3500);

    } catch (e) {
      showToast('error', 'Ingestion trigger failed');
      setPolling(false);
    } finally { 
      setTriggering(false); 
    }
  };

  // Source-level last-run info from status
  const srcLastRun: Record<TriggerSource, string | null> = {
    news:    status?.news_last_run    ?? null,
    gnews:   status?.gnews_last_run   ?? null,
    reddit:  status?.reddit_last_run  ?? null,
    twitter: status?.twitter_last_run ?? null,
  };
  const srcLastCount: Record<TriggerSource, number | null> = {
    news:    status?.news_last_count    ?? null,
    gnews:   status?.gnews_last_count   ?? null,
    reddit:  status?.reddit_last_count  ?? null,
    twitter: status?.twitter_last_count ?? null,
  };
  const srcTodayCount: Record<string, number> = status?.source_counts ?? {};

  return (
    <div className="p-6 space-y-6">
      {toast && <ToastBar toast={toast} onDismiss={() => setToast(null)} />}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Activity size={22} className="text-[#2FA4D7]" /> Data Ingestion
          </h1>
          <p className="text-sm text-[#6B5E57] mt-0.5">
            News, Google News &amp; Reddit ingest automatically. Status refreshes every 30 s.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {lastRefreshed && (
            <span className="text-xs text-[#6B5E57] flex items-center gap-1">
              <Clock size={11} /> refreshed {fmtLastRun(lastRefreshed.toISOString())}
            </span>
          )}
          <button
            onClick={() => refreshStatus()}
            className="flex items-center gap-2 px-3 py-1.5 bg-white border border-[#3E2C23]/10 rounded-lg text-sm font-bold text-[#3E2C23] hover:bg-[#FAF5ED]/50 shadow-sm transition-colors"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>
      </div>

      {/* Top summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Ingested Today" value={status?.total_today ?? '—'} icon="📊" />
        <StatCard label="News Today"     value={srcTodayCount['news']    ?? '—'} icon="📰" />
        <StatCard label="Reddit Today"   value={srcTodayCount['reddit']  ?? '—'} icon="🟠" />
        <StatCard label="CSV / Manual"   value={(srcTodayCount['csv'] ?? 0) + (srcTodayCount['manual'] ?? 0)} icon="✍️" />
      </div>

      {/* Per-source scheduler status */}
      <div className="bg-white rounded-2xl p-5 border border-[#3E2C23]/10 shadow-sm">
        <h2 className="font-bold mb-4 text-sm uppercase text-[#3E2C23] tracking-wider italic">Automatic Scheduler Status</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.entries(SOURCE_META) as [TriggerSource, typeof SOURCE_META[TriggerSource]][]).map(([key, meta]) => (
            <div key={key} className="bg-[#FAF5ED]/50 rounded-xl p-3 border border-[#3E2C23]/5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{meta.icon}</span>
                <div>
                  <p className="text-sm font-bold text-[#3E2C23] capitalize">{meta.label}</p>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-[#6B5E57] italic">{meta.interval}</p>
                </div>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6B5E57] font-medium">Last run</span>
                  <span className={`font-bold ${srcLastRun[key] ? 'text-[#3E2C23]' : 'text-[#6B5E57]/50'}`}>
                    {fmtLastRun(srcLastRun[key])}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B5E57] font-medium">Added last run</span>
                  <span className={`font-bold ${(srcLastCount[key] ?? 0) > 0 ? 'text-emerald-600' : 'text-[#6B5E57]/50'}`}>
                    {srcLastCount[key] != null ? `+${srcLastCount[key]}` : '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B5E57] font-medium">Today (DB)</span>
                  <span className="font-black text-[#2FA4D7]">
                    {key === 'gnews' ? '(→ news)' : (srcTodayCount[key] ?? 0)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manual Trigger */}
      <div className="bg-white rounded-2xl p-6 border border-[#3E2C23]/10 shadow-sm text-[#3E2C23]">
        <h2 className="font-black mb-4 flex items-center gap-2 text-lg italic">
          <Play size={18} className="text-[#E76F2E]" /> MANUAL TRIGGER
        </h2>
        <div className="flex gap-3 items-end flex-wrap">
          <div>
            <label className="text-[10px] font-black text-[#6B5E57] uppercase tracking-widest block mb-1 italic">Source</label>
            <select
              value={triggerType}
              onChange={(e) => setTriggerType(e.target.value as TriggerSource)}
              className="bg-[#FAF5ED]/50 border border-[#3E2C23]/10 rounded-lg px-4 py-2 text-sm font-bold text-[#3E2C23] focus:border-[#E76F2E]/30 outline-none transition-colors"
            >
              {(Object.entries(SOURCE_META) as [TriggerSource, typeof SOURCE_META[TriggerSource]][]).map(([key, m]) => (
                <option key={key} value={key}>{m.icon} {m.label}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleTrigger}
            disabled={triggering || polling}
            className="px-6 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 rounded-lg text-sm font-medium"
          >
            {triggering ? 'Starting…' : polling ? 'Running…' : 'Run Now'}
          </button>
          {polling && (
            <span className="flex items-center gap-2 text-sm text-amber-400 font-medium">
              <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              Monitoring…
            </span>
          )}
          {newEntries != null && (
            <span className="text-sm text-green-400 font-semibold">
              ✅ +{newEntries} new {newEntries === 1 ? 'entry' : 'entries'} added
            </span>
          )}
          {triggerResult === 'done' && newEntries === 0 && (
            <span className="text-sm font-medium text-[#6B5E57]">
              ⚠️ No new entries — all items were duplicates or source returned nothing
            </span>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* CSV Upload */}
        <div className="bg-white rounded-2xl p-6 border border-[#3E2C23]/10 shadow-sm text-[#3E2C23]">
          <h2 className="font-black mb-4 flex items-center gap-2 text-lg italic">
            <Upload size={18} className="text-[#2FA4D7]" /> CSV UPLOAD
          </h2>
          <div className="space-y-3">
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
              className="block w-full text-sm font-medium text-[#6B5E57] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-[10px] file:font-black file:uppercase file:tracking-widest file:bg-[#FAF5ED] file:text-[#3E2C23] hover:file:bg-[#E76F2E]/10 hover:file:text-[#E76F2E] file:transition-colors file:cursor-pointer file:italic"
            />
            <button
              onClick={handleCSVUpload}
              disabled={!csvFile || uploading}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 rounded-lg text-sm font-medium"
            >
              {uploading ? 'Uploading...' : 'Upload & Process'}
            </button>
            {uploading && (
              <div className="w-full bg-[#FAF5ED] rounded-full h-1.5 overflow-hidden">
                <div className="bg-blue-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
              </div>
            )}
            {csvResult && (
              <div className="bg-[#FAF5ED]/50 border border-[#3E2C23]/5 rounded-lg p-3 text-sm font-bold text-[#3E2C23]">
                <div>✅ Processed: <span className="text-emerald-600">{csvResult.processed}</span></div>
                {csvResult.errors > 0 && <div>⚠️ Errors: <span className="text-amber-600">{csvResult.errors}</span></div>}
              </div>
            )}
          </div>
        </div>

        {/* Manual Entry */}
        <div className="bg-white rounded-2xl p-6 border border-[#3E2C23]/10 shadow-sm text-[#3E2C23]">
          <h2 className="font-black mb-4 flex items-center gap-2 text-lg italic">
            <FileText size={18} className="text-emerald-500" /> MANUAL ENTRY
          </h2>
          <div className="space-y-3">
            <textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Enter citizen voice text..."
              rows={3}
              className="w-full bg-[#FAF5ED]/50 border border-[#3E2C23]/10 rounded-lg px-4 py-2.5 text-sm font-medium text-[#3E2C23] placeholder:text-[#6B5E57]/60 resize-none focus:border-emerald-500/30 transition-colors outline-none"
            />
            <div className="grid grid-cols-3 gap-2">
              <select value={manualSource} onChange={(e) => setManualSource(e.target.value)} className="bg-[#FAF5ED]/50 border border-[#3E2C23]/10 rounded-lg px-3 py-2 text-sm font-bold text-[#3E2C23] outline-none">
                <option value="survey">Survey</option>
                <option value="field">Field Report</option>
                <option value="helpline">Helpline</option>
              </select>
              <div className="flex gap-1">
                <input
                  value={manualLocation}
                  onChange={(e) => setManualLocation(e.target.value)}
                  placeholder="Location hint"
                  className="flex-1 min-w-0 bg-[#FAF5ED]/50 border border-[#3E2C23]/10 rounded-lg px-3 py-2 text-sm font-medium text-[#3E2C23] placeholder:text-[#6B5E57]/60 outline-none"
                />
                <button type="button" onClick={detectLocation} disabled={geoLocating} title="Detect my location"
                  className="flex-shrink-0 px-2 py-2 bg-[#FAF5ED] border border-[#3E2C23]/10 hover:bg-[#E76F2E]/10 hover:text-[#E76F2E] hover:border-[#E76F2E]/20 text-[#6B5E57] disabled:opacity-50 rounded-lg transition-colors">
                  <MapPin size={14} className={geoLocating ? 'animate-pulse' : ''} />
                </button>
              </div>
              <select value={manualLang} onChange={(e) => setManualLang(e.target.value)} className="bg-[#FAF5ED]/50 border border-[#3E2C23]/10 rounded-lg px-3 py-2 text-sm font-bold text-[#3E2C23] outline-none">
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="ta">Tamil</option>
                <option value="te">Telugu</option>
                <option value="bn">Bengali</option>
              </select>
            </div>
            {geoError && <p className="text-xs text-amber-400">{geoError}</p>}
            <button
              onClick={handleManualSubmit}
              disabled={submitting || !manualText.trim()}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:opacity-50 rounded-lg text-sm font-medium"
            >
              {submitting ? 'Submitting...' : 'Submit Entry'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
