'use client'
import Link from 'next/link';

import React, { useState } from 'react';
import { 
  WeeklyReport, 
  WeekMeta, 
  LoomRow, 
  EmployeeSummary,
  QualitySummary
} from '@/lib/excelWeeklyService';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Scale, 
  Layers, 
  Users, 
  IndianRupee, 
  Download, 
  Printer, 
  RefreshCw, 
  Search, 
  Sparkles, 
  Info,
  FileSpreadsheet,
  Coins,
  Cpu
} from 'lucide-react';

interface WeeklyDashboardProps {
  initialReport: WeeklyReport;
  availableWeeks: WeekMeta[];
}

export default function WeeklyDashboard({ initialReport, availableWeeks }: WeeklyDashboardProps) {
  const [currentWeek, setCurrentWeek] = useState<string>(initialReport.sheetName);
  const [report, setReport] = useState<WeeklyReport>(initialReport);
  const [loading, setLoading] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'cuts' | 'pieces'>('cuts');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'matrix' | 'employees' | 'fabric'>('matrix');

  const switchWeek = async (weekSheetName: string) => {
    if (weekSheetName === currentWeek && !loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/weekly-report?week=${encodeURIComponent(weekSheetName)}`);
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setCurrentWeek(weekSheetName);
      }
    } catch (err) {
      console.error('Error switching week:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentWeekIndex = availableWeeks.findIndex(w => w.sheetName === currentWeek);
  const canGoPrev = currentWeekIndex < availableWeeks.length - 1;
  const canGoNext = currentWeekIndex > 0;

  const handlePrev = () => {
    if (canGoPrev) switchWeek(availableWeeks[currentWeekIndex + 1].sheetName);
  };

  const handleNext = () => {
    if (canGoNext) switchWeek(availableWeeks[currentWeekIndex - 1].sheetName);
  };

  const filteredRows = report.loomRows.filter(r => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      r.loom.toLowerCase().includes(term) ||
      r.employee.toLowerCase().includes(term) ||
      r.size.toLowerCase().includes(term) ||
      r.sizeCategory.toLowerCase().includes(term)
    );
  });

  const handleExportCSV = () => {
    const headers = [
      'Loom', 'Employee', 'Bonus', 'Advance', 'Net Wages', 'Size Category', 'Pieces Per Cut',
      'Tue Cuts', 'Tue KG', 'Thu Cuts', 'Thu KG', 'Fri Cuts', 'Fri KG',
      'Sat Cuts', 'Sat KG', 'Sun Cuts', 'Sun KG', 'Mon Cuts', 'Mon KG',
      'Total Cuts', 'Total Single Pieces', 'Total KG', 'Rate/Cut', 'Rate/Piece', 'Loom Wages', 'Avg (kg/pc)'
    ];

    const rows = report.loomRows.map(r => [
      r.loom,
      r.employee,
      r.bonus ?? '',
      r.advance ?? '',
      r.netWages ?? '',
      r.sizeCategory,
      r.piecesPerSet,
      r.tue.cuts, r.tue.kg,
      r.thu.cuts, r.thu.kg,
      r.fri.cuts, r.fri.kg,
      r.sat.cuts, r.sat.kg,
      r.sun.cuts, r.sun.kg,
      r.mon.cuts, r.mon.kg,
      r.totalCuts,
      r.totalPieces,
      r.totalKgs.toFixed(2),
      r.ratePerSet.toFixed(2),
      r.ratePerPiece.toFixed(3),
      r.loomWage.toFixed(2),
      r.average > 0 ? r.average.toFixed(6) : '-'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + 
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Textile_Report_${report.sheetName}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner & Week Selector Bar */}
      <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Week Title & Navigation */}
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 rounded-xl text-cyan-400">
              <Calendar className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2.5">
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  {report.dateLabel}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  Sheet: {report.sheetName}
                </span>
                {loading && (
                  <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1 flex items-center space-x-2">
                <span>FY 2026-27 Production & Wages Matrix</span>
                <span>•</span>
                <span className="text-slate-300 font-medium">{availableWeeks.length} Weeks Recorded</span>
              </p>
            </div>
          </div>

          {/* Quick Actions & Week Switching Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Week Stepper */}
            <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded-xl p-1 shadow-inner">
              <button
                onClick={handlePrev}
                disabled={!canGoPrev || loading}
                title="Previous Week (Older)"
                className="px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all flex items-center space-x-1 text-xs font-medium"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <select
                value={currentWeek}
                onChange={(e) => switchWeek(e.target.value)}
                disabled={loading}
                className="bg-transparent text-white font-medium text-xs px-3 py-1.5 focus:outline-none border-x border-slate-800 cursor-pointer"
              >
                {availableWeeks.map(w => (
                  <option key={w.sheetName} value={w.sheetName} className="bg-slate-900 text-white">
                    {w.dateLabel} ({w.activeLooms} Looms • ₹{w.totalNetWages.toFixed(0)})
                  </option>
                ))}
              </select>

              <button
                onClick={handleNext}
                disabled={!canGoNext || loading}
                title="Next Week (Newer)"
                className="px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all flex items-center space-x-1 text-xs font-medium"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Jump to Latest Week */}
            {currentWeek !== availableWeeks[0]?.sheetName && (
              <button
                onClick={() => switchWeek(availableWeeks[0]?.sheetName)}
                className="px-3 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-medium transition-all shadow-sm"
              >
                Latest Week
              </button>
            )}

            <Link href="/download" className="flex items-center space-x-1.5 px-3 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-cyan-950/40 transition-all active:scale-95" title="Download Desktop App for Windows"><Download className="w-3.5 h-3.5" /><span>Download Desktop App</span></Link>

            {/* View Mode Toggle: Sets vs Pieces */}
            <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded-xl p-1">
              <button
                onClick={() => setViewMode('cuts')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'cuts' 
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sets / Cuts
              </button>
              <button
                onClick={() => setViewMode('pieces')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'pieces' 
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Single Pieces
              </button>
            </div>

            {/* Export & Print */}
            <div className="flex items-center space-x-2">
              <button
                onClick={handleExportCSV}
                title="Export Week to CSV"
                className="p-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 rounded-xl transition-all"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => window.print()}
                title="Print Report"
                className="p-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 rounded-xl transition-all"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        
        {/* Active Looms */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Active Looms</span>
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {report.totals.activeLooms} <span className="text-xs text-slate-400 font-normal">/ {report.loomRows.length}</span>
          </div>
          <p className="text-[11px] text-emerald-400 mt-1 flex items-center space-x-1">
            <span>{((report.totals.activeLooms / report.loomRows.length) * 100).toFixed(0)}% Utilized</span>
          </p>
        </div>

        {/* Total Pieces */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Pieces</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {report.totals.totalPieces.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {report.totals.totalCuts.toLocaleString()} Cuts / Sets
          </p>
        </div>

        {/* Total Weight */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Weight</span>
            <Scale className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {report.totals.totalKgs.toFixed(2)} <span className="text-xs text-slate-400 font-normal">KG</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            6 Days Production
          </p>
        </div>

        {/* Factory Average */}
        <div className="bg-slate-900/80 border border-cyan-500/30 bg-gradient-to-b from-cyan-500/5 to-transparent rounded-xl p-4 shadow-lg hover:border-cyan-500/50 transition-all">
          <div className="flex items-center justify-between text-cyan-300 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Factory Avg</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400 font-mono">
            {report.totals.factoryAverage.toFixed(6)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            ~{(report.totals.factoryAverage * 1000).toFixed(1)} g / single piece
          </p>
        </div>

        {/* Gross Wages */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Gross Wages</span>
            <Coins className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">
            ₹{report.totals.totalLoomWages.toFixed(0)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Bonus: ₹{report.totals.totalBonus.toFixed(0)}
          </p>
        </div>

        {/* Net Payable */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Net Payable</span>
            <IndianRupee className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-300 font-mono">
            ₹{report.totals.totalNetWages.toFixed(0)}
          </div>
          <p className="text-[11px] text-rose-400 mt-1">
            Adv: -₹{report.totals.totalAdvance.toFixed(0)}
          </p>
        </div>

      </div>

      {/* Tabs Header & Table Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveTab('matrix')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-2 ${
              activeTab === 'matrix'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Master Weekly Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('employees')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-2 ${
              activeTab === 'employees'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Employee Averages & Wages</span>
            <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {report.employeeSummaries.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('fabric')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-2 ${
              activeTab === 'fabric'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Quality & Valuation Ledger</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search loom, employee, size..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {/* TAB 1: THE MASTER WEEKLY PRODUCTION & WAGES GRID */}
      {activeTab === 'matrix' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          
          {/* View Mode Hint */}
          <div className="px-5 py-3 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center space-x-2">
              <Info className="w-4 h-4 text-cyan-400" />
              <span>
                Currently displaying daily values in <strong className="text-white">{viewMode === 'cuts' ? 'Sets / Cuts' : 'Single Pieces'}</strong>. 
                Red figures indicate daily fabric weight in <strong>KG</strong>. Single piece wage rate applies to final calculation.
              </span>
            </div>
            <span className="text-slate-500 hidden md:inline">
              Hover over AVG cells to view exact weight/piece calculation formula.
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                  <th className="py-3 px-3 font-semibold text-center w-12 border-r border-slate-800/80">Loom</th>
                  <th className="py-3 px-3 font-semibold min-w-[110px] border-r border-slate-800/80">Employee</th>
                  <th className="py-3 px-2.5 font-semibold text-right border-r border-slate-800/80 w-16 text-emerald-400/90">Bonus</th>
                  <th className="py-3 px-2.5 font-semibold text-right border-r border-slate-800/80 w-16 text-rose-400/90">Adv</th>
                  <th className="py-3 px-2.5 font-semibold text-right border-r border-slate-800/80 w-20 text-purple-300">Wages</th>
                  <th className="py-3 px-3 font-semibold border-r border-slate-800/80 min-w-[100px]">Size / Set</th>
                  
                  <th className="py-3 px-2 font-semibold text-center border-r border-slate-800/80 min-w-[70px]">
                    <div>TUE</div>
                    <div className="text-[10px] text-slate-500 font-normal">{viewMode === 'cuts' ? 'Cuts' : 'Pcs'} | <span className="text-rose-400">KG</span></div>
                  </th>
                  <th className="py-3 px-2 font-semibold text-center border-r border-slate-800/80 min-w-[70px]">
                    <div>THU</div>
                    <div className="text-[10px] text-slate-500 font-normal">{viewMode === 'cuts' ? 'Cuts' : 'Pcs'} | <span className="text-rose-400">KG</span></div>
                  </th>
                  <th className="py-3 px-2 font-semibold text-center border-r border-slate-800/80 min-w-[70px]">
                    <div>FRI</div>
                    <div className="text-[10px] text-slate-500 font-normal">{viewMode === 'cuts' ? 'Cuts' : 'Pcs'} | <span className="text-rose-400">KG</span></div>
                  </th>
                  <th className="py-3 px-2 font-semibold text-center border-r border-slate-800/80 min-w-[70px]">
                    <div>SAT</div>
                    <div className="text-[10px] text-slate-500 font-normal">{viewMode === 'cuts' ? 'Cuts' : 'Pcs'} | <span className="text-rose-400">KG</span></div>
                  </th>
                  <th className="py-3 px-2 font-semibold text-center border-r border-slate-800/80 min-w-[70px]">
                    <div>SUN</div>
                    <div className="text-[10px] text-slate-500 font-normal">{viewMode === 'cuts' ? 'Cuts' : 'Pcs'} | <span className="text-rose-400">KG</span></div>
                  </th>
                  <th className="py-3 px-2 font-semibold text-center border-r border-slate-800/80 min-w-[70px]">
                    <div>MON</div>
                    <div className="text-[10px] text-slate-500 font-normal">{viewMode === 'cuts' ? 'Cuts' : 'Pcs'} | <span className="text-rose-400">KG</span></div>
                  </th>

                  <th className="py-3 px-2.5 font-semibold text-right border-r border-slate-800/80 min-w-[70px]">Total Cuts</th>
                  <th className="py-3 px-2.5 font-semibold text-right border-r border-slate-800/80 min-w-[80px] text-cyan-300">Single Pcs</th>
                  <th className="py-3 px-2.5 font-semibold text-right border-r border-slate-800/80 min-w-[70px] text-amber-300">KGs</th>
                  <th className="py-3 px-2.5 font-semibold text-right border-r border-slate-800/80 min-w-[75px] text-slate-300">Rate/Pc</th>
                  <th className="py-3 px-2.5 font-semibold text-right border-r border-slate-800/80 min-w-[85px] text-emerald-400">Loom Wage</th>
                  <th className="py-3 px-3 font-semibold text-right min-w-[105px] text-cyan-400">AVG (kg/pc)</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/60">
                {filteredRows.map((row) => {
                  const hasProd = row.totalCuts > 0 || row.totalKgs > 0;
                  return (
                    <tr 
                      key={row.row} 
                      className={`hover:bg-slate-800/40 transition-colors ${!hasProd ? 'opacity-40 bg-slate-950/20' : ''}`}
                    >
                      <td className="py-2.5 px-3 font-bold text-center border-r border-slate-800/80 text-white bg-slate-950/40">
                        {row.loom}
                      </td>

                      <td className="py-2.5 px-3 font-medium border-r border-slate-800/80 text-slate-200">
                        <div className="flex items-center space-x-2">
                          <span className={`w-2 h-2 rounded-full ${hasProd ? 'bg-emerald-500' : 'bg-slate-600'}`}></span>
                          <span className="truncate">{row.employee}</span>
                        </div>
                      </td>

                      <td className="py-2.5 px-2.5 text-right border-r border-slate-800/80 text-emerald-400 font-mono">
                        {row.bonus !== null ? `₹${row.bonus.toFixed(1)}` : ''}
                      </td>

                      <td className="py-2.5 px-2.5 text-right border-r border-slate-800/80 text-rose-400 font-mono">
                        {row.advance !== null ? `₹${row.advance.toFixed(0)}` : ''}
                      </td>

                      <td className="py-2.5 px-2.5 text-right border-r border-slate-800/80 font-bold text-purple-300 font-mono bg-purple-950/10">
                        {row.netWages !== null ? `₹${row.netWages.toFixed(0)}` : ''}
                      </td>

                      <td className="py-2.5 px-3 border-r border-slate-800/80">
                        {row.size ? (
                          <div className="flex items-center space-x-1.5" title={`Category: ${row.sizeCategory}, Produces sets of ${row.piecesPerSet} pieces`}>
                            <span className="font-semibold text-cyan-300 font-mono">{row.sizeCategory}</span>
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                              ×{row.piecesPerSet}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>

                      <DailyCell data={row.tue} mode={viewMode} />
                      <DailyCell data={row.thu} mode={viewMode} />
                      <DailyCell data={row.fri} mode={viewMode} />
                      <DailyCell data={row.sat} mode={viewMode} />
                      <DailyCell data={row.sun} mode={viewMode} />
                      <DailyCell data={row.mon} mode={viewMode} />

                      <td className="py-2.5 px-2.5 text-right border-r border-slate-800/80 font-medium font-mono text-slate-300">
                        {row.totalCuts > 0 ? row.totalCuts : '-'}
                      </td>

                      <td className="py-2.5 px-2.5 text-right border-r border-slate-800/80 font-bold font-mono text-cyan-300 bg-cyan-950/20">
                        {row.totalPieces > 0 ? row.totalPieces.toLocaleString() : '-'}
                      </td>

                      <td className="py-2.5 px-2.5 text-right border-r border-slate-800/80 font-medium font-mono text-amber-300">
                        {row.totalKgs > 0 ? row.totalKgs.toFixed(2) : '-'}
                      </td>

                      <td className="py-2.5 px-2.5 text-right border-r border-slate-800/80 text-slate-300 font-mono text-[11px]" title={`Rate per cut: ₹${row.ratePerSet.toFixed(2)}`}>
                        {row.ratePerPiece > 0 ? `₹${row.ratePerPiece.toFixed(3)}` : '-'}
                      </td>

                      <td className="py-2.5 px-2.5 text-right border-r border-slate-800/80 font-bold font-mono text-emerald-400 bg-emerald-950/10">
                        {row.loomWage > 0 ? `₹${row.loomWage.toFixed(1)}` : '-'}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-cyan-400 bg-slate-950/30">
                        {row.average > 0 ? (
                          <span 
                            title={`Formula: Weight (${row.totalKgs.toFixed(2)} kg) ÷ Total Pieces (${row.totalPieces}) = ${row.average.toFixed(8)} kg/pc`}
                            className="cursor-help underline decoration-dotted decoration-cyan-500/50"
                          >
                            {row.average.toFixed(6)}
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              <tfoot>
                <tr className="bg-slate-950 font-bold text-white border-t-2 border-cyan-500/40">
                  <td className="py-3 px-3 text-center border-r border-slate-800 bg-slate-950">
                    TOTAL
                  </td>
                  <td className="py-3 px-3 border-r border-slate-800 text-slate-300">
                    {report.totals.activeLooms} Active Looms
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-800 text-emerald-400 font-mono">
                    ₹{report.totals.totalBonus.toFixed(1)}
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-800 text-rose-400 font-mono">
                    ₹{report.totals.totalAdvance.toFixed(0)}
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-800 text-purple-300 font-mono bg-purple-950/20">
                    ₹{report.totals.totalNetWages.toFixed(1)}
                  </td>
                  <td className="py-3 px-3 border-r border-slate-800 text-slate-400 text-[11px]">
                    All Loom Qualities
                  </td>

                  <DayTotalCell total={report.totals.tue} mode={viewMode} />
                  <DayTotalCell total={report.totals.thu} mode={viewMode} />
                  <DayTotalCell total={report.totals.fri} mode={viewMode} />
                  <DayTotalCell total={report.totals.sat} mode={viewMode} />
                  <DayTotalCell total={report.totals.sun} mode={viewMode} />
                  <DayTotalCell total={report.totals.mon} mode={viewMode} />

                  <td className="py-3 px-2.5 text-right border-r border-slate-800 font-mono">
                    {report.totals.totalCuts.toLocaleString()}
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-800 text-cyan-300 font-mono bg-cyan-950/30">
                    {report.totals.totalPieces.toLocaleString()}
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-800 text-amber-300 font-mono">
                    {report.totals.totalKgs.toFixed(2)}
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-800 text-slate-400 text-[10px]">
                    Single Piece
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-800 text-emerald-400 font-mono bg-emerald-950/20">
                    ₹{report.totals.totalLoomWages.toFixed(0)}
                  </td>
                  <td className="py-3 px-3 text-right text-cyan-400 font-mono bg-cyan-950/40">
                    {report.totals.factoryAverage.toFixed(6)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: EMPLOYEE AVERAGES & WAGES SPOTLIGHT */}
      {activeTab === 'employees' && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Users className="w-5 h-5 text-cyan-400" />
                  <span>Individual Employee Performance & Average Weight</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Average weight per single piece calculated across all looms operated by each employee:
                  <code className="text-cyan-300 bg-slate-950 px-1.5 py-0.5 rounded ml-1 font-mono">Employee Total KGs ÷ Employee Total Single Pieces</code>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {report.employeeSummaries.map((emp) => (
                <div 
                  key={emp.name}
                  className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 hover:border-cyan-500/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-base font-bold text-white tracking-tight">{emp.name}</h4>
                        <div className="flex items-center space-x-1.5 mt-1">
                          <span className="text-[11px] text-slate-400">Assigned Looms:</span>
                          <span className="px-1.5 py-0.2 rounded text-[11px] font-mono font-semibold bg-slate-800 text-cyan-300 border border-slate-700">
                            {emp.looms.join(', ')}
                          </span>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
                        {emp.name.charAt(0)}
                      </div>
                    </div>

                    <div className="my-3 p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/20">
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                        <span className="font-medium text-cyan-300">Employee Average</span>
                        <Scale className="w-3.5 h-3.5 text-cyan-400" />
                      </div>
                      <div className="text-xl font-bold font-mono text-cyan-400">
                        {emp.average > 0 ? emp.average.toFixed(6) : '-'} <span className="text-xs text-slate-400 font-normal">kg/pc</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {emp.totalKgs.toFixed(2)} kg ÷ {emp.totalPieces.toLocaleString()} pieces (~{(emp.average * 1000).toFixed(1)} g/pc)
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs py-2 border-t border-slate-800/80 text-slate-300">
                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase">Single Pieces</span>
                        <span className="font-bold text-white font-mono">{emp.totalPieces.toLocaleString()}</span>
                        <span className="text-[10px] text-slate-500 ml-1">({emp.totalCuts} cuts)</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase">Total Weight</span>
                        <span className="font-bold text-amber-300 font-mono">{emp.totalKgs.toFixed(2)} kg</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-800 bg-slate-900/50 -mx-4 -mb-4 p-4 rounded-b-xl space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Loom Wages:</span>
                      <span className="font-mono text-slate-200">₹{emp.grossWages.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-400/90">
                      <span>Bonus (4%):</span>
                      <span className="font-mono">+₹{emp.bonus.toFixed(1)}</span>
                    </div>
                    {emp.advance > 0 && (
                      <div className="flex justify-between text-rose-400">
                        <span>Advance Deducted:</span>
                        <span className="font-mono">-₹{emp.advance.toFixed(0)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm font-bold text-purple-300 pt-1 border-t border-slate-800">
                      <span>Net Payable:</span>
                      <span className="font-mono">₹{emp.netWages.toFixed(0)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: QUALITY BREAKDOWN, FABRIC VALUATION & LEDGER */}
      {activeTab === 'fabric' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-3 flex items-center space-x-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              <span>Quality & Size Categorization</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Grouped by cloth style (Pattern & Grey) and weave sizes (Rows 26-29).
            </p>

            <div className="space-y-3">
              {report.qualitySummaries.map((q) => (
                <div key={q.category} className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-white text-sm">{q.category}</span>
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-cyan-950 text-cyan-400 border border-cyan-800">
                      {q.loomCount} Looms
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs text-slate-300">
                    <div>
                      <span className="text-slate-500 text-[10px] block">Pieces</span>
                      <span className="font-mono font-bold">{q.totalPieces.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Weight</span>
                      <span className="font-mono font-bold text-amber-300">{q.totalKgs.toFixed(2)} kg</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Average</span>
                      <span className="font-mono font-bold text-cyan-400">{q.average.toFixed(6)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-3 flex items-center space-x-2">
              <Scale className="w-5 h-5 text-amber-400" />
              <span>Fabric Production Value</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Calculated based on market rates for Pattern (₹48/kg) and Grey (₹42/kg).
            </p>

            <div className="space-y-4">
              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-semibold text-white">Pattern Fabric</span>
                  <span className="font-mono text-cyan-300">
                    {report.fabricValuation.patternKgs.toFixed(2)} kg @ ₹{report.fabricValuation.patternRate}/kg
                  </span>
                </div>
                <div className="text-xl font-bold text-emerald-400 font-mono text-right">
                  ₹{report.fabricValuation.patternAmount.toFixed(2)}
                </div>
              </div>

              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-semibold text-white">Grey Fabric</span>
                  <span className="font-mono text-cyan-300">
                    {report.fabricValuation.greyKgs.toFixed(2)} kg @ ₹{report.fabricValuation.greyRate}/kg
                  </span>
                </div>
                <div className="text-xl font-bold text-emerald-400 font-mono text-right">
                  ₹{report.fabricValuation.greyAmount.toFixed(2)}
                </div>
              </div>

              <div className="p-4 bg-gradient-to-r from-emerald-950/40 to-slate-950 border border-emerald-500/30 rounded-xl">
                <div className="text-xs text-slate-400 uppercase font-medium">Total Fabric Value</div>
                <div className="text-2xl font-black text-emerald-300 font-mono mt-1">
                  ₹{report.fabricValuation.totalAmount.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-3 flex items-center space-x-2">
              <Coins className="w-5 h-5 text-purple-400" />
              <span>Weekly Factory Payout Ledger</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Contractor, winding, kandi, jobber payouts and weekly cash balance.
            </p>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {report.expenses.payouts.map((p, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs py-1.5 border-b border-slate-800/80">
                  <span className="text-slate-300 font-medium">{p.label}</span>
                  <span className="font-mono text-rose-300 font-semibold">₹{p.amount.toFixed(0)}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Total Outflow / Payouts:</span>
                <span className="font-mono font-bold text-rose-400">₹{report.expenses.totalPayouts.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Cash Received:</span>
                <span className="font-mono font-bold text-emerald-400">₹{report.expenses.receiver.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-800 text-cyan-300">
                <span>Remaining Balance:</span>
                <span className="font-mono">₹{report.expenses.remaining.toFixed(0)}</span>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}

function DailyCell({ data, mode }: { data: { cuts: number; kg: number; pieces: number }; mode: 'cuts' | 'pieces' }) {
  if (data.cuts === 0 && data.kg === 0) {
    return (
      <td className="py-2.5 px-2 text-center border-r border-slate-800/80 text-slate-700">
        -
      </td>
    );
  }

  const countDisplay = mode === 'cuts' ? data.cuts : data.pieces;

  return (
    <td className="py-2.5 px-2 text-center border-r border-slate-800/80 font-mono">
      <div className="font-semibold text-slate-200">{countDisplay}</div>
      <div className="text-[10px] text-rose-400 font-medium">{data.kg.toFixed(2)}</div>
    </td>
  );
}

function DayTotalCell({ total, mode }: { total: { cuts: number; kg: number; pieces: number }; mode: 'cuts' | 'pieces' }) {
  const countDisplay = mode === 'cuts' ? total.cuts : total.pieces;

  return (
    <td className="py-3 px-2 text-center border-r border-slate-800 font-mono">
      <div className="text-white font-bold">{countDisplay}</div>
      <div className="text-[10px] text-rose-400 font-medium">{total.kg.toFixed(2)}</div>
    </td>
  );
}
