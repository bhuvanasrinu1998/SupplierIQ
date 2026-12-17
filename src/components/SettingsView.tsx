import React from 'react';
import { Settings, ShieldCheck, Database, Key, Server } from 'lucide-react';

export const SettingsView: React.FC = () => {
  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">System Settings & Configurations</h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage API keys, Hindsight organisational memory storage, and deterministic matching thresholds.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-indigo-400" />
          <span>Integration & Security Status</span>
        </h2>

        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <div>
              <div className="font-semibold text-white">Gemini AI Investigation Engine</div>
              <div className="text-slate-400">Model: gemini-2.5-flash via @google/genai SDK</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">Connected</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <div>
              <div className="font-semibold text-white">Hindsight Organisational Memory Service</div>
              <div className="text-slate-400">Persistent memory retention, recall, and reflection pipeline</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-bold">Active</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <div>
              <div className="font-semibold text-white">Deterministic 3-Way Matching Engine</div>
              <div className="text-slate-400">Zero-hallucination rule validator for POs, GRNs, and Invoices</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">Enforced</span>
          </div>
        </div>
      </div>
    </div>
  );
};
