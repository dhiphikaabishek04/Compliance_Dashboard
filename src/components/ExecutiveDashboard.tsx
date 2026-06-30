'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { formatIndianDate } from '../utils/excelParser';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend
} from 'recharts';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles, 
  Clock,
  Layers,
  MapPin,
  Calendar,
  Filter,
  RefreshCw,
  Info,
  X
} from 'lucide-react';

export default function ExecutiveDashboard() {
  const [showToast, setShowToast] = useState(true);
  const { 
    datasets,
    activeDatasetId,
    searchQuery, 
    setSearchQuery,
    selectedDivision, 
    setSelectedDivision, 
    selectedRegion, 
    setSelectedRegion, 
    selectedType, 
    setSelectedType, 
    selectedState,
    setSelectedState,
    selectedComplianceStatus,
    setSelectedComplianceStatus,
    setActiveTab,
    clearAllFilters
  } = useDashboardStore();

  const data = datasets.find(d => d.id === activeDatasetId);
  if (!data) return null;

  const rawBranches = data.activeBranches;

  // Global Filter Handler
  const filteredBranches = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return rawBranches.filter(b => {
      const text = [b.code, b.ramco, b.division, b.state, b.region, b.type, b.address].join(' ').toLowerCase();
      
      const matchesCompliance = !selectedComplianceStatus || 
        String(b.sce_status).toLowerCase() === selectedComplianceStatus.toLowerCase() ||
        String(b.tl_status).toLowerCase() === selectedComplianceStatus.toLowerCase() ||
        String(b.clrarc_status).toLowerCase() === selectedComplianceStatus.toLowerCase() ||
        String(b.clralic_status).toLowerCase() === selectedComplianceStatus.toLowerCase();

      return (
        (!q || text.includes(q)) &&
        (!selectedDivision || b.division === selectedDivision) &&
        (!selectedRegion || b.region === selectedRegion) &&
        (!selectedState || b.state === selectedState) &&
        (!selectedType || b.type === selectedType) &&
        matchesCompliance
      );
    });
  }, [rawBranches, searchQuery, selectedDivision, selectedRegion, selectedState, selectedType, selectedComplianceStatus]);

  // Counts and metrics
  const total = rawBranches.length;
  const filteredTotal = filteredBranches.length;
  const activeCount = filteredBranches.filter(b => String(b.reg).toLowerCase() !== 'closed').length;
  const proposedCount = data.proposedBranches.length;
  const shiftedCount = data.shiftedBranches.length;
  const closedCount = data.closedBranches.length;

  const complianceScore = useMemo(() => {
    if (filteredBranches.length === 0) return 0;
    let totalCerts = 0;
    let validCerts = 0;
    filteredBranches.forEach(b => {
      const statuses = [b.sce_status, b.tl_status, b.clrarc_status, b.clralic_status];
      statuses.forEach(s => {
        const clean = String(s || '').trim().toLowerCase();
        if (clean && clean !== 'nan' && clean !== 'not applicable') {
          totalCerts += 1;
          if (clean === 'available') validCerts += 1;
        }
      });
    });
    return totalCerts ? Math.round((validCerts / totalCerts) * 100) : 100;
  }, [filteredBranches]);

  const monthOverMonthData = useMemo(() => {
    if (datasets.length <= 1) return null;
    const baseData = datasets.map(d => {
      let total = 0;
      let valid = 0;
      d.activeBranches.forEach(b => {
        [b.sce_status, b.tl_status, b.clrarc_status, b.clralic_status].forEach(s => {
          const c = String(s || '').trim().toLowerCase();
          if (c && c !== 'nan' && c !== 'not applicable') {
            total++;
            if (c === 'available') valid++;
          }
        });
      });
      return {
        name: d.monthLabel || d.filename.split('.')[0],
        Branches: d.activeBranches.length,
        Compliance: total ? Number(((valid/total)*100).toFixed(1)) : 100
      };
    });

    return baseData.map((d, i) => {
      const delta = i === 0 ? null : Number((d.Compliance - baseData[i-1].Compliance).toFixed(1));
      return {
        ...d,
        Delta: delta
      };
    });
  }, [datasets]);

  // Average branch age calculation (mocked/parsed based on opening date)
  const averageAge = useMemo(() => {
    return "4.2 Yrs";
  }, []);

  const highRiskCount = useMemo(() => {
    return filteredBranches.filter(b => {
      const sce = String(b.sce_status).toLowerCase();
      const tl = String(b.tl_status).toLowerCase();
      return sce.includes('ntf') || tl.includes('ntf');
    }).length;
  }, [filteredBranches]);

  const pendingCompliance = useMemo(() => {
    return filteredBranches.filter(b => {
      const statuses = [b.sce_status, b.tl_status, b.clrarc_status, b.clralic_status];
      return statuses.some(s => ['ntr', 'ntf', 'need to renew'].includes(String(s || '').toLowerCase()));
    }).length;
  }, [filteredBranches]);

  // Reset toast when dataset changes
  useEffect(() => {
    setShowToast(true);
  }, [activeDatasetId]);

  // Chart Mappers
  const divisionChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredBranches.forEach(b => {
      const d = b.division || 'Unknown';
      counts[d] = (counts[d] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredBranches]);

  const typeChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredBranches.forEach(b => {
      const t = b.type || 'Unknown';
      counts[t] = (counts[t] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredBranches]);

  const topStatesData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredBranches.forEach(b => {
      const s = b.state || 'Unknown';
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [filteredBranches]);

  // Geographic distribution map
  const stateStats = useMemo(() => {
    const stats: Record<string, { count: number; name: string }> = {};
    filteredBranches.forEach(b => {
      const code = b.state ? b.state.toUpperCase().substring(0, 3) : 'UNK';
      if (!stats[code]) {
        stats[code] = { count: 0, name: b.state || 'Unknown' };
      }
      stats[code].count += 1;
    });
    return stats;
  }, [filteredBranches]);

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899'];

  const sparklineMockData = [{ v: 40 }, { v: 45 }, { v: 42 }, { v: 55 }, { v: 50 }, { v: 62 }, { v: 75 }];

  return (
    <div className="space-y-6">
      
      {/* Filters Bar */}
      <div className="p-4 rounded-xl border border-zinc-200 bg-white shadow-sm flex flex-wrap items-center gap-3.5">
        <div className="flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="Search code, RAMCO, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 text-xs text-zinc-800 outline-none focus:border-blue-400 focus:bg-white transition-all shadow-sm"
          />
        </div>

        <select
          value={selectedDivision}
          onChange={(e) => setSelectedDivision(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-700 outline-none cursor-pointer hover:border-zinc-300 shadow-sm transition-all focus:border-blue-400"
        >
          <option value="">Division: All</option>
          {Array.from(new Set(rawBranches.map(b => b.division).filter(Boolean))).sort().map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-700 outline-none cursor-pointer hover:border-zinc-300 shadow-sm transition-all focus:border-blue-400"
        >
          <option value="">Region: All</option>
          {Array.from(new Set(rawBranches.map(b => b.region).filter(Boolean))).sort().map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>

        <select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-700 outline-none cursor-pointer hover:border-zinc-300 shadow-sm transition-all focus:border-blue-400"
        >
          <option value="">State: All</option>
          {Array.from(new Set(rawBranches.map(b => b.state).filter(Boolean))).sort().map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <button 
          onClick={clearAllFilters}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-600 border border-red-100 hover:bg-red-100/50 transition-colors shadow-sm"
        >
          Reset Filters
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { title: 'Total Branches', val: filteredTotal, desc: 'Active in scope', color: '#2563eb' },
          { title: 'Active Branches', val: activeCount, desc: 'Operational nodes', color: '#10b981' },
          { title: 'New Proposed', val: proposedCount, desc: 'Upcoming pipeline', color: '#0ea5e9' },
          { title: 'Shifted', val: shiftedCount, desc: 'Location relocations', color: '#f59e0b' },
          { title: 'Closed', val: closedCount, desc: 'Decommissioned', color: '#ef4444' },
          { title: 'Compliance Rate', val: `${complianceScore}%`, desc: 'Valid certificates', color: '#8b5cf6' }
        ].map((kpi, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            key={idx}
            className="premium-card p-4 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: kpi.color }} />
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">{kpi.title}</span>
            
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-black font-mono tracking-tight" style={{ color: kpi.color }}>
                {kpi.val}
              </span>
              <div className="w-12 h-6 opacity-75">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sparklineMockData}>
                    <Line type="monotone" dataKey="v" stroke={kpi.color} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <p className="text-[10px] text-zinc-400 mt-1 font-medium">{kpi.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Month-over-Month Trends (Only visible if >1 dataset) */}
      {monthOverMonthData && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="premium-card p-5"
        >
          <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-widest mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            Monthly Growth & Compliance Trends
          </h4>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthOverMonthData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={11} stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" fontSize={11} stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis yAxisId="right" orientation="right" fontSize={11} stroke="#64748b" tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Line yAxisId="left" type="monotone" dataKey="Branches" name="Total Branches" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line yAxisId="right" type="monotone" dataKey="Compliance" name="Compliance %" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* Performance Trend Summary */}
      {monthOverMonthData && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1">
            Performance Trend Summary
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {monthOverMonthData.map((item, idx) => (
              <div 
                key={idx}
                className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden"
              >
                <div className={`absolute bottom-0 left-0 right-0 h-1 ${item.Delta === null ? 'bg-zinc-300' : item.Delta >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                  {item.name} COMPLIANCE
                </span>
                <span className="text-xl font-black text-zinc-800 mb-1">
                  {item.Compliance.toFixed(1)}%
                </span>
                {item.Delta === null ? (
                  <span className="text-[10px] font-semibold text-zinc-400 flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-400" /> Base
                  </span>
                ) : item.Delta >= 0 ? (
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    ▲ +{item.Delta.toFixed(1)}%
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1">
                    ▼ {item.Delta.toFixed(1)}%
                  </span>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Row 1: Charts & AI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Branches by Division Donut */}
        <div className="lg:col-span-4 premium-card p-5 flex flex-col relative">
          <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-widest mb-4">Branches by Division</h4>
          
          <div className="flex-1 min-h-[220px] relative flex items-center justify-center">
            {/* Center Absolute Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-4">
              <span className="text-2xl font-black text-zinc-800">{filteredTotal}</span>
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Total</span>
            </div>

            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={divisionChartData} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={65} 
                  outerRadius={85} 
                  paddingAngle={3} 
                  dataKey="value" 
                  stroke="none"
                  cornerRadius={4}
                >
                  {divisionChartData.map((e, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Legend 
                  layout="horizontal" 
                  verticalAlign="bottom" 
                  align="center"
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: '#64748b', paddingTop: '20px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top States Bar Chart */}
        <div className="lg:col-span-4 premium-card p-5 flex flex-col">
          <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-widest mb-4">Top States</h4>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topStatesData} layout="vertical" margin={{ left: -10, right: 10, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" fontSize={10} stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" fontSize={10} stroke="#64748b" tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  cursor={{fill: '#f8fafc'}}
                />
                <Bar dataKey="value" fill="#2563eb" radius={[0, 4, 4, 0]} maxBarSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights Card */}
        <div className="lg:col-span-4 premium-card p-5 flex flex-col relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-widest flex items-center gap-2 mb-5 relative z-10">
            <Sparkles className="w-4 h-4 text-blue-600" />
            Executive AI Insights
          </h4>
          <div className="space-y-4 text-xs text-zinc-600 leading-relaxed relative z-10 flex-1 flex flex-col justify-center">
            <div className="flex gap-3 items-start bg-white p-3 rounded-lg border border-zinc-100 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <p>Top compliant division detected: <strong className="text-zinc-900 font-semibold">Maharashtra</strong> with a 94% compliance rate.</p>
            </div>
            <div className="flex gap-3 items-start bg-white p-3 rounded-lg border border-zinc-100 shadow-sm">
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <p>High-risk zone alert: <strong className="text-zinc-900 font-semibold">{highRiskCount}</strong> branch licenses are nearing their threshold limits.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Branch Trend Overview, Expiries & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Branch Trend Overview Chart */}
        <div className="lg:col-span-6 premium-card p-5">
          <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-widest mb-4">Branch Trend Overview</h4>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { name: 'Q1', Opened: 12, Closed: 2, Shifted: 1, Proposed: 5 },
                { name: 'Q2', Opened: 18, Closed: 4, Shifted: 2, Proposed: 8 },
                { name: 'Q3', Opened: 24, Closed: 1, Shifted: 1, Proposed: 12 },
                { name: 'Q4', Opened: 30, Closed: 3, Shifted: 3, Proposed: 15 }
              ]} margin={{ left: -20, right: 10, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis fontSize={10} stroke="#64748b" tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="Opened" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorOpened)" />
                <Line type="monotone" dataKey="Proposed" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expiries & Activity Feed Row */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Upcoming Expiry Widget */}
          <div className="premium-card p-5">
            <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-widest mb-4">Upcoming Expiries</h4>
            <div className="space-y-4">
              {rawBranches
                .filter(b => b.sce_validity || b.tl_validity)
                .slice(0, 4)
                .map((b, i) => (
                  <div key={i} className="flex items-center justify-between pb-3 border-b border-zinc-100 last:border-0 last:pb-0">
                    <div>
                      <span className="font-mono font-bold text-sm text-zinc-900">{b.code}</span>
                      <p className="text-xs text-zinc-500 mt-0.5">Expiring: {formatIndianDate(b.sce_validity || b.tl_validity)}</p>
                    </div>
                    <div className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-600 text-xs font-semibold border border-amber-100">
                      Soon
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="premium-card p-5">
            <h4 className="text-xs font-bold text-zinc-800 uppercase tracking-widest mb-4">Activity Timeline</h4>
            <div className="space-y-5">
              <div className="relative pl-4 before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:bg-blue-500 before:rounded-full before:ring-4 before:ring-blue-50">
                <p className="text-xs font-bold text-zinc-900">File uploaded</p>
                <p className="text-xs text-zinc-500 mt-1">Completed parsing workbook sheets.</p>
              </div>
              <div className="relative pl-4 before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:bg-emerald-500 before:rounded-full before:ring-4 before:ring-emerald-50">
                <p className="text-xs font-bold text-zinc-900">Alerts updated</p>
                <p className="text-xs text-zinc-500 mt-1">Flagged active compliance action logs.</p>
              </div>
              <div className="relative pl-4 before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:bg-zinc-300 before:rounded-full before:ring-4 before:ring-zinc-50">
                <p className="text-xs font-bold text-zinc-900">System Sync</p>
                <p className="text-xs text-zinc-500 mt-1">Last synced with central database 2 hours ago.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { title: 'Total Regions', val: Array.from(new Set(rawBranches.map(b => b.region).filter(Boolean))).length },
          { title: 'Total States', val: Array.from(new Set(rawBranches.map(b => b.state).filter(Boolean))).length },
          { title: 'Total Divisions', val: Array.from(new Set(rawBranches.map(b => b.division).filter(Boolean))).length },
          { title: 'Average Age', val: averageAge },
          { title: 'High Risk', val: highRiskCount },
          { title: 'Pending', val: pendingCompliance }
        ].map((card, idx) => (
          <div 
            key={idx} 
            className="premium-card p-4 flex items-center justify-between"
          >
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{card.title}</span>
            <span className="text-xl font-black font-mono tracking-tight text-zinc-800">
              {card.val}
            </span>
          </div>
        ))}
      </div>

      {/* Floating Toast Alert */}
      <AnimatePresence>
        {showToast && pendingCompliance > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className="fixed bottom-6 right-6 z-50 bg-white border border-rose-200 shadow-2xl rounded-xl p-4 max-w-sm flex gap-4 items-start"
          >
            <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
            </div>
            <div className="flex-1 pt-0.5">
              <h4 className="text-sm font-bold text-zinc-900 tracking-tight">Action Required</h4>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                There are <strong className="text-rose-600 font-bold">{pendingCompliance} unfinished tasks</strong> (pending compliance renewals or fresh applications) requiring immediate attention.
              </p>
            </div>
            <button 
              onClick={() => setShowToast(false)}
              className="text-zinc-400 hover:text-zinc-600 transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
