import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Marker, Tooltip, useMap } from 'react-leaflet';
import { useHeatmapData } from '../hooks/useHeatmapData';
import HeatmapLegend from '../components/HeatmapLegend';
import RegionPanel from '../components/RegionPanel';
import FilterSidebar from '../components/FilterSidebar';
import { getHeatmapHistory } from '../api/heatmap';
import { scoreToHeatColor, urgencyToHeatColor } from '../utils/colors';
import { useFilters } from '../context/FilterContext';
import { SlidersHorizontal, Zap, TrendingDown } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const INDIA_CENTER: [number, number] = [22.5, 82.0];
const ZOOM_LEVELS: Record<string, number> = {
  state: 5,
  district: 7,
  constituency: 9,
  ward: 11,
};

const STATE_NAME_ALIASES: Record<string, string> = {
  'Andaman & Nicobar Island': 'Andaman and Nicobar Islands',
  'Arunanchal Pradesh': 'Arunachal Pradesh',
  'Jammu & Kashmir': 'Jammu and Kashmir',
  'NCT of Delhi': 'Delhi',
  'Dadra and Nagar Haveli': 'Dadra and Nagar Haveli and Daman and Diu',
};

const canonicalStateName = (name: string): string => {
  const trimmed = (name || '').trim();
  return STATE_NAME_ALIASES[trimmed] || trimmed;
};

function MapUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.2 });
  }, [center, zoom, map]);
  return null;
}

export default function HeatmapView() {
  const { data, loading, level, breadcrumbs, drillDown, navigateTo } = useHeatmapData();
  const { filters } = useFilters();
  const [selectedRegion, setSelectedRegion] = useState<any>(null);
  const [geoData, setGeoData] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [heatMode, setHeatMode] = useState<'sentiment' | 'urgency'>('sentiment');

  // Timeline: null = live (today), otherwise a YYYY-MM-DD date string
  const [timelineDay, setTimelineDay] = useState<number>(29); // 0=30daysAgo, 29=today
  const [isLive, setIsLive] = useState(true);
  const [historyData, setHistoryData] = useState<any[] | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Delhi zones data extracted from reference image
  const DELHI_ZONES = [
    { id: 'narela', name: 'Narela Zone', lat: 28.85, lng: 77.08 },
    { id: 'civil-lines', name: 'Civil Lines Zone', lat: 28.70, lng: 77.22 },
    { id: 'rohini', name: 'Rohini Zone', lat: 28.73, lng: 77.10 },
    { id: 'keshavpuram', name: 'Keshavpuram Zone', lat: 28.69, lng: 77.16 },
    { id: 'city-sp', name: 'City SP Zone', lat: 28.66, lng: 77.23 },
    { id: 'karol-bagh', name: 'Karol Bagh Zone', lat: 28.65, lng: 77.19 },
    { id: 'central', name: 'Central Zone', lat: 28.57, lng: 77.25 },
    { id: 'south', name: 'South Zone', lat: 28.53, lng: 77.19 },
    { id: 'west', name: 'West Zone', lat: 28.63, lng: 77.08 },
    { id: 'najafgarh', name: 'Najafgarh Zone', lat: 28.55, lng: 76.98 },
    { id: 'shahdara-north', name: 'Shahdara North Zone', lat: 28.70, lng: 77.29 },
    { id: 'shahdara-south', name: 'Shahdara South Zone', lat: 28.62, lng: 77.30 },
  ];

  // Derive the date string for a given slider position (0=30daysAgo, 29=today)
  const sliderToDate = (day: number): string => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - day));
    return d.toISOString().slice(0, 10);
  };

  const handleSliderChange = async (val: number) => {
    setTimelineDay(val);
    if (val === 29) {
      setIsLive(true);
      setHistoryData(null);
      return;
    }
    setIsLive(false);
    const dateStr = sliderToDate(val);
    setLoadingHistory(true);
    try {
      const d = await getHeatmapHistory(dateStr);
      setHistoryData(d);
    } catch (e) {
      console.error('History fetch error:', e);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Use history data when available, else live data
  const activeData = isLive ? data : (historyData ?? data);

  const activeFilterCount = [
    filters.topic,
    filters.source,
    filters.language,
    filters.sentiment,
    filters.timeRange !== '30d' ? filters.timeRange : null,
  ].filter(Boolean).length;

  // Load GeoJSON for state-level choropleth
  useEffect(() => {
    fetch('/geojson/india_states.geojson')
      .then((res) => {
        if (!res.ok) throw new Error('GeoJSON not found');
        return res.json();
      })
      .then((data) => {
        if (data?.features?.length > 0) {
          setGeoData(data);
        } else {
          console.warn('india_states.geojson is empty - map outlines will not render');
        }
      })
      .catch((err) => console.error('Failed to load map data:', err));
  }, []);

  // Build a lookup from state name → heatmap data
  const stateDataMap = useMemo(() => {
    const map = new Map<string, any>();
    activeData.forEach((d) => {
      const key = canonicalStateName(d.name);
      map.set(key, d);
      if (key !== d.name) {
        map.set(d.name, d);
      }
    });
    return map;
  }, [activeData]);

  // Merge heatmap data into GeoJSON features for choropleth
  const mergedGeoJson = useMemo(() => {
    if (!geoData || level !== 'state') return null;
    return {
      ...geoData,
      features: geoData.features.map((f: any) => ({
        ...f,
        properties: {
          ...f.properties,
          name: f.properties.ST_NM || f.properties.name || f.properties.NAME_1 || 'Unknown',
          ...(stateDataMap.get(canonicalStateName(f.properties.ST_NM || f.properties.name || f.properties.NAME_1 || 'Unknown')) || stateDataMap.get(f.properties.ST_NM || f.properties.name || f.properties.NAME_1 || 'Unknown') || {}),
        },
      })),
    };
  }, [geoData, stateDataMap, level]);

  // Handle Delhi Drilldown
  const [zoomedDelhi, setZoomedDelhi] = useState(false);
  
  // Compute center from data or default to India (or Delhi if zoomed)
  const DELHI_CENTER: [number, number] = [28.6139, 77.2090];
  const center: [number, number] = zoomedDelhi 
    ? DELHI_CENTER 
    : (level !== 'state' && activeData.length > 0
        ? [
            activeData.reduce((s, d) => s + d.lat, 0) / activeData.length,
            activeData.reduce((s, d) => s + d.lng, 0) / activeData.length,
          ]
        : INDIA_CENTER);

  const zoom = zoomedDelhi ? 10.5 : (ZOOM_LEVELS[level] || 5);
  // Custom divIcon generator for minimalistic pin-point zones
  const getMinimalZoneIcon = (name: string, isCritical: boolean) => {
    const color = isCritical ? '#ef4444' : '#3b82f6';
    return L.divIcon({
      html: `<div style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
               <div style="width: 8px; height: 8px; border-radius: 50%; background-color: ${color}; border: 1.5px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.8);"></div>
               <span style="color: rgba(255,255,255,0.9); font-size: 10px; font-weight: 700; text-shadow: 1px 1px 3px black, -1px -1px 3px black; white-space: nowrap;">${name}</span>
             </div>`,
      className: '', // Removes default leaflet icon styles
      iconSize: [150, 20],
      iconAnchor: [4, 10] // Anchor perfectly on the small 8px dot
    });
  };

  // Style each state polygon by sentiment or urgency score
  const stateStyle = (feature: any) => {
    const props = feature?.properties;
    const hasData = props.volume > 0;
    const color = heatMode === 'urgency'
      ? urgencyToHeatColor(props.urgency_score ?? 0)
      : scoreToHeatColor(props.avg_sentiment);
    
    // Hide state borders if we are in zoomed Delhi view to focus on the zones
    if (zoomedDelhi) {
        const isDelhi = ['Delhi', 'NCT of Delhi'].includes(props.name);
        if (isDelhi) {
           return {
             fillColor: '#1e293b',
             fillOpacity: 0.05,
             color: '#fbbf24', // prominent border for Delhi container
             weight: 3,
           };
        }
        return {
          fillColor: '#1e293b',
          fillOpacity: 0.1,
          color: '#334155',
          weight: 0.5,
        };
    }

    return {
      fillColor: hasData ? color : '#334155',
      fillOpacity: hasData ? 0.8 : 0.2,
      color: '#475569',
      weight: 1,
    };
  };

  // Interaction handlers for each state
  const onEachState = (feature: any, layer: L.Layer) => {
    const props = feature.properties;
    const hasData = props.avg_sentiment !== undefined && props.volume > 0;
    const isDelhi = ['Delhi', 'NCT of Delhi'].includes(props.name);

    if (!zoomedDelhi) {
      layer.bindTooltip(
        `<div style="text-align:center;font-family:system-ui;padding:2px">
          <div style="font-weight:700;font-size:13px;margin-bottom:2px">${props.name}</div>
          ${hasData
            ? `<div style="font-size:11px;color:#94a3b8">Score: ${Math.round(((props.avg_sentiment + 1) / 2) * 100)} · ${props.volume} voices${props.urgency_score > 0 ? ` · Urgency: ${Math.round(props.urgency_score * 100)}` : ''}</div>`
            : '<div style="font-size:11px;color:#64748b">No data</div>'}
          ${isDelhi ? '<div style="margin-top:4px;color:#60a5fa;font-size:10px;font-weight:bold">Click to zoom into Delhi</div>' : ''}
        </div>`,
        { sticky: true, className: 'leaflet-tooltip-custom' }
      );
    }

    (layer as any).on({
      mouseover: (e: any) => {
        if (!zoomedDelhi) {
          e.target.setStyle({ fillOpacity: 0.9, weight: 2.5, color: '#60a5fa' });
          e.target.bringToFront();
        }
      },
      mouseout: (e: any) => {
        if (!zoomedDelhi) {
          e.target.setStyle(stateStyle(feature));
        }
      },
      click: () => {
        if (isDelhi && !zoomedDelhi) {
           setZoomedDelhi(true);
           setSelectedRegion(null); // Close sidebar region if any
           return;
        }

        if (hasData && !zoomedDelhi) {
          const heatmapPoint = stateDataMap.get(props.name);
          if (heatmapPoint) {
            setSelectedRegion({ ...heatmapPoint, type: 'state' });
          }
        }
      },
    });
  };

  return (
    <div className="flex h-full">
      {/* Desktop sidebar — always visible */}
      <div className="hidden md:block">
        <FilterSidebar open />
      </div>

      {/* Mobile sidebar — drawer overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-[2000] flex">
          <div className="w-64 h-full overflow-y-auto">
            <FilterSidebar open />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 relative">
        {/* Mobile filter toggle */}
        <button
          onClick={() => setSidebarOpen((o) => !o)}
          className="md:hidden absolute top-4 left-4 z-[500] flex items-center gap-2 bg-[#3E2C23]/90 backdrop-blur border border-[#3E2C23]/20 rounded-lg px-3 py-2 text-sm font-medium"
        >
          <SlidersHorizontal size={14} />
          Filters
          {activeFilterCount > 0 && (
            <span className="bg-blue-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full leading-none">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Delhi Close Button Overlay */}
        {zoomedDelhi && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[1000] animate-in fade-in slide-in-from-top-4 duration-300">
             <button 
                onClick={() => setZoomedDelhi(false)}
                className="bg-white/10 backdrop-blur-md border border-white/20 text-white shadow-2xl px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-white/20 transition-all hover:scale-105"
             >
                <span className="text-xl">←</span> Return to India Map
             </button>
          </div>
        )}

        {/* Breadcrumbs */}
        {!zoomedDelhi && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 md:left-4 md:translate-x-0 z-[500] bg-[#3E2C23]/90 backdrop-blur rounded-lg px-4 py-2 flex items-center gap-2 text-sm border border-[#3E2C23]/20">
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="text-[#6B5E57]">›</span>}
                <button
                  onClick={() => navigateTo(i)}
                  className={`hover:text-blue-400 ${
                    i === breadcrumbs.length - 1 ? 'text-white font-medium' : 'text-[#D8CCC0]'
                  }`}
                >
                  {crumb.name}
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Mode Toggle — Sentiment vs Urgency */}
        <div className="absolute top-4 right-4 z-[500] flex gap-1 bg-[#3E2C23]/90 backdrop-blur rounded-lg p-1 border border-[#3E2C23]/20">
          <button
            onClick={() => setHeatMode('sentiment')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              heatMode === 'sentiment' ? 'bg-blue-500 text-white' : 'text-[#D8CCC0] hover:text-white'
            }`}
          >
            <TrendingDown size={12} /> Sentiment
          </button>
          <button
            onClick={() => setHeatMode('urgency')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              heatMode === 'urgency' ? 'bg-red-500 text-white' : 'text-[#D8CCC0] hover:text-white'
            }`}
          >
            <Zap size={12} /> Urgency
          </button>
        </div>

        {/* Timeline Slider */}
        <div className="absolute bottom-4 right-4 z-[500] bg-[#3E2C23]/90 backdrop-blur rounded-xl px-4 py-3 border border-[#3E2C23]/20 w-64">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#D8CCC0]">Timeline</span>
            <span className={`text-xs font-bold ${isLive ? 'text-green-400' : 'text-amber-400'}`}>
              {isLive ? '● LIVE' : sliderToDate(timelineDay)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={29}
            value={timelineDay}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            className="w-full accent-blue-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-[#D8CCC0] mt-1">
            <span>-30d</span>
            <span>Today</span>
          </div>
          {loadingHistory && (
            <div className="text-xs text-[#D8CCC0] text-center mt-1 animate-pulse">Loading…</div>
          )}
        </div>

        {/* Legend */}
        {(!zoomedDelhi) && (
          <div className="absolute bottom-20 left-4 z-[500]">
            <HeatmapLegend mode={heatMode} />
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="absolute top-4 right-4 z-[500] bg-[#3E2C23]/90 backdrop-blur rounded-lg px-4 py-2 text-sm border border-[#3E2C23]/20">
            Loading...
          </div>
        )}

        {/* Map */}
        <MapContainer
          center={INDIA_CENTER}
          zoom={5}
          className="h-full w-full"
          style={{ background: '#0F172A' }}
          zoomControl={true}
          minZoom={4}
          maxZoom={12}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
          />
          <MapUpdater center={center} zoom={zoom} />

          {/* State-level: choropleth polygons */}
          {level === 'state' && mergedGeoJson && (
            <GeoJSON
              key={`${heatMode}-${timelineDay}-${filters.source || ''}-${filters.language || ''}-${filters.sentiment || ''}-${JSON.stringify(activeData.map((d) => d.avg_sentiment))}-${zoomedDelhi}`}
              data={mergedGeoJson}
              style={stateStyle}
              onEachFeature={onEachState}
            />
          )}

          {/* Delhi Zones when zoomed in (Minimalistic Pins) */}
          {zoomedDelhi && DELHI_ZONES.map((zone) => {
             const mockScore = (zone.name.length * 11) % 100;
             const urgency = isLive ? (mockScore / 100) : ((mockScore + timelineDay) % 100) / 100;
             const isCritical = urgency > 0.6;
             
             return (
               <Marker
                 key={zone.id}
                 position={[zone.lat, zone.lng]}
                 icon={getMinimalZoneIcon(zone.name, isCritical)}
                 eventHandlers={{
                   click: () => {
                     setSelectedRegion({
                       id: zone.id,
                       name: zone.name,
                       type: 'ward',
                       avg_sentiment: 1 - (urgency * 2),
                       volume: Math.round(urgency * 5000),
                       urgency_score: urgency,
                       dominant_topic: isCritical ? 'Infrastructure' : 'Public Services'
                     });
                   }
                 }}
               />
             );
          })}

          {/* Sub-state levels: circle markers (districts/constituencies/wards) */}
          {!zoomedDelhi && level !== 'state' &&
            activeData.map((point) => (
              <CircleMarker
                key={point.id}
                center={[point.lat, point.lng]}
                radius={level === 'district' ? 14 : 10}
                fillColor={heatMode === 'urgency'
                  ? urgencyToHeatColor((point as any).urgency_score ?? 0)
                  : scoreToHeatColor(point.avg_sentiment)
                }
                fillOpacity={0.8}
                stroke={true}
                color="#1e293b"
                weight={2}
                eventHandlers={{
                  click: () => {
                    if (level !== 'ward') {
                      drillDown(point.id, point.name);
                    }
                    setSelectedRegion({ ...point, type: level });
                  },
                }}
              >
                <Tooltip direction="top" offset={[0, -10]}>
                  <div className="text-center">
                    <div className="font-bold">{point.name}</div>
                    <div>Sentiment: {point.avg_sentiment.toFixed(2)}</div>
                    <div>Volume: {point.volume.toLocaleString()}</div>
                    {point.dominant_topic && <div>Top: {point.dominant_topic}</div>}
                  </div>
                </Tooltip>
              </CircleMarker>
            ))}
        </MapContainer>

        {/* Region Panel */}
        <RegionPanel
          region={selectedRegion}
          onClose={() => setSelectedRegion(null)}
        />
      </div>
    </div>
  );
}
