'use client';

import React, { useMemo, useState } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { formatIndianDate, ActiveBranch } from '../utils/excelParser';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  flexRender,
  createColumnHelper
} from '@tanstack/react-table';
import { 
  ChevronDown, 
  ChevronUp, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Copy, 
  Check,
  Search,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ActiveBranchesTab() {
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
    selectedState,
    setSelectedState,
    selectedComplianceStatus,
    clearAllFilters
  } = useDashboardStore();

  const data = datasets.find(d => d.id === activeDatasetId);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Drawer local state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerBranch, setDrawerBranch] = useState<ActiveBranch | null>(null);

  const activeBranches = data?.activeBranches || [];

  const divisions = useMemo(() => Array.from(new Set(activeBranches.map(b => b.division).filter(Boolean))).sort(), [activeBranches]);
  const regions = useMemo(() => Array.from(new Set(activeBranches.map(b => b.region).filter(Boolean))).sort(), [activeBranches]);
  const states = useMemo(() => Array.from(new Set(activeBranches.map(b => b.state).filter(Boolean))).sort(), [activeBranches]);

  // Apply filters
  const filteredData = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return activeBranches.filter(b => {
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
        (!selectedType || b.type === selectedType) &&
        (!selectedState || String(b.state).trim().toLowerCase() === selectedState.trim().toLowerCase()) &&
        matchesCompliance
      );
    });
  }, [activeBranches, searchQuery, selectedDivision, selectedRegion, selectedType, selectedState, selectedComplianceStatus]);

  // Summary Metrics calculations
  const summaryMetrics = useMemo(() => {
    const total = filteredData.length;
    const active = filteredData.filter(b => String(b.reg).toLowerCase() !== 'closed').length;
    const owned = filteredData.filter(b => String(b.type).toLowerCase() === 'owned').length;
    const clientSite = filteredData.filter(b => String(b.type).toLowerCase().includes('client') || String(b.type).toLowerCase().includes('site')).length;
    const hybrid = filteredData.filter(b => String(b.type).toLowerCase().includes('hybrid')).length;

    let certsTotal = 0;
    let certsAvail = 0;
    filteredData.forEach(b => {
      const statuses = [b.sce_status, b.tl_status, b.clrarc_status, b.clralic_status];
      statuses.forEach(s => {
        const clean = String(s || '').trim().toLowerCase();
        if (clean && clean !== 'nan' && clean !== 'not applicable') {
          certsTotal += 1;
          if (clean === 'available') certsAvail += 1;
        }
      });
    });
    const compliancePct = certsTotal ? Math.round((certsAvail / certsTotal) * 100) : 100;

    const highRisk = filteredData.filter(b => {
      const sce = String(b.sce_status).toLowerCase();
      const tl = String(b.tl_status).toLowerCase();
      return sce.includes('ntf') || tl.includes('ntf');
    }).length;

    const pendingRenewal = filteredData.filter(b => {
      const sce = String(b.sce_status).toLowerCase();
      const tl = String(b.tl_status).toLowerCase();
      return sce.includes('ntr') || tl.includes('ntr') || sce.includes('renew') || tl.includes('renew');
    }).length;

    return { total, active, owned, clientSite, hybrid, compliancePct, highRisk, pendingRenewal };
  }, [filteredData]);

  // Copy click handler
  const handleCopyCode = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  const handleRowClick = (branch: ActiveBranch) => {
    setDrawerBranch(branch);
    setIsDrawerOpen(true);
  };

  // Modern Pills mapping
  const StatusPill = ({ status }: { status: string }) => {
    const s = String(status || '').trim();
    if (!s || s.toLowerCase() === 'nan' || s.toLowerCase() === 'not applicable') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-500 border border-zinc-200 shadow-sm whitespace-nowrap">
          N/A
        </span>
      );
    }
    const su = s.toLowerCase();
    if (su === 'available') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm whitespace-nowrap">
          Available
        </span>
      );
    }
    if (['ntr', 'need to renew', 'renewal due', 'renewal'].includes(su)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shadow-sm whitespace-nowrap">
          Renewal Due
        </span>
      );
    }
    if (['ntf', 'need to apply fresh', 'expired'].includes(su)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-sm whitespace-nowrap">
          Expired
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 shadow-sm whitespace-nowrap">
        Pending
      </span>
    );
  };

  const columnHelper = createColumnHelper<ActiveBranch>();

  const columns = useMemo(() => [
    columnHelper.accessor('sno', {
      header: ({ table }) => (
        <div className="flex justify-center">
          <input 
            type="checkbox" 
            checked={table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
            className="w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500 cursor-pointer transition-colors"
          />
        </div>
      ),
      cell: info => (
        <div className="flex justify-center">
          <input 
            type="checkbox" 
            checked={info.row.getIsSelected()}
            onChange={info.row.getToggleSelectedHandler()}
            onClick={e => e.stopPropagation()}
            className="w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500 cursor-pointer transition-colors"
          />
        </div>
      )
    }),
    columnHelper.accessor('code', {
      header: 'Branch Code',
      cell: info => {
        const val = info.getValue() || '';
        return (
          <div className="flex items-center justify-between group">
            <button 
              onClick={(e) => { e.stopPropagation(); handleRowClick(info.row.original); }}
              className="text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline text-left transition-colors"
            >
              {val}
            </button>
            <button 
              onClick={(e) => handleCopyCode(e, val)}
              className="p-1.5 rounded-md hover:bg-zinc-100 text-zinc-400 hover:text-zinc-700 opacity-0 group-hover:opacity-100 transition-all"
            >
              {copiedCode === val ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        );
      }
    }),
    columnHelper.accessor('ramco', {
      header: 'RAMCO Code',
      cell: info => <span className="text-zinc-600 text-xs font-mono font-medium">{info.getValue() || '—'}</span>
    }),
    columnHelper.accessor('division', {
      header: 'Division',
      cell: info => info.getValue() ? (
        <span className="text-zinc-800 text-xs font-semibold">
          {info.getValue()}
        </span>
      ) : '—'
    }),
    columnHelper.accessor('state', {
      header: 'State',
      cell: info => (
        <span className="text-xs font-medium text-zinc-700" title={info.getValue()}>
          {info.getValue() || '—'}
        </span>
      )
    }),
    columnHelper.accessor('region', {
      header: 'Region',
      cell: info => info.getValue() ? (
        <span className="text-zinc-700 text-xs font-medium">
          {info.getValue()}
        </span>
      ) : '—'
    }),
    columnHelper.accessor('type', {
      header: 'Type',
      cell: info => <span className="text-xs text-zinc-500 font-medium">{info.getValue() || '—'}</span>
    }),
    columnHelper.accessor('sce_status', {
      header: 'S&CE Status',
      cell: info => <StatusPill status={info.getValue()} />
    }),
    columnHelper.accessor('tl_status', {
      header: 'Trade License',
      cell: info => <StatusPill status={info.getValue()} />
    }),
    columnHelper.accessor('opened', {
      header: 'Opening Date',
      cell: info => <span className="text-zinc-500 text-xs font-medium">{formatIndianDate(info.getValue())}</span>
    })
  ], [columnHelper, copiedCode]);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting, pagination, rowSelection },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel()
  });

  return (
    <div className="space-y-6">
      
      {/* Summary KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-4">
        {[
          { title: 'Total Branches', val: summaryMetrics.total, color: 'text-blue-600' },
          { title: 'Active Units', val: summaryMetrics.active, color: 'text-emerald-600' },
          { title: 'Owned sites', val: summaryMetrics.owned, color: 'text-purple-600' },
          { title: 'Client Sites', val: summaryMetrics.clientSite, color: 'text-cyan-600' },
          { title: 'Hybrid Units', val: summaryMetrics.hybrid, color: 'text-indigo-600' },
          { title: 'Compliance %', val: `${summaryMetrics.compliancePct}%`, color: 'text-teal-600' },
          { title: 'High Risk', val: summaryMetrics.highRisk, color: 'text-red-600' },
          { title: 'Renewal Due', val: summaryMetrics.pendingRenewal, color: 'text-amber-600' }
        ].map((kpi, idx) => (
          <div 
            key={idx}
            className="premium-card p-4 flex flex-col items-start justify-center"
          >
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">{kpi.title}</span>
            <span className={`text-2xl font-black font-mono tracking-tight ${kpi.color}`}>
              {kpi.val}
            </span>
          </div>
        ))}
      </div>

      {/* Top Filter Bar */}
      <div className="p-4 rounded-xl border border-zinc-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[200px]">
          <div className="relative w-full sm:w-[260px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search code, RAMCO, city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-sm text-zinc-800 outline-none transition-all focus:border-blue-400 focus:bg-white shadow-sm"
            />
          </div>

          <select
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
            className="px-4 py-2 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-700 outline-none cursor-pointer hover:border-zinc-300 shadow-sm transition-all focus:border-blue-400"
          >
            <option value="">Division: All</option>
            {divisions.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-4 py-2 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-700 outline-none cursor-pointer hover:border-zinc-300 shadow-sm transition-all focus:border-blue-400"
          >
            <option value="">Region: All</option>
            {regions.map(r => <option key={r} value={r}>{r}</option>)}
          </select>

          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="px-4 py-2 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-700 outline-none cursor-pointer hover:border-zinc-300 shadow-sm transition-all focus:border-blue-400"
          >
            <option value="">State: All</option>
            {states.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-3">
          {(searchQuery || selectedDivision || selectedRegion || selectedState || selectedComplianceStatus) && (
            <button 
              onClick={clearAllFilters}
              className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 transition-all shadow-sm"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Modern TanStack Table */}
      <div className="premium-card overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50/50">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-zinc-400" />
            <span className="text-xs font-bold text-zinc-700 uppercase tracking-widest">Active Branch Explorer</span>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-600 border border-blue-100 shadow-sm">
            {filteredData.length} records found
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr 
                  key={headerGroup.id} 
                  className="border-b border-zinc-200 text-[11px] uppercase font-black tracking-wider text-zinc-500 bg-zinc-50/80"
                >
                  {headerGroup.headers.map(header => (
                    <th 
                      key={header.id} 
                      className="px-6 py-4 cursor-pointer select-none group transition-colors hover:bg-zinc-100/50"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex items-center gap-2">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <div className="text-zinc-300 group-hover:text-zinc-500 transition-colors">
                          {header.column.getIsSorted() === 'asc' ? <ChevronUp className="w-4 h-4" /> : 
                           header.column.getIsSorted() === 'desc' ? <ChevronDown className="w-4 h-4" /> : null}
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => (
                <tr 
                  key={row.id} 
                  onClick={() => handleRowClick(row.original)}
                  className="border-b border-zinc-100 transition-colors cursor-pointer hover:bg-blue-50/30 group"
                >
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 align-middle group-hover:border-transparent">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-16 text-sm text-zinc-500 font-medium">
                    No branches found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredData.length > 0 && (
          <div className="px-6 py-4 flex items-center justify-between border-t border-zinc-200 text-sm bg-zinc-50/50">
            <span className="text-zinc-600 font-medium">
              Showing <strong className="text-zinc-900">{table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}</strong> to <strong className="text-zinc-900">{Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, filteredData.length)}</strong> of <strong className="text-zinc-900">{filteredData.length}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => table.previousPage()} 
                disabled={!table.getCanPreviousPage()} 
                className="p-2 rounded-lg border border-zinc-200 bg-white text-zinc-600 shadow-sm hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => table.nextPage()} 
                disabled={!table.getCanNextPage()} 
                className="p-2 rounded-lg border border-zinc-200 bg-white text-zinc-600 shadow-sm hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Side Slide-over Profile Drawer */}
      <AnimatePresence>
        {isDrawerOpen && drawerBranch && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-zinc-900/60 backdrop-blur-sm z-50 cursor-pointer"
            />
            
            {/* Drawer Panel */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-[500px] z-50 shadow-2xl p-8 overflow-y-auto bg-white text-zinc-900 border-l border-zinc-200"
            >
              <div className="flex items-center justify-between pb-6 border-b border-zinc-200">
                <div>
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-1">Branch Profile</span>
                  <h3 className="text-2xl font-black text-blue-600">{drawerBranch.code}</h3>
                </div>
                <button 
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-2 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800 transition-colors bg-zinc-50 border border-zinc-200 shadow-sm"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body details */}
              <div className="py-8 space-y-8 text-sm">
                
                {/* General summary */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                    <span className="text-xs uppercase font-bold text-zinc-500 block mb-1">RAMCO ID</span>
                    <span className="font-mono text-zinc-900 font-semibold text-base">{drawerBranch.ramco || '—'}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                    <span className="text-xs uppercase font-bold text-zinc-500 block mb-1">Division</span>
                    <span className="text-zinc-900 font-semibold text-base">{drawerBranch.division || '—'}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                    <span className="text-xs uppercase font-bold text-zinc-500 block mb-1">State</span>
                    <span className="text-zinc-900 font-semibold text-base">{drawerBranch.state || '—'}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                    <span className="text-xs uppercase font-bold text-zinc-500 block mb-1">Region</span>
                    <span className="text-zinc-900 font-semibold text-base">{drawerBranch.region || '—'}</span>
                  </div>
                </div>

                <div className="h-px bg-zinc-200" />

                {/* Licenses statuses list */}
                <div className="space-y-4">
                  <span className="text-xs uppercase font-bold text-zinc-500 block tracking-widest">License Audit Status</span>
                  
                  <div className="flex justify-between items-center py-2">
                    <span className="text-zinc-700 font-medium">Form A&B Status</span>
                    {drawerBranch.formab ? <StatusPill status="Available" /> : <StatusPill status="N/A" />}
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-zinc-700 font-medium">S&CE Registration</span>
                    <StatusPill status={drawerBranch.sce_status} />
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-zinc-700 font-medium">Trade License (TL)</span>
                    <StatusPill status={drawerBranch.tl_status} />
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-zinc-700 font-medium">CLRA RC Certificate</span>
                    <StatusPill status={drawerBranch.clrarc_status} />
                  </div>
                </div>

                <div className="h-px bg-zinc-200" />

                {/* Additional metadata */}
                <div className="space-y-3">
                  <span className="text-xs uppercase font-bold text-zinc-500 block tracking-widest">Location & Metadata</span>
                  <div className="p-5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 leading-relaxed font-medium shadow-sm">
                    {drawerBranch.address || 'No physical address details registered in workbook.'}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
