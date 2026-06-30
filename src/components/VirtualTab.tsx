'use client';

import React, { useMemo } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { motion } from 'framer-motion';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import NetworkGraph from './NetworkGraph';

export default function VirtualTab() {
  const { datasets, activeDatasetId } = useDashboardStore();
  const data = datasets.find(d => d.id === activeDatasetId);
  const theme: string = 'light';

  if (!data) return null;

  const COLORS = {
    green: '#10b981',
    yellow: '#eab308',
    blue: '#3b82f6',
    red: '#ef4444',
    purple: '#a855f7',
    orange: '#f97316',
    gray: '#71717a'
  };

  const PALETTE = [
    '#3b82f6', '#a855f7', '#ef4444', '#eab308',
    '#10b981', '#71717a'
  ];

  // Category distributions
  const { categoryCounts, totalMappedRecords } = useMemo(() => {
    const cats: Record<string, number> = {};
    let totalRecords = 0;
    const raw = data?.virtualBranches || [];
    raw.forEach((b: any) => {
      const catRaw = String(b.category || '').trim();
      const cat = catRaw.toLowerCase().includes('child') ? 'Child Branch'
        : catRaw.toLowerCase().includes('virtual') ? 'Virtual Code'
        : catRaw.toLowerCase().includes('closed') ? 'Closed'
        : catRaw.toLowerCase().includes('shifted') ? 'Shifted'
        : catRaw.toLowerCase().includes('changed') ? 'Code Changed'
        : 'Other';
      
      cats[cat] = (cats[cat] || 0) + 1;
      totalRecords += b.count;
    });

    return {
      categoryCounts: Object.entries(cats).map(([name, value]) => ({ name, value })),
      totalMappedRecords: totalRecords
    };
  }, [data.virtualBranches]);

  const customTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-2 rounded-lg border text-xs shadow-md ${
          theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
        }`}>
          <span className="font-semibold text-zinc-400">{payload[0].name}:</span>
          <span className="ml-1.5 font-mono font-medium">{payload[0].value}</span>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Network routing graph visualization at the top */}
      <NetworkGraph />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category breakdown chart */}
        <div className={`border rounded-xl p-5 ${theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Category Breakdown</h3>
          {categoryCounts.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-zinc-500">
              No categories mapped.
            </div>
          ) : (
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryCounts}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryCounts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={customTooltip} />
                  <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Total Records Mapped */}
        <div className={`border rounded-xl p-5 flex flex-col justify-between ${theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">MAPPED METRICS</h3>
          
          <div className="space-y-4">
            {categoryCounts.map((cat, idx) => {
              const pct = data.virtualBranches.length ? Math.round((cat.value / data.virtualBranches.length) * 100) : 0;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-zinc-400">{cat.name}</span>
                    <span className="font-mono text-zinc-350">{cat.value}</span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
                    <div 
                      className="h-full rounded-full" 
                      style={{ width: `${pct}%`, backgroundColor: PALETTE[idx % PALETTE.length] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className={`mt-6 p-4 rounded-lg border flex items-center justify-between ${
            theme === 'dark' ? 'bg-zinc-950/60 border-zinc-800/80' : 'bg-zinc-50 border-zinc-200'
          }`}>
            <div>
              <div className="text-2xl font-bold tracking-tight font-mono text-emerald-450">
                {data.virtualBranches.length}
              </div>
              <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mt-0.5">Total Code Entries</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold tracking-tight font-mono text-zinc-350">
                {Math.round(totalMappedRecords)}
              </div>
              <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mt-0.5">Total Mapped Records</div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Register Table */}
      <div className={`border rounded-xl overflow-hidden shadow-sm ${
        theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-zinc-200'
      }`}>
        <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Full Virtual & Child Register</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
            {data.virtualBranches.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[10px] uppercase font-bold tracking-wider ${
                theme === 'dark' ? 'border-zinc-805 text-zinc-500 bg-zinc-950/20' : 'border-zinc-150 text-zinc-650 bg-zinc-50'
              }`}>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3 text-center">Total Records</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Mapped To</th>
                <th className="px-4 py-3">Note</th>
              </tr>
            </thead>
            <tbody>
              {data.virtualBranches.map((b: any, i: number) => {
                const catLower = String(b.category || '').toLowerCase();
                const pillClass = catLower.includes('closed') 
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  : catLower.includes('child')
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  : catLower.includes('virtual')
                  ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                  : 'bg-zinc-800 text-zinc-300 border border-zinc-700/50';

                return (
                  <tr key={i} className={`border-b last:border-0 ${theme === 'dark' ? 'border-zinc-800/60 hover:bg-zinc-800/20' : 'border-zinc-150 hover:bg-zinc-50'}`}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-emerald-400">{b.code || '—'}</td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-semibold">{b.count}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${pillClass}`}>
                        {b.category || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-405">{b.mappedTo || '—'}</td>
                    <td className="px-4 py-3 text-xs text-zinc-500 max-w-[200px] truncate" title={b.note}>{b.note || '—'}</td>
                  </tr>
                );
              })}
              {data.virtualBranches.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-xs text-zinc-500">
                    No child or virtual branch entries mapped.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
