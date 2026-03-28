import client from './client';

export async function getNationalPulse() {
  const { data } = await client.get('/api/public/national-pulse');
  return data;
}

export async function getStateRankings() {
  try {
    const { data } = await client.get('/api/public/state-rankings');
    if (data && data.length > 0) return data;
  } catch (e) {
    console.warn('Backend offline, using mock Delhi Wards');
  }

  return [
    { state_id: 1, state: 'Bhalswa Ward', state_code: 'W-18', avg_sentiment: -0.65, volume: 1450, top_issue: 'Waste Management' },
    { state_id: 2, state: 'Greater Kailash', state_code: 'GK', avg_sentiment: 0.45, volume: 850, top_issue: 'Property Tax' },
    { state_id: 3, state: 'Hauz Khas', state_code: 'HK', avg_sentiment: 0.60, volume: 620, top_issue: 'Parks & Recreation' },
    { state_id: 4, state: 'Rajendra Nagar', state_code: 'RN', avg_sentiment: 0.15, volume: 920, top_issue: 'Water Supply' },
    { state_id: 5, state: 'Karol Bagh', state_code: 'KB', avg_sentiment: -0.20, volume: 1100, top_issue: 'Traffic Congestion' },
    { state_id: 6, state: 'Najafgarh Town', state_code: 'NJ', avg_sentiment: -0.80, volume: 1800, top_issue: 'Drainage' },
    { state_id: 7, state: 'Dwarka Sector 3', state_code: 'DW-3', avg_sentiment: -0.10, volume: 1250, top_issue: 'Stray Animals' },
    { state_id: 8, state: 'Narela', state_code: 'NR', avg_sentiment: -0.45, volume: 890, top_issue: 'Air Quality' },
    { state_id: 9, state: 'Bawana', state_code: 'BW', avg_sentiment: -0.55, volume: 1050, top_issue: 'Sanitation' },
    { state_id: 10, state: 'Mayur Vihar', state_code: 'MV', avg_sentiment: 0.25, volume: 980, top_issue: 'Street Lighting' },
    { state_id: 11, state: 'Seelampur', state_code: 'SL', avg_sentiment: -0.75, volume: 2100, top_issue: 'Infrastructure' },
    { state_id: 12, state: 'Vasant Kunj', state_code: 'VK', avg_sentiment: 0.50, volume: 720, top_issue: 'Civic Engagement' }
  ];
}

export async function getTrendingTopics() {
  const { data } = await client.get('/api/public/trending-topics');
  return data;
}

export function getOpenDataUrl(period = 'weekly') {
  return `${client.defaults.baseURL}/api/public/open-data?format=csv&period=${period}`;
}

export async function submitCitizenVoice(text: string, area?: string, category?: string) {
  const { data } = await client.post('/api/public/voice', { text, area, category });
  return data;
}

export async function getRecentVoices(limit = 20) {
  const { data } = await client.get(`/api/public/recent-voices?limit=${limit}`);
  return data;
}

export async function getAreaPulse(area: string) {
  const { data } = await client.get(`/api/public/area-pulse?area=${encodeURIComponent(area)}`);
  return data;
}

export async function getKeywords(limit = 40, stateId?: number): Promise<{ keyword: string; count: number }[]> {
  const params: Record<string, string | number> = { limit };
  if (stateId !== undefined) params.state_id = stateId;
  const { data } = await client.get('/api/public/keywords', { params });
  return data;
}

export async function getHotspots(limit = 15): Promise<{
  state_id: number; state: string; state_code: string;
  urgency_score: number; avg_sentiment: number; volume: number;
}[]> {
  const { data } = await client.get('/api/public/hotspots', { params: { limit } });
  return data;
}

export async function getMCDNews(): Promise<any[]> {
  const { data } = await client.get('/api/public/mcd-news');
  return data;
}
