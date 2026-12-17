import React from 'react';
import { BarChart3, TrendingUp, ShieldCheck, DollarSign, Download } from 'lucide-react';

export const ReportsView: React.FC = () => {
  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Financial Audit & Exception Reports</h1>
        <p className="text-sm text-slate-400 mt-1">
          Comprehensive financial analytics, exception resolution speed, and cost savings recovered via Hindsight memory.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-semibold">Total Discrepancies Discovered</span>
            <DollarSign className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="text-3xl font-bold text-white">₹17,500</div>
          <p className="text-xs text-slate-400">Across quantity shortfalls and price variances</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-semibold">Recovered & Resolved Savings</span>
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-bold text-emerald-400">₹5,000</div>
          <p className="text-xs text-slate-400">Credit notes issued and applied</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-semibold">Average Resolution Velocity</span>
            <TrendingUp className="w-5 h-5 text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-white">1.8 Days</div>
          <p className="text-xs text-slate-400">34% faster with Hindsight memory recall</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">Export Audit Report</h2>
        <p className="text-xs text-slate-400">Download verified investigation logs, Hindsight memory traces, and financial exception audit reports for compliance.</p>
        <button 
          onClick={() => alert('Audit report downloaded successfully.')}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Download PDF Audit Summary</span>
        </button>
      </div>
    </div>
  );
};
