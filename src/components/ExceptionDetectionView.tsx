import React from 'react';
import { AlertTriangle, BrainCircuit, CheckCircle2, ShieldAlert, ArrowRight, Filter } from 'lucide-react';
import { ExceptionRecord } from '../types';

interface ExceptionDetectionViewProps {
  exceptions: ExceptionRecord[];
  onSelectException: (exception: ExceptionRecord) => void;
}

export const ExceptionDetectionView: React.FC<ExceptionDetectionViewProps> = ({ exceptions, onSelectException }) => {
  const [filterType, setFilterType] = React.useState<string>('ALL');

  const filteredExceptions = exceptions.filter(e => {
    if (filterType === 'ALL') return true;
    if (filterType === 'PENDING') return e.status === 'PENDING' || e.status === 'INVESTIGATING';
    if (filterType === 'RESOLVED') return e.status === 'RESOLVED';
    if (filterType === 'HIGH') return e.severity === 'HIGH';
    return true;
  });

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Exception Detection Engine</h1>
          <p className="text-sm text-slate-400 mt-1">
            Deterministic 3-way matching rules identifying amount discrepancies, quantity shortfalls, unit price variances, and duplicates.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1">
          {['ALL', 'PENDING', 'RESOLVED', 'HIGH'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterType(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterType === tab
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredExceptions.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
            No exceptions found matching the selected filter.
          </div>
        ) : (
          filteredExceptions.map((exc) => (
            <div 
              key={exc.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl mt-1 ${
                  exc.severity === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-bold text-white text-base">{exc.supplierName}</h3>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {exc.exceptionType.replace('_', ' ')}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      exc.status === 'RESOLVED' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {exc.status}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">ID: {exc.id}</span>
                  </div>
                  <p className="text-sm text-slate-300">{exc.description}</p>
                  
                  <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-400 border-t border-slate-800/80">
                    <div>PO Ref: <strong className="text-slate-200 font-mono">{exc.poNumber}</strong></div>
                    <div>Invoice No: <strong className="text-slate-200 font-mono">{exc.invoiceNumber}</strong></div>
                    {exc.discrepancyDetails.orderedQty !== undefined && (
                      <div>Ordered: <strong className="text-slate-200">{exc.discrepancyDetails.orderedQty}</strong></div>
                    )}
                    {exc.discrepancyDetails.receivedQty !== undefined && (
                      <div>Received (GRN): <strong className="text-slate-200">{exc.discrepancyDetails.receivedQty}</strong></div>
                    )}
                    {exc.discrepancyDetails.billedQty !== undefined && (
                      <div>Billed: <strong className="text-slate-200">{exc.discrepancyDetails.billedQty}</strong></div>
                    )}
                    <div>Financial Variance: <strong className="text-red-400 font-mono">₹{exc.discrepancyDetails.varianceAmount?.toLocaleString()}</strong></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => onSelectException(exc)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-medium text-xs shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all"
                >
                  <BrainCircuit className="w-4 h-4" />
                  <span>{exc.status === 'RESOLVED' ? 'View Resolution Report' : 'Investigate with AI & Hindsight'}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
