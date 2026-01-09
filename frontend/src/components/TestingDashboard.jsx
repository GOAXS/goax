import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, AlertTriangle, Activity, TrendingUp, RefreshCw, ChevronDown, ChevronRight, Zap, Shield, Bug, FolderOpen } from 'lucide-react';

const API_URL = 'http://35.212.62.247:8000';

export default function TestingDashboard() {
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [expandedSession, setExpandedSession] = useState(null);
  const [sessionDetails, setSessionDetails] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch(API_URL + '/api/smart-test/stats');
      const data = await res.json();
      setStats(data);
      setSessions(data.recent_sessions || []);
      setLoading(false);
    } catch (e) {
      console.error('Failed to fetch stats:', e);
      setLoading(false);
    }
  };

  const fetchSessionDetails = async (sessionId) => {
    if (sessionDetails[sessionId]) {
      setExpandedSession(expandedSession === sessionId ? null : sessionId);
      return;
    }
    try {
      const res = await fetch(API_URL + '/api/smart-test/session/' + sessionId);
      const data = await res.json();
      setSessionDetails(prev => ({ ...prev, [sessionId]: data }));
      setExpandedSession(sessionId);
    } catch (e) {
      console.error('Failed to fetch session:', e);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-slate-950 min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Shield className="w-8 h-8 text-blue-400" />
          Testing Dashboard
        </h1>
        <button onClick={fetchStats} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 flex items-center gap-2">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-slate-400 text-sm mb-2">Total Tests</div>
          <div className="text-2xl font-bold text-white">{stats?.total_tests || 0}</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-green-400 text-sm mb-2">Passed</div>
          <div className="text-2xl font-bold text-green-400">{stats?.passed || 0}</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-red-400 text-sm mb-2">Failed</div>
          <div className="text-2xl font-bold text-red-400">{stats?.failed || 0}</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-blue-400 text-sm mb-2">Success Rate</div>
          <div className="text-2xl font-bold text-blue-400">{stats?.total_tests > 0 ? Math.round((stats.passed / stats.total_tests) * 100) : 0}%</div>
        </div>
      </div>

      {stats?.top_error_types?.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-white mb-4">Top Error Types</h2>
          <div className="space-y-2">
            {stats.top_error_types.map((err, i) => (
              <div key={i} className="flex justify-between bg-slate-700 rounded p-2">
                <span className="text-slate-300">{err.type}</span>
                <span className="text-red-400">{err.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-slate-800 rounded-lg p-4">
        <h2 className="text-lg font-semibold text-white mb-4">Recent Sessions</h2>
        {sessions.length === 0 ? (
          <div className="text-slate-400 text-center py-8">No test sessions yet</div>
        ) : (
          <div className="space-y-2">
            {sessions.map((session, idx) => (
              <div key={session.id || idx} className="bg-slate-700 rounded-lg">
                <div className="flex justify-between p-3 cursor-pointer hover:bg-slate-600" onClick={() => fetchSessionDetails(session.id)}>
                  <div className="flex items-center gap-3">
                    {expandedSession === session.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    <span className="text-white">{session.id}</span>
                    <span className={session.status === 'passed' ? 'px-2 py-0.5 rounded text-xs bg-green-400/20 text-green-400' : 'px-2 py-0.5 rounded text-xs bg-red-400/20 text-red-400'}>{session.status}</span>
                  </div>
                  <span className="text-slate-400 text-sm">{session.test_count} tests</span>
                </div>
                {expandedSession === session.id && sessionDetails[session.id] && (
                  <div className="border-t border-slate-600 p-3">
                    {sessionDetails[session.id].attempts?.map((attempt, i) => (
                      <div key={i} className="bg-slate-800 rounded p-2 mb-2">
                        <div className="text-sm text-slate-300">Attempt {attempt.attempt_number}: {attempt.status}</div>
                        {attempt.errors?.map((err, j) => <div key={j} className="text-xs text-red-400 mt-1">{err}</div>)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
