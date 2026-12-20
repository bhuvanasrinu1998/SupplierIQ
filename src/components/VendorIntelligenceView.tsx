import React from 'react';
import { Building2, ShieldCheck, AlertTriangle, TrendingUp, Mail, FileText } from 'lucide-react';
import { VendorProfile } from '../types';

interface VendorIntelligenceViewProps {
  vendors: VendorProfile[];
}

export const VendorIntelligenceView: React.FC<VendorIntelligenceViewProps> = ({ vendors }) => {
  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Vendor Intelligence & Historical Reliability</h1>
        <p className="text-sm text-slate-400 mt-1">
          Supplier profiles, recurring discrepancy patterns, payment terms, and historical performance evaluations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vendors.map((vendor) => (
          <div key={vendor.name} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-white text-base">{vendor.name}</h3>
                <p className="text-xs text-slate-400">{vendor.category}</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                vendor.performanceRating === 'Excellent' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                vendor.performanceRating === 'Good' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {vendor.performanceRating}
              </span>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Contact Email:</span>
                <span className="text-slate-300 font-mono">{vendor.contactEmail}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Terms:</span>
                <span className="text-slate-300 font-medium">{vendor.paymentTerms}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Total Invoices:</span>
                <span className="text-slate-300 font-semibold">{vendor.totalInvoices}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Total Volume:</span>
                <span className="text-slate-200 font-bold font-mono">₹{vendor.totalVolume.toLocaleString()}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Open Discrepancies:</span>
                <span className={`font-bold ${vendor.openDiscrepancies > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {vendor.openDiscrepancies}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Resolved Cases:</span>
                <span className="text-emerald-400 font-bold">{vendor.resolvedDiscrepancies}</span>
              </div>
            </div>

            {vendor.recurringIssues.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1">
                <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Recurring Issues Identified</span>
                </div>
                <ul className="text-[11px] text-amber-200/80 space-y-0.5 pl-4 list-disc">
                  {vendor.recurringIssues.map((issue, idx) => (
                    <li key={idx}>{issue}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
