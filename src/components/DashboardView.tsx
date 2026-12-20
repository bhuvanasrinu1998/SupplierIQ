import React from 'react';
import { 
  FileText, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Copy, 
  Building2, 
  TrendingUp, 
  BrainCircuit,
  ArrowUpRight,
  ShieldAlert,
  Database
} from 'lucide-react';
import { DashboardStats, ExceptionRecord, VendorProfile, HindsightMemory } from '../types';

interface DashboardViewProps {
  stats: DashboardStats | null;
  exceptions: ExceptionRecord[];
  vendors: VendorProfile[];
  memories: HindsightMemory[];
  onSelectException: (exception: ExceptionRecord) => void;
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ 
  stats, 
  exceptions, 
  vendors, 
  memories, 
  onSelectException, 
  onNavigate 
}) => {
  const pendingExceptions = exceptions.filter(e => e.status === 'PENDING' || e.status === 'INVESTIGATING');

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 border border-slate-800 shadow-xl text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-md bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-500/30">NEXORA AP AGENT</span>
              <span className="text-xs text-slate-400">• Powered by Hindsight Organisational Memory</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Accounts Payable Investigation Intelligence</h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Autonomous 3-way document matching, deterministic financial exception detection, and memory-backed resolution recommendations.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => onNavigate('documents')}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>Upload Document</span>
            </button>
            <button 
              onClick={() => onNavigate('exceptions')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition-all border border-slate-700 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>View Exceptions ({pendingExceptions.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Invoices Processed</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{stats?.totalInvoices || 0}</div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+12.4% vs last month</span>
          </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Exceptions Detected</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{stats?.totalExceptions || 0}</div>
          <div className="flex items-center gap-1.5 text-xs text-amber-400 mt-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{pendingExceptions.length} pending review</span>
          </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Resolved Cases</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{stats?.resolvedCases || 0}</div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>100% Retained in Hindsight</span>
          </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Hindsight Memories</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Database className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{stats?.totalMemoryCount || memories.length}</div>
          <div className="flex items-center gap-1.5 text-xs text-indigo-400 mt-2">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>Active cross-case recall</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Pending Exceptions & Recent Hindsight Memories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Active Exceptions Requiring Investigation */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Active Financial Exceptions</h2>
              <p className="text-xs text-slate-400">Discrepancies identified by deterministic checks requiring AI investigation & review</p>
            </div>
            <button 
              onClick={() => onNavigate('exceptions')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {exceptions.length === 0 ? (
              <div className="text-center py-12 text-slate-500">No active exceptions detected.</div>
            ) : (
              exceptions.slice(0, 4).map((exc) => (
                <div 
                  key={exc.id}
                  onClick={() => onSelectException(exc)}
                  className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-start gap-3.5">
                    <div className={`p-2.5 rounded-lg mt-0.5 ${
                      exc.severity === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white text-sm">{exc.supplierName}</span>
                        <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {exc.exceptionType.replace('_', ' ')}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          exc.status === 'RESOLVED' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {exc.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{exc.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500">
                        <span>PO: <strong className="text-slate-300">{exc.poNumber}</strong></span>
                        <span>Invoice: <strong className="text-slate-300">{exc.invoiceNumber}</strong></span>
                        <span>Variance: <strong className="text-red-400">₹{exc.discrepancyDetails.varianceAmount?.toLocaleString()}</strong></span>
                      </div>
                    </div>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium text-indigo-400 flex items-center gap-1 bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20">
                    <BrainCircuit className="w-3.5 h-3.5" />
                    <span>Investigate</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Col: Hindsight Memory Stream */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Hindsight Stream</h2>
              <p className="text-xs text-slate-400">Recent organisational memory retentions</p>
            </div>
            <button 
              onClick={() => onNavigate('memory')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              <span>Explore</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {memories.map((mem) => (
              <div key={mem.id} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-indigo-300">{mem.supplierName}</span>
                  <span className="text-[10px] text-slate-500">{new Date(mem.timestamp).toLocaleDateString()}</span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-2">{mem.caseSummary}</p>
                <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-emerald-400 font-medium">Outcome: {mem.confirmedResolution}</span>
                  <span className="text-slate-500 font-mono">ID: {mem.id}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Vendor Activity & Performance Summary */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Vendor Performance & Risk Directory</h2>
            <p className="text-xs text-slate-400">Summary of supplier reliability, discrepancy rates, and payment terms</p>
          </div>
          <button 
            onClick={() => onNavigate('vendors')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
          >
            <span>View All Vendors</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {vendors.map((vendor) => (
            <div key={vendor.name} className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-white text-sm">{vendor.name}</h3>
                  <p className="text-xs text-slate-400">{vendor.category}</p>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  vendor.performanceRating === 'Excellent' ? 'bg-emerald-500/20 text-emerald-300' :
                  vendor.performanceRating === 'Good' ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {vendor.performanceRating}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800">
                <div>
                  <span className="text-slate-500">Total Volume:</span>
                  <div className="font-semibold text-slate-200">₹{vendor.totalVolume.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-slate-500">Open Discrepancies:</span>
                  <div className={`font-semibold ${vendor.openDiscrepancies > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {vendor.openDiscrepancies}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
