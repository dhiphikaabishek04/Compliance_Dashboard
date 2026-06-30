'use client';

import React, { useMemo } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { formatIndianDate } from '../utils/excelParser';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  LineChart,
  Line
} from 'recharts';
import { 
  Search, 
  Sparkles, 
  Clock,
  Building,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function OverviewTab() {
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

  const getFieldCounts = (arr: any[], key: string) => {
    const counts: Record<string, number> = {};
    arr.forEach(item => {
      const v = String(item[key] || 'Unknown').trim();
      if (v && v.toLowerCase() !== 'nan' && v.toLowerCase() !== 'undefined') {
        counts[v] = (counts[v] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  };

  // Unique lists for global filters
  const divisions = useMemo(() => Array.from(new Set(rawBranches.map(b => b.division).filter(Boolean))).sort(), [rawBranches]);
  const regionsList = useMemo(() => Array.from(new Set(rawBranches.map(b => b.region).filter(Boolean))).sort(), [rawBranches]);
  const statesList = useMemo(() => Array.from(new Set(rawBranches.map(b => b.state).filter(Boolean))).sort(), [rawBranches]);

  // Apply filters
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

  const total = filteredBranches.length;
  const active = filteredBranches.filter(b => String(b.reg).toLowerCase() !== 'closed').length;
  const closed = data.closedBranches.length;
  const proposed = data.proposedBranches.length;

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

  const healthScore = useMemo(() => {
    if (filteredBranches.length === 0) return 0;
    const criticalCount = filteredBranches.filter(b => {
      const sce = String(b.sce_status).toLowerCase();
      const tl = String(b.tl_status).toLowerCase();
      return sce.includes('ntf') || tl.includes('ntf') || sce.includes('ntr') || tl.includes('ntr');
    }).length;

    return Math.round(((filteredBranches.length - criticalCount) / filteredBranches.length) * 100);
  }, [filteredBranches]);

  const dynamicInsights = useMemo(() => {
    const list: string[] = [];
    if (filteredBranches.length === 0) return ["No branches match current filters."];

    const criticalCount = filteredBranches.filter(b => {
      const sce = String(b.sce_status).toLowerCase();
      const tl = String(b.tl_status).toLowerCase();
      return sce.includes('ntf') || tl.includes('ntf');
    }).length;

    if (criticalCount > 0) {
      list.push(`${criticalCount} branches flagged with critical registration actions (NTF). Immediate filings suggested.`);
    } else {
      list.push("All active branch registrations are within secure renewal thresholds.");
    }

    if (complianceScore < 85) {
      list.push(`Current compliance index is below corporate benchmarks at ${complianceScore}%. Check S&CE and TL expirations.`);
    } else {
      list.push(`Compliance index is strong at ${complianceScore}%, exceeding corporate KPI thresholds.`);
    }

    return list;
  }, [filteredBranches, complianceScore]);

  const kpis = [
    { title: 'Total Branches', val: total, sub: 'Operating units', action: () => { setSelectedType(''); setActiveTab(2); }, color: '#2563eb' },
    { title: 'Active Status', val: active, sub: 'Live units', action: () => { setSelectedType('Owned'); setActiveTab(2); }, color: '#10b981' },
    { title: 'Closed (Period)', val: closed, sub: 'Decommissioned', action: () => setActiveTab(4), color: '#ef4444' },
    { title: 'Proposed Pipeline', val: proposed, sub: 'Upcoming projects', action: () => setActiveTab(4), color: '#0ea5e9' },
    { title: 'Compliance Rate', val: `${complianceScore}%`, sub: 'Valid licenses', action: () => { setSelectedComplianceStatus('Available'); setActiveTab(2); }, color: '#8b5cf6' },
    { title: 'Health Index', val: `${healthScore}%`, sub: 'Risk score', action: () => { setSelectedComplianceStatus('NTR'); setActiveTab(2); }, color: '#f59e0b' }
  ];

  const sparklineMockData = [{ v: 30 }, { v: 40 }, { v: 35 }, { v: 50 }, { v: 48 }, { v: 60 }, { v: 70 }];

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
    <div className="space-y-6">
      
      {/* Global Minimal Filter Bar */}
      <div className="p-4 rounded-xl border border-zinc-200 bg-white shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search code, RAMCO, city, state..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-sm text-zinc-800 outline-none focus:border-blue-400 focus:bg-white transition-all shadow-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-700 outline-none cursor-pointer hover:border-zinc-300 shadow-sm transition-all focus:border-blue-400 w-full sm:w-auto"
          >
            <option value="">Division: All</option>
            {divisions.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-700 outline-none cursor-pointer hover:border-zinc-300 shadow-sm transition-all focus:border-blue-400 w-full sm:w-auto"
          >
            <option value="">Region: All</option>
            {regionsList.map(r => <option key={r} value={r}>{r}</option>)}
          </select>

          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-700 outline-none cursor-pointer hover:border-zinc-300 shadow-sm transition-all focus:border-blue-400 w-full sm:w-auto"
          >
            <option value="">State: All</option>
            {statesList.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {(searchQuery || selectedDivision || selectedRegion || selectedState || selectedComplianceStatus) && (
            <button 
              onClick={clearAllFilters}
              className="flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 transition-colors shadow-sm w-full sm:w-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Minimalist Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            key={idx}
            onClick={kpi.action}
            className="premium-card p-5 relative cursor-pointer group"
          >
            <div className="absolute top-0 left-0 bottom-0 w-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: kpi.color }} />
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider block">{kpi.title}</span>
                <span className="text-3xl font-black font-mono tracking-tight mt-1 block" style={{ color: kpi.color }}>
                  {kpi.val}
                </span>
              </div>
              <div className="w-16 h-8 opacity-75">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sparklineMockData}>
                    <Line type="monotone" dataKey="v" stroke={kpi.color} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <p className="text-xs text-zinc-500 font-medium">{kpi.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Charts & Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Division Bar chart */}
        <div className="lg:col-span-8 premium-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-zinc-800 uppercase tracking-widest">Division Distribution</h3>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-md">Click bar to cross-filter</span>
          </div>

          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getFieldCounts(filteredBranches, 'division')} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={customTooltip} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: AI Insights and actions */}
        <div className="lg:col-span-4 space-y-6">
          {/* AI highlights */}
          <div className="premium-card p-6 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-50/40 to-orange-50/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <h3 className="text-sm font-bold text-zinc-800 uppercase tracking-widest flex items-center gap-2 mb-5 relative z-10">
              <Sparkles className="w-4 h-4 text-amber-500" />
              SaaS Operational Alerts
            </h3>
            <div className="space-y-4 relative z-10">
              {dynamicInsights.map((insight, idx) => (
                <div key={idx} className="flex gap-3 items-start bg-white p-3 rounded-lg border border-zinc-100 shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-700 leading-relaxed font-medium">{insight}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Action Center */}
          <div className="premium-card p-6">
            <h3 className="text-sm font-bold text-zinc-800 uppercase tracking-widest flex items-center gap-2 mb-5">
              <Clock className="w-4 h-4 text-red-500" />
              Operational Deadlines
            </h3>
            <div className="space-y-4 text-sm text-zinc-700 font-medium">
              <div className="flex justify-between items-center pb-3 border-b border-zinc-100">
                <span>Maharashtra S&CE filings</span>
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-red-50 text-red-600 border border-red-100">Overdue</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-zinc-100">
                <span>Karnataka TL Renewals</span>
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-600 border border-amber-100">3 days</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
