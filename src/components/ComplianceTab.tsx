'use client';

import React from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { motion } from 'framer-motion';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

export default function ComplianceTab() {
  const { datasets, activeDatasetId } = useDashboardStore();
  const data = datasets.find(d => d.id === activeDatasetId);

  if (!data) return null;

  const branches = data.activeBranches;

  const COLORS = {
    green: '#10b981',
    yellow: '#f59e0b',
    blue: '#2563eb',
    red: '#ef4444',
    purple: '#8b5cf6',
    orange: '#f97316',
    gray: '#64748b'
  };

  const getFieldStatusCounts = (arr: any[], key: string) => {
    const counts: Record<string, number> = {};
    arr.forEach(item => {
      let v = String(item[key] || '').trim();
      if (!v || v.toLowerCase() === 'undefined' || v.toLowerCase() === 'null') {
        v = 'Unknown';
      }
      counts[v] = (counts[v] || 0) + 1;
    });
    delete counts['Unknown'];
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  };

  const sceStatus = getFieldStatusCounts(branches, 'sce_status');
  const tlStatus = getFieldStatusCounts(branches, 'tl_status');
  const rcStatus = getFieldStatusCounts(branches, 'clrarc_status');
  const licStatus = getFieldStatusCounts(branches, 'clralic_status');

  const sceNtr = branches.filter(b => String(b.sce_status).trim().toUpperCase() === 'NTR').length;
  const tlPending = branches.filter(b => ['NTR', 'NTF', 'APR', 'APF'].includes(String(b.tl_status).trim().toUpperCase())).length;
  const clrarcPending = branches.filter(b => ['NTF', 'APF'].includes(String(b.clrarc_status).trim().toUpperCase())).length;

  const kpis = [
    { val: branches.filter(b => String(b.sce_status).toLowerCase() === 'available').length, label: 'S&CE Available', color: COLORS.green },
    { val: sceNtr, label: 'S&CE Renewal Pending', color: COLORS.yellow },
    { val: branches.filter(b => String(b.tl_status).toLowerCase() === 'available').length, label: 'TL Available', color: COLORS.blue },
    { val: tlPending, label: 'TL Action Pending', color: COLORS.red },
    { val: branches.filter(b => String(b.clrarc_status).toLowerCase() === 'available').length, label: 'CLRA-RC Available', color: COLORS.purple },
    { val: clrarcPending, label: 'CLRA-RC Action Required', color: COLORS.orange },
  ];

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
      <div className="flex items-center justify-between pl-1">
        <h2 className="text-sm font-black uppercase tracking-widest text-zinc-400">Registration & License Compliance</h2>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        {kpis.map((kpi, idx) => (
          <div 
            key={idx} 
            className="premium-card p-4 relative overflow-hidden group hover:scale-[1.02] transition-transform"
          >
            <div className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: kpi.color }} />
            <div className="text-2xl font-black tracking-tight font-mono mb-2" style={{ color: kpi.color }}>
              {kpi.val}
            </div>
            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider leading-tight">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Doughnut Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { title: 'S&CE Registration', data: sceStatus, colors: [COLORS.green, COLORS.yellow, COLORS.gray, COLORS.blue, COLORS.red] },
          { title: 'Trade License (TL)', data: tlStatus, colors: [COLORS.green, COLORS.yellow, COLORS.blue, COLORS.red, COLORS.gray] },
          { title: 'CLRA – RC Status', data: rcStatus, colors: [COLORS.green, COLORS.yellow, COLORS.purple, COLORS.orange, COLORS.gray] },
          { title: 'CLRA – Licence Status', data: licStatus, colors: [COLORS.green, COLORS.yellow, COLORS.purple, COLORS.orange, COLORS.gray] }
        ].map((chart, idx) => (
          <div 
            key={idx} 
            className="premium-card p-6"
          >
            <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-widest mb-6 text-center">{chart.title}</h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chart.data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {chart.data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={chart.colors[index % chart.colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={customTooltip} />
                  <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: '#52525b' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      {/* Compliance Scorecard Card */}
      <div className="premium-card overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/80">
          <h3 className="text-xs font-bold text-zinc-700 uppercase tracking-widest">Compliance Scorecard (Summary Sheet)</h3>
        </div>
        <div className="p-6 space-y-5">
          {data.scorecard.length === 0 ? (
            <div className="text-center py-6 text-sm text-zinc-500 font-medium bg-zinc-50 rounded-xl border border-zinc-100">
              No summary scorecard records found.
            </div>
          ) : (
            data.scorecard.map((score, index) => {
              const pct = Math.round(score.percentage * 100);
              const color = pct >= 95 ? COLORS.green : pct >= 80 ? COLORS.yellow : COLORS.red;

              return (
                <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 py-3 border-b border-zinc-100 last:border-0 last:pb-0">
                  <div className="w-[180px] flex-shrink-0">
                    <span className="text-sm font-bold text-zinc-800">{score.name}</span>
                    <span className="block text-[11px] font-semibold text-zinc-500 mt-1 uppercase tracking-wider">Overall: {score.overall}</span>
                  </div>

                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold font-mono">
                      <span className="text-zinc-600">Progress</span>
                      <span style={{ color }}>{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden bg-zinc-100">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out" 
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>

                  <div className="text-right text-xs font-mono text-zinc-500 font-medium min-w-[150px] bg-zinc-50 px-3 py-2 rounded-lg border border-zinc-100 shadow-sm">
                    Avail: <span className="text-emerald-600 font-bold">{score.avail}</span> | 
                    Pend: <span className="text-amber-600 font-bold">{score.pending}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
}
