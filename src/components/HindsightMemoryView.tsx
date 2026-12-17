import React from 'react';
import { Database, BrainCircuit, ShieldCheck, Clock, Tag } from 'lucide-react';
import { HindsightMemory } from '../types';

interface HindsightMemoryViewProps {
  memories: HindsightMemory[];
}

export const HindsightMemoryView: React.FC<HindsightMemoryViewProps> = ({ memories }) => {
  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 rounded-2xl p-6 border border-indigo-500/30 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            <Database className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Hindsight Organisational Memory</h1>
        </div>
        <p className="text-sm text-slate-300 max-w-3xl">
          Hindsight provides persistent cross-case memory for SupplierIQ. Confirmed investigation outcomes and resolution decisions are retained, automatically recalled during future discrepancy investigations, and reflected upon to improve accounts payable accuracy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {memories.map((mem) => (
          <div key={mem.id} className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 shadow-sm space-y-4 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {mem.id}
                </span>
                <span className="font-bold text-white text-base">{mem.supplierName}</span>
              </div>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {new Date(mem.timestamp).toLocaleDateString()}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-slate-500 uppercase font-semibold text-[10px]">Case Summary:</span>
                <p className="text-slate-300 mt-0.5">{mem.caseSummary}</p>
              </div>

              <div>
                <span className="text-slate-500 uppercase font-semibold text-[10px]">Investigation Outcome:</span>
                <p className="text-slate-200 mt-0.5">{mem.investigationOutcome}</p>
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                <span className="font-bold block mb-0.5">Confirmed Resolution:</span>
                {mem.confirmedResolution} - {mem.resolutionNotes}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800">
              <Tag className="w-3.5 h-3.5 text-slate-500 mr-1" />
              {mem.tags.map((tag, i) => (
                <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
