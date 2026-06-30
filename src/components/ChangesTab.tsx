'use client';

import React, { useMemo } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { formatIndianDate } from '../utils/excelParser';
import { motion } from 'framer-motion';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

export default function ChangesTab() {
  const { datasets, activeDatasetId } = useDashboardStore();
  const data = datasets.find(d => d.id === activeDatasetId);

  if (!data) return null;

  const COLORS = {
    green: '#10b981',
    yellow: '#f59e0b',
    blue: '#2563eb',
    red: '#ef4444',
    purple: '#8b5cf6',
    orange: '#f97316',
    gray: '#64748b'
  };

  const PALETTE = [
    '#2563eb', '#10b981', '#f97316', '#8b5cf6',
    '#ef4444', '#0ea5e9', '#06b6d4', '#f59e0b'
  ];

  const { reasonCounts, divisionCounts } = useMemo(() => {
    const reasons: Record<string, number> = {};
    const divisions: Record<string, number> = {};
    data.closedBranches.forEach(b => {
      const r = b.reason || 'Unknown';
      const d = b.division || 'Unknown';
      reasons[r] = (reasons[r] || 0) + 1;
      divisions[d] = (divisions[d] || 0) + 1;
    });

    return {
      reasonCounts: Object.entries(reasons).map(([name, value]) => ({ name, value })),
      divisionCounts: Object.entries(divisions).map(([name, value]) => ({ name, value }))
    };
  }, [data.closedBranches]);

  const customTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 rounded-lg border border-zinc-100 bg-white text-zinc-800 text-xs shadow-lg">
          <span className="font-semibold text-zinc-500">{payload[0].name}: </span>
          <span className="ml-1 font-mono font-bold text-zinc-900 text-sm">{payload[0].value}</span>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New Proposed Branches */}
        <div className="premium-card overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-blue-50/30">
            <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-widest">New Proposed Branches</h3>
            <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
              {data.proposedBranches.length} proposed
            </span>
          </div>
          <div className="overflow-auto max-h-[280px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-100 text-[10px] uppercase font-bold tracking-wider text-zinc-500 bg-zinc-50">
                  <th className="px-5 py-3">#</th>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Division</th>
                  <th className="px-5 py-3">State</th>
                  <th className="px-5 py-3">Region</th>
                  <th className="px-5 py-3">Type</th>
                </tr>
              </thead>
              <tbody>
                {data.proposedBranches.map((b, i) => (
                  <tr key={i} className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50 transition-colors">
                    <td className="px-5 py-3 text-zinc-400 font-mono text-[11px] font-medium">{b.sno}</td>
                    <td className="px-5 py-3 font-mono text-[11px] font-bold text-blue-600">{b.code || '—'}</td>
                    <td className="px-5 py-3 text-xs font-medium text-zinc-700">{b.division || '—'}</td>
                    <td className="px-5 py-3 text-xs text-zinc-600">{b.state || '—'}</td>
                    <td className="px-5 py-3 text-xs text-zinc-500">{b.region || '—'}</td>
                    <td className="px-5 py-3 text-xs">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-zinc-100 text-zinc-600 border border-zinc-200">
                        {b.type || '—'}
                      </span>
                    </td>
                  </tr>
                ))}
                {data.proposedBranches.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-sm text-zinc-500 font-medium">
                      No new proposed branches.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Shifted Branches */}
        <div className="premium-card overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-amber-50/30">
            <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-widest">Shifted Branches</h3>
            <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
              {data.shiftedBranches.length} shifted
            </span>
          </div>
          <div className="overflow-auto max-h-[280px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-100 text-[10px] uppercase font-bold tracking-wider text-zinc-500 bg-zinc-50">
                  <th className="px-5 py-3">WEF Date</th>
                  <th className="px-5 py-3">New Code</th>
                  <th className="px-5 py-3">Division</th>
                  <th className="px-5 py-3">State</th>
                </tr>
              </thead>
              <tbody>
                {data.shiftedBranches.map((b, i) => (
                  <tr key={i} className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50 transition-colors">
                    <td className="px-5 py-3 text-zinc-500 font-mono text-[11px] font-medium">{formatIndianDate(b.wef)}</td>
                    <td className="px-5 py-3 font-mono text-[11px] font-bold text-amber-600">{b.code || '—'}</td>
                    <td className="px-5 py-3 text-xs font-medium text-zinc-700">{b.division || '—'}</td>
                    <td className="px-5 py-3 text-xs text-zinc-600">{b.state || '—'}</td>
                  </tr>
                ))}
                {data.shiftedBranches.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-10 text-sm text-zinc-500 font-medium">
                      No shifted branches.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Closures Section */}
      <div className="space-y-5">
        <h3 className="text-sm font-black uppercase tracking-widest text-zinc-400 pl-1">Closure Intelligence</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Closure by Reason Chart */}
          <div className="premium-card p-6">
            <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-widest mb-6 text-center">Closure by Reason</h3>
            {reasonCounts.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center text-sm text-zinc-500 font-medium bg-zinc-50 rounded-xl border border-zinc-100">
                No closure data available.
              </div>
            ) : (
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={reasonCounts}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {reasonCounts.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={[COLORS.red, COLORS.yellow, COLORS.orange, COLORS.gray][index % 4]} />
                      ))}
                    </Pie>
                    <Tooltip content={customTooltip} />
                    <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: '#52525b' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Closure by Division Chart */}
          <div className="premium-card p-6">
            <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-widest mb-6 text-center">Closure by Division</h3>
            {divisionCounts.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center text-sm text-zinc-500 font-medium bg-zinc-50 rounded-xl border border-zinc-100">
                No closure data available.
              </div>
            ) : (
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={divisionCounts}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {divisionCounts.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={customTooltip} />
                    <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: '#52525b' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Closed Branches Table */}
        <div className="premium-card overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-red-50/30">
            <span className="text-xs font-bold text-zinc-700 uppercase tracking-widest">Closed Branches Detail</span>
            <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200">
              {data.closedBranches.length} closed
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-100 text-[11px] uppercase font-black tracking-wider text-zinc-500 bg-zinc-50/80">
                  <th className="px-6 py-4">Reason</th>
                  <th className="px-6 py-4">WEF Date</th>
                  <th className="px-6 py-4">Division</th>
                  <th className="px-6 py-4">State</th>
                  <th className="px-6 py-4">Region</th>
                  <th className="px-6 py-4">Ramco Code</th>
                  <th className="px-6 py-4">Opened</th>
                </tr>
              </thead>
              <tbody>
                {data.closedBranches.map((b, i) => (
                  <tr key={i} className="border-b border-zinc-100 last:border-0 hover:bg-red-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-md text-[10px] font-bold border shadow-sm ${
                        b.reason === 'BC' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-orange-50 text-orange-700 border-orange-200'
                      }`}>
                        {b.reason || '—'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-500 font-mono text-[11px] font-medium">{formatIndianDate(b.wef)}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-zinc-800">
                      {b.division ? (
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-zinc-100 text-zinc-700 border border-zinc-200 shadow-sm">
                          {b.division}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-6 py-4 text-xs text-zinc-700 font-medium">{b.state || '—'}</td>
                    <td className="px-6 py-4 text-xs text-zinc-600 font-medium">{b.region || '—'}</td>
                    <td className="px-6 py-4 font-mono text-xs text-zinc-500 font-semibold">{b.ramco || '—'}</td>
                    <td className="px-6 py-4 text-zinc-500 font-mono text-[11px] font-medium">{formatIndianDate(b.opened)}</td>
                  </tr>
                ))}
                {data.closedBranches.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-sm text-zinc-500 font-medium">
                      No closed branch entries found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
