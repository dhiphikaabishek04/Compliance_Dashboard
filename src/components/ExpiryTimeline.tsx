'use client';

import React, { useMemo } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { formatIndianDate, ActiveBranch } from '../utils/excelParser';
import { motion } from 'framer-motion';
import { CalendarDays, AlertTriangle, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

export default function ExpiryTimeline() {
  const { datasets, activeDatasetId, setSelectedBranch } = useDashboardStore();
  const data = datasets.find(d => d.id === activeDatasetId);

  const branches = data?.activeBranches || [];

  const expiryCategories = useMemo(() => {
    const today = new Date();
    const expired: ActiveBranch[] = [];
    const critical: ActiveBranch[] = [];
    const warning: ActiveBranch[] = [];
    const secure: ActiveBranch[] = [];

    branches.forEach(b => {
      const rawDate = b.sce_validity || b.tl_validity;
      if (!rawDate) {
        secure.push(b);
        return;
      }

      const expiry = new Date(rawDate);
      if (isNaN(expiry.getTime())) {
        secure.push(b);
        return;
      }

      const diffTime = expiry.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        expired.push(b);
      } else if (diffDays <= 30) {
        critical.push(b);
      } else if (diffDays <= 90) {
        warning.push(b);
      } else {
        secure.push(b);
      }
    });

    return { expired, critical, warning, secure };
  }, [branches]);

  const cards = [
    { title: 'Expired', count: expiryCategories.expired.length, color: '#ef4444', desc: 'Immediate renewal required', icon: AlertTriangle },
    { title: 'Critical (<30 Days)', count: expiryCategories.critical.length, color: '#f97316', desc: 'Action required this month', icon: Clock },
    { title: 'Warning (30-90 Days)', count: expiryCategories.warning.length, color: '#f59e0b', desc: 'Approaching expiry', icon: CalendarDays },
    { title: 'Secure (>90 Days)', count: expiryCategories.secure.length, color: '#10b981', desc: 'Compliant operations', icon: ShieldCheck }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between pl-1">
        <div>
          <h2 className="text-sm font-black uppercase tracking-widest text-zinc-400">License Expiry Timeline</h2>
          <p className="text-xs font-semibold text-zinc-500 mt-1">Timeline monitoring S&CE and Trade License validity states</p>
        </div>
      </div>

      {/* Threshold Columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {cards.map((card, idx) => (
          <div 
            key={idx} 
            className="premium-card p-6 relative overflow-hidden group hover:-translate-y-1 transition-transform"
          >
            <div className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: card.color }} />
            
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="text-3xl font-black font-mono tracking-tight" style={{ color: card.color }}>{card.count}</span>
                <h3 className="text-xs font-bold text-zinc-600 mt-1">{card.title}</h3>
              </div>
              <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-100 shadow-sm">
                <card.icon className="w-5 h-5" style={{ color: card.color }} />
              </div>
            </div>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* Critical Actions Log */}
      <div className="premium-card overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/80">
          <span className="text-xs font-bold text-zinc-700 uppercase tracking-widest">Active Expiry Escalations</span>
          <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-200">
            {expiryCategories.expired.length + expiryCategories.critical.length} Urgent Actions
          </span>
        </div>

        <div className="divide-y divide-zinc-100 max-h-[400px] overflow-y-auto">
          {[...expiryCategories.expired, ...expiryCategories.critical].map((b, i) => {
            const isExpired = new Date(b.sce_validity || b.tl_validity) < new Date();
            return (
              <div 
                key={i} 
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 cursor-pointer hover:bg-zinc-50/50 transition-colors group"
                onClick={() => setSelectedBranch(b)}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 shadow-sm border border-white ${isExpired ? 'bg-red-500' : 'bg-orange-500'}`} />
                  <div>
                    <span className="font-mono text-sm font-bold text-zinc-800">{b.code}</span>
                    <span className="text-xs font-semibold text-zinc-500 ml-2 font-mono">({b.ramco})</span>
                    <p className="text-xs font-medium text-zinc-500 mt-1">{b.division} &bull; {b.state}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-zinc-400 block uppercase tracking-wider mb-1">S&CE Expiry</span>
                    <span className="text-sm font-mono font-bold text-zinc-700">{formatIndianDate(b.sce_validity) || '—'}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-zinc-400 block uppercase tracking-wider mb-1">TL Expiry</span>
                    <span className="text-sm font-mono font-bold text-zinc-700">{formatIndianDate(b.tl_validity) || '—'}</span>
                  </div>
                  <div className="p-2 rounded-full bg-zinc-50 border border-zinc-100 group-hover:bg-white group-hover:border-zinc-200 group-hover:shadow-sm transition-all">
                    <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                </div>
              </div>
            );
          })}
          {expiryCategories.expired.length === 0 && expiryCategories.critical.length === 0 && (
            <div className="text-center py-16 text-sm font-medium text-zinc-500">
              No expired or approaching expiry records detected.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
