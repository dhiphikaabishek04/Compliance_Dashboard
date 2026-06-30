'use client';

import React from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { formatIndianDate } from '../utils/excelParser';
import { X, MapPin, Phone, Calendar, ShieldCheck, FileText, AlertTriangle } from 'lucide-react';

export default function BranchDetailDrawer() {
  const { selectedBranch, setSelectedBranch } = useDashboardStore();
  const theme: string = 'light';

  if (!selectedBranch) return null;

  const handleClose = () => {
    setSelectedBranch(null);
  };

  const getStatusClass = (status: string) => {
    const s = String(status || '').trim().toLowerCase();
    if (s === 'available') return 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/20 dark:border-emerald-500/20';
    if (['ntr', 'need to renew'].includes(s)) return 'text-yellow-600 bg-yellow-50 border-yellow-250 dark:text-yellow-400 dark:bg-yellow-950/20 dark:border-yellow-500/20';
    if (['ntf', 'need to apply fresh'].includes(s)) return 'text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-950/20 dark:border-rose-500/20';
    return 'text-zinc-600 bg-zinc-50 border-zinc-200 dark:text-zinc-400 dark:bg-zinc-800 dark:border-zinc-700';
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={handleClose}
      />

      {/* Drawer */}
      <div className={`fixed inset-y-0 right-0 z-50 w-full max-w-lg shadow-2xl border-l transform transition-transform duration-300 flex flex-col ${
        theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-800'
      }`}>
        {/* Header */}
        <div className={`p-6 border-b flex items-center justify-between ${
          theme === 'dark' ? 'border-zinc-850' : 'border-zinc-150'
        }`}>
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Branch Profile</span>
            <h2 className="text-lg font-bold tracking-tight text-zinc-100" style={{ color: theme === 'dark' ? '#f4f4f5' : '#18181b' }}>
              Branch Code: <span className="font-mono text-emerald-500">{selectedBranch.code || '—'}</span>
            </h2>
            <span className="text-xs text-zinc-500 font-mono">Ramco: {selectedBranch.ramco || '—'}</span>
          </div>
          <button 
            onClick={handleClose}
            className={`p-2 rounded-lg border transition-colors ${
              theme === 'dark' ? 'border-zinc-800 hover:bg-zinc-900 text-zinc-400' : 'border-zinc-200 hover:bg-zinc-100 text-zinc-600'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Key Identifiers */}
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-zinc-50 border-zinc-150'}`}>
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">Division</span>
              <span className="text-xs font-semibold text-zinc-200" style={{ color: theme === 'dark' ? '#e4e4e7' : '#27272a' }}>{selectedBranch.division || '—'}</span>
            </div>
            <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-zinc-50 border-zinc-150'}`}>
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">Region</span>
              <span className="text-xs font-semibold text-zinc-200" style={{ color: theme === 'dark' ? '#e4e4e7' : '#27272a' }}>{selectedBranch.region || '—'}</span>
            </div>
            <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-zinc-50 border-zinc-150'}`}>
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">State</span>
              <span className="text-xs font-semibold text-zinc-200" style={{ color: theme === 'dark' ? '#e4e4e7' : '#27272a' }}>{selectedBranch.state || '—'}</span>
            </div>
            <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-zinc-50 border-zinc-150'}`}>
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">Type</span>
              <span className="text-xs font-semibold text-zinc-200" style={{ color: theme === 'dark' ? '#e4e4e7' : '#27272a' }}>{selectedBranch.type || '—'}</span>
            </div>
          </div>

          {/* Compliance Status Checks */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Compliance Checklist</h3>
            
            <div className="space-y-2">
              {[
                { name: 'S&CE Registration', status: selectedBranch.sce_status, validity: selectedBranch.sce_validity },
                { name: 'Trade License (TL)', status: selectedBranch.tl_status, validity: selectedBranch.tl_validity },
                { name: 'CLRA – RC', status: selectedBranch.clrarc_status, validity: 'N/A' },
                { name: 'CLRA – Licence', status: selectedBranch.clralic_status, validity: 'N/A' }
              ].map((item, idx) => (
                <div key={idx} className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                  theme === 'dark' ? 'bg-zinc-900/20 border-zinc-800/80' : 'bg-white border-zinc-150'
                }`}>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <div>
                      <span className="text-xs font-semibold text-zinc-300" style={{ color: theme === 'dark' ? '#d4d4d8' : '#3f3f46' }}>{item.name}</span>
                      {item.validity && item.validity !== 'N/A' && (
                        <span className="block text-[10px] text-zinc-500 mt-0.5">Expiry: {formatIndianDate(item.validity)}</span>
                      )}
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusClass(item.status)}`}>
                    {item.status || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Operational Details */}
          <div className={`p-5 rounded-xl border space-y-4 ${theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-zinc-50 border-zinc-150'}`}>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Operational Dossier
            </h4>
            
            <div className="space-y-3 divide-y divide-zinc-800/60">
              <div className="pt-3 first:pt-0">
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Opening Date</span>
                <span className="text-xs font-mono text-zinc-300" style={{ color: theme === 'dark' ? '#d4d4d8' : '#3f3f46' }}>
                  {formatIndianDate(selectedBranch.opened)}
                </span>
              </div>
              <div className="pt-3">
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Contact Person</span>
                <span className="text-xs text-zinc-300" style={{ color: theme === 'dark' ? '#d4d4d8' : '#3f3f46' }}>
                  {selectedBranch.contact || '—'}
                </span>
              </div>
              <div className="pt-3">
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Location Address</span>
                <span className="text-xs text-zinc-405 leading-relaxed block" style={{ color: theme === 'dark' ? '#a1a1aa' : '#52525b' }}>
                  {selectedBranch.address || '—'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className={`p-6 border-t flex items-center gap-3 ${
          theme === 'dark' ? 'border-zinc-850 bg-zinc-950/60' : 'border-zinc-150 bg-zinc-50'
        }`}>
          <button 
            onClick={() => alert(`Initiating compliance check for branch ${selectedBranch.code}`)}
            className="flex-1 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/10 transition-colors"
          >
            Trigger Audit
          </button>
          <button 
            onClick={handleClose}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
              theme === 'dark' ? 'border-zinc-800 hover:bg-zinc-900 text-zinc-400' : 'border-zinc-200 hover:bg-zinc-100 text-zinc-700'
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}
