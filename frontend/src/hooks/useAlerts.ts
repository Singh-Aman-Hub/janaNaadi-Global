import { useState, useEffect, useRef } from 'react';
import { getAlerts, markAlertRead, markAlertResolved } from '../api/alerts';
import { type Alert } from '../types/api';

export function useAlerts(isAdmin = false) {
  const [loading, setLoading] = useState(false);
  const prevIdsRef = useRef<Set<string>>(new Set());

  const MOCK_ALERTS: Alert[] = [
    {
      id: 'a-1',
      alert_type: 'sentiment_spike',
      severity: 'critical',
      title: 'CRITICAL NEGATIVE SENTIMENT: WASTE MANAGEMENT',
      description: 'A 300% surge in negative complaints regarding uncollected garbage was detected over the last 6 hours near the Bhalswa Landfill perimeter.',
      ac_name: 'Jahangirpuri Sector',
      population_impact: 45000,
      is_strategic: true,
      is_read: false,
      triggered_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
    {
      id: 'a-2',
      alert_type: 'volume_spike',
      severity: 'high',
      title: 'UNUSUAL VOLUME OF WATERLOGGING REPORTS',
      description: 'Significant activity tracking standing water and severely blocked drainage after recent unseasonal mild rainfall in South Delhi zones.',
      ac_name: 'Greater Kailash',
      population_impact: 12500,
      is_strategic: true,
      is_read: false,
      triggered_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      id: 'a-3',
      alert_type: 'new_issue',
      severity: 'medium',
      title: 'EMERGING ISSUE: STRAY ANIMAL MENACE',
      description: 'A growing cluster of reports detailing aggressive stray animals near primary schools and transit hubs in Sector 3.',
      ac_name: 'Dwarka',
      population_impact: 2500,
      is_strategic: false,
      is_read: false,
      triggered_at: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    }
  ];

  const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS);

  const fetch = async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const data = await getAlerts();
      if (data && data.length > 0) {
        setAlerts(data);
      }
    } catch (e) {
      console.error('Alerts fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => { fetch(); }, [isAdmin]);

  // Poll every 30 s for new alerts
  useEffect(() => {
    if (!isAdmin) return;
    const interval = setInterval(fetch, 30_000);
    return () => clearInterval(interval);
  }, [isAdmin]);

  // Fire a browser push notification when a new critical/high alert arrives
  useEffect(() => {
    if (alerts.length === 0) return;
    const currentIds = new Set(alerts.map((a) => a.id));
    if (prevIdsRef.current.size > 0) {
      for (const a of alerts) {
        if (
          !prevIdsRef.current.has(a.id) &&
          !a.is_read &&
          (a.severity === 'critical' || a.severity === 'high')
        ) {
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification(`JanaNaadi ⚠️ ${a.severity.toUpperCase()}`, {
              body: a.title,
              icon: '/favicon.ico',
            });
          }
        }
      }
    }
    prevIdsRef.current = currentIds;
  }, [alerts]);

  const handleMarkRead = async (id: string) => {
    await markAlertRead(id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, is_read: true } : a)));
  };

  const handleResolve = async (id: string) => {
    await markAlertResolved(id);
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const unreadCount = alerts.filter((a) => !a.is_read).length;

  return { alerts, loading, unreadCount, markRead: handleMarkRead, resolve: handleResolve, refetch: fetch };
}
