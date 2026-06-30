'use client';

import React, { useState } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { 
  LogOut, 
  Search, 
  FileSpreadsheet, 
  Download, 
  Printer,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  BarChart3,
  Table,
  ShieldCheck,
  GitPullRequest,
  Calendar,
  User,
  Database
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { 
    datasets,
    activeDatasetId,
    setActiveDatasetId,
    activeTab, 
    setActiveTab, 
    reset, 
    searchQuery, 
    setSearchQuery
  } = useDashboardStore();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const activeDataset = datasets.find(d => d.id === activeDatasetId);

  const handleExportCSV = () => {
    if (!activeDataset) return;
    const branches = activeDataset.activeBranches;
    if (branches.length === 0) return;

    const headers = ['SNo', 'Code', 'Ramco Code', 'Division', 'State', 'Region', 'Type', 'Form A&B', 'S&CE Status', 'TL Status', 'CLRA-RC', 'CLRA Licence', 'Opened'];
    const rows = branches.map(b => [
      b.sno,
      b.code,
      b.ramco,
      b.division,
      b.state,
      b.region,
      b.type,
      b.formab ? 'Yes' : 'No',
      b.sce_status,
      b.tl_status,
      b.clrarc_status,
      b.clralic_status,
      b.opened
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Active_Branches_${activeDataset.filename.replace(/\.[^/.]+$/, "")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
    if (!activeDataset) return;
    const branches = activeDataset.activeBranches;
    if (branches.length === 0) return;

    const worksheet = XLSX.utils.json_to_sheet(branches);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Active Branches");
    XLSX.writeFile(workbook, `Active_Branches_${activeDataset.filename.replace(/\.[^/.]+$/, "")}.xlsx`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const tabs = [
    { id: 0, label: 'Executive View', icon: LayoutDashboard },
    { id: 1, label: 'Overview', icon: BarChart3 },
    { id: 2, label: 'Active Registry', icon: Table },
    { id: 3, label: 'Compliance', icon: ShieldCheck },
    { id: 4, label: 'Changes Log', icon: GitPullRequest },
    { id: 6, label: 'Expiry Timeline', icon: Calendar }
  ];

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-150 bg-[var(--background)] text-[var(--foreground)]">
      
      {/* Top Fixed Navigation Bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-[#e2e8f0] glass-panel px-6 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-white shadow-sm">
            <img src="/LOGO.png" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <span className="text-sm font-bold tracking-tight text-zinc-900">Compliance Intelligence Dashboard</span>
        </div>

        {/* Global Search Bar (for Registry Tab) */}
        {activeTab === 2 && (
          <div className="relative flex-1 max-w-sm hidden md:block">
            <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search active register..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 rounded-full border border-zinc-200 bg-zinc-50 text-xs text-zinc-800 outline-none transition-all focus:border-blue-400 focus:bg-white shadow-sm"
            />
          </div>
        )}

        <div className="flex items-center gap-4">
          
          {/* Dataset Switcher */}
          {datasets.length > 0 && (
            <div className="flex items-center gap-2 border-r border-zinc-200 pr-4">
              <Database className="w-3.5 h-3.5 text-zinc-400" />
              <select
                value={activeDatasetId || ''}
                onChange={(e) => setActiveDatasetId(e.target.value)}
                className="text-xs font-semibold bg-transparent border-none outline-none text-zinc-700 cursor-pointer hover:text-blue-600 transition-colors"
                title="Switch Month / Dataset"
              >
                {datasets.map(d => (
                  <option key={d.id} value={d.id}>{d.monthLabel || d.filename}</option>
                ))}
              </select>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleExportCSV}
              className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-blue-600 transition-colors bg-white shadow-sm"
              title="Export CSV"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleExportExcel}
              className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-emerald-600 transition-colors bg-white shadow-sm"
              title="Export Excel"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handlePrintPDF}
              className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-purple-600 transition-colors bg-white shadow-sm"
              title="Print PDF / Save Report"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-[1px] bg-zinc-200" />

          {/* Reset / Upload New */}
          <button
            onClick={reset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-all shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Start Over</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar */}
        <aside className={`flex flex-col border-r border-[#e2e8f0] bg-white transition-all duration-200 shadow-sm ${
          sidebarCollapsed ? 'w-16' : 'w-56'
        }`}>
          {/* Collapse toggle handle */}
          <div className="flex justify-end p-2 border-b border-zinc-100">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1 rounded hover:bg-zinc-100 text-zinc-500 transition-colors"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Sidebar Menu Links */}
          <nav className="flex-1 p-2 space-y-1">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100' 
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 border border-transparent'
                  }`}
                  title={tab.label}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-blue-600' : ''}`} />
                  {!sidebarCollapsed && <span>{tab.label}</span>}
                </button>
              );
            })}
          </nav>

          {/* Collapsed Sidebar User Profile footer */}
          <div className="p-4 border-t border-zinc-100 flex items-center gap-3 bg-zinc-50/50">
            <div className="w-8 h-8 rounded-full bg-white border border-zinc-200 shadow-sm flex items-center justify-center text-zinc-600">
              <User className="w-4 h-4" />
            </div>
            {!sidebarCollapsed && (
               <div>
                 <div className="text-xs font-bold text-zinc-800">HQ Admin</div>
                 <div className="text-[10px] font-semibold text-zinc-500 truncate max-w-[120px]">admin@corp.internal</div>
               </div>
            )}
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            {children}
          </div>
        </div>

      </div>

    </div>
  );
}
