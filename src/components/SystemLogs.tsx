import React, { useState, useEffect } from 'react';
import { Activity, ShieldAlert, Search, RefreshCw, ServerCrash, Terminal, Heart } from 'lucide-react';
import { ActivityLog } from '../types';

interface SystemLogsProps {
  authToken: string;
}

export default function SystemLogs({ authToken }: SystemLogsProps) {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/logs', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setLogs(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [authToken]);

  const filteredLogs = logs.filter(l => {
    const q = search.toLowerCase();
    return l.action.toLowerCase().includes(q) ||
           l.details.toLowerCase().includes(q) ||
           l.name.toLowerCase().includes(q) ||
           l.id.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Alert Header */}
      <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex items-center justify-between text-zinc-100 flex-wrap gap-2 transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-600/10 rounded-xl text-emerald-400 font-bold">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-sans font-bold text-sm leading-none flex items-center gap-2">
              Sanitas Operations Ledger Audit System
              <span className="text-[10px] bg-red-950/40 border border-red-900 text-red-400 px-2 py-0.5 rounded-full font-mono uppercase font-bold tracking-wider shrink-0">
                ADMIN RESTRICTED
              </span>
            </h4>
            <p className="text-[10px] text-zinc-400 mt-1">Real-time syslog capture tracking administrator activities, record modifications and encryption audits</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Query logs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg text-xs border border-zinc-800 bg-zinc-900 text-zinc-100 outline-none w-36 md:w-48"
            />
          </div>

          <button
            onClick={fetchLogs}
            disabled={loading}
            className="p-1 px-2.5 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-zinc-200 text-xs flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync Logs
          </button>
        </div>
      </div>

      {/* Logs Table / Board */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden transition-all duration-300">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-950/20 text-zinc-500 font-mono text-[10px] uppercase tracking-wider border-b border-zinc-150 dark:border-zinc-850 text-center">
                <th className="py-3.5 px-4 text-left font-semibold">Log ID & Timestamps</th>
                <th className="py-3.5 px-4 text-left font-semibold">Practitioner / Attending</th>
                <th className="py-3.5 px-4 font-semibold text-left">Action Trigger</th>
                <th className="py-3.5 px-4 font-semibold text-left">Operation Details</th>
                <th className="py-3.5 px-4 font-semibold">Source Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-mono">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-zinc-400">
                    No operations logs match your search.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  return (
                    <tr key={log.id} className="hover:bg-zinc-55/35 dark:hover:bg-zinc-950/30 transition-colors text-[11px]">
                      {/* Log ID & Timestamp */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-bold text-zinc-450 dark:text-zinc-500 block">{log.id}</span>
                        <span className="text-[10px] text-zinc-400 block mt-0.5">{new Date(log.timestamp).toLocaleString()}</span>
                      </td>

                      {/* User Account */}
                      <td className="py-3 px-4 text-left">
                        <span className="font-sans font-bold text-zinc-900 dark:text-zinc-100 block">{log.name}</span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-1 uppercase tracking-wider">
                          @{log.username} ({log.role})
                        </span>
                      </td>

                      {/* Log Action trigger */}
                      <td className="py-3 px-4 font-bold text-zinc-800 dark:text-zinc-200 text-left">
                        {log.action}
                      </td>

                      {/* Operational Details */}
                      <td className="py-3 px-4 font-sans text-zinc-650 dark:text-zinc-350 leading-relaxed text-left max-w-[320px]">
                        {log.details}
                      </td>

                      {/* IP Address */}
                      <td className="py-3 px-4 text-center font-bold text-zinc-650 dark:text-zinc-400 font-mono text-[10px]">
                        {log.ipAddress}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
