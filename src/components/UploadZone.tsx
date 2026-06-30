'use client';

import React, { useCallback, useState } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { parseExcelWorkbook, ParsedDashboardData } from '../utils/excelParser';
import * as XLSX from 'xlsx';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileSpreadsheet, ShieldCheck, MapPin, Database, Loader2 } from 'lucide-react';

export default function UploadZone() {
  const { addDatasets, isLoading, setIsLoading } = useDashboardStore();
  const [isDragActive, setIsDragActive] = useState(false);
  const [parsingStatus, setParsingStatus] = useState<string>('');

  const processFileAsync = (file: File): Promise<ParsedDashboardData> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTimeout(() => {
          try {
            const dataArr = e.target?.result;
            if (dataArr) {
              const wb = XLSX.read(dataArr, { type: 'array', cellDates: true });
              const parsed = parseExcelWorkbook(wb, file.name);
              resolve(parsed);
            } else {
              reject(new Error("File empty"));
            }
          } catch (err: any) {
            reject(err);
          }
        }, 50);
      };
      reader.onerror = () => reject(new Error("File read error"));
      reader.readAsArrayBuffer(file);
    });
  };

  const handleProcessFiles = useCallback(async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsLoading(true);

    const parsedDatasets: ParsedDashboardData[] = [];
    
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setParsingStatus(`Parsing ${file.name} (${i + 1}/${files.length})...`);
        const parsed = await processFileAsync(file);
        parsedDatasets.push(parsed);
      }
      
      // Once all are parsed, add to store
      addDatasets(parsedDatasets);
      
    } catch (err: any) {
      alert('Error parsing Excel files: ' + err.message);
    } finally {
      setIsLoading(false);
      setParsingStatus('');
    }
  }, [addDatasets, setIsLoading]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDragActive(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    
    if (e.dataTransfer.files?.length > 0) {
      const validFiles = Array.from(e.dataTransfer.files).filter(f => f.name.endsWith('.xlsx') || f.name.endsWith('.xls'));
      if (validFiles.length > 0) {
        handleProcessFiles(validFiles);
      } else {
        alert('Please upload Excel files (.xlsx or .xls) only.');
      }
    }
  }, [handleProcessFiles]);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFiles(e.target.files);
    }
  }, [handleProcessFiles]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--background)] transition-colors duration-150 relative overflow-hidden">
      
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Brand logo & title */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex flex-col items-center gap-3 mb-12 relative z-10"
      >
        <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-xl shadow-blue-500/20 flex items-center justify-center bg-white">
          <img src="/LOGO.png" alt="Logo" className="w-full h-full object-contain" />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-black tracking-tight text-zinc-900">Compliance Intelligence</h1>
          <p className="text-xs font-bold tracking-widest text-zinc-500 uppercase mt-1">Dashboard</p>
        </div>
      </motion.div>

      {/* Main Upload Box */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
        className="w-full max-w-xl glass-panel rounded-2xl p-10 shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-6 shadow-inner border border-blue-100">
            <FileSpreadsheet className="w-7 h-7 text-blue-600" />
          </div>

          <h2 className="text-xl font-bold tracking-tight text-zinc-800 mb-2">Upload Branch Datasets</h2>
          <p className="text-sm text-zinc-500 mb-8 max-w-sm leading-relaxed">
            Import your monthly Branch Master Excel files. You can upload multiple files at once to unlock month-over-month trends.
          </p>

          {/* Drop Zone */}
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`w-full border-2 border-dashed rounded-xl p-10 cursor-pointer transition-all duration-300 relative group overflow-hidden ${
              isDragActive 
                ? 'border-blue-500 bg-blue-50 scale-[1.02] shadow-lg shadow-blue-500/10' 
                : 'border-zinc-300 bg-zinc-50/50 hover:border-blue-400 hover:bg-blue-50/30 hover:shadow-md'
            }`}
          >
            {/* Animated hover gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <input
              type="file"
              accept=".xlsx,.xls"
              multiple
              onChange={onFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              disabled={isLoading}
            />
            
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center py-4 space-y-4 relative z-20"
                >
                  <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                  <div>
                    <p className="text-sm font-bold text-blue-700">{parsingStatus || 'Parsing workbooks...'}</p>
                    <p className="text-xs text-zinc-500 mt-1 font-medium">Extracting records</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="upload"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center relative z-20 pointer-events-none"
                >
                  <div className={`p-4 rounded-full mb-4 transition-colors duration-300 ${isDragActive ? 'bg-blue-100' : 'bg-white shadow-sm border border-zinc-100 group-hover:shadow-md'}`}>
                    <Upload className={`w-8 h-8 transition-colors duration-300 ${isDragActive ? 'text-blue-600' : 'text-zinc-400 group-hover:text-blue-500'}`} />
                  </div>
                  <p className="text-sm font-semibold text-zinc-700 mb-1">
                    <span className="text-blue-600 hover:underline">Click to browse</span> or drag & drop multiple files
                  </p>
                  <p className="text-xs text-zinc-400 font-medium">
                    Supports .XLSX and .XLS up to 50MB
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Skeleton Loaders for Loading state */}
          {isLoading && (
            <div className="w-full mt-8 space-y-3">
              <div className="h-4 bg-zinc-200/50 rounded-md animate-pulse w-3/4 mx-auto" />
              <div className="h-4 bg-zinc-200/50 rounded-md animate-pulse w-1/2 mx-auto" />
            </div>
          )}

          {/* Minimal Highlights Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-3 gap-4 w-full mt-10"
          >
            <div className="p-4 rounded-xl border border-zinc-100 bg-white/50 text-left shadow-sm">
              <Database className="w-5 h-5 text-blue-500 mb-2" />
              <div className="text-xs font-bold text-zinc-800">6 Sheets</div>
              <div className="text-[10px] text-zinc-500 mt-1 font-medium">Lifecycle logs parsed</div>
            </div>
            <div className="p-4 rounded-xl border border-zinc-100 bg-white/50 text-left shadow-sm">
              <ShieldCheck className="w-5 h-5 text-emerald-500 mb-2" />
              <div className="text-xs font-bold text-zinc-800">Compliance</div>
              <div className="text-[10px] text-zinc-500 mt-1 font-medium">S&CE, TL automated</div>
            </div>
            <div className="p-4 rounded-xl border border-zinc-100 bg-white/50 text-left shadow-sm">
              <MapPin className="w-5 h-5 text-amber-500 mb-2" />
              <div className="text-xs font-bold text-zinc-800">Geospatial</div>
              <div className="text-[10px] text-zinc-500 mt-1 font-medium">Regions mapped</div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
