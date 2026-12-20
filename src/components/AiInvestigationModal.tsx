import React, { useState } from 'react';
import { 
  X, 
  BrainCircuit, 
  Database, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  FileText,
  Clock,
  UserCheck
} from 'lucide-react';
import { ExceptionRecord } from '../types';

interface AiInvestigationModalProps {
  exception: ExceptionRecord | null;
  onClose: () => void;
  onInvestigationUpdated: (updatedException: ExceptionRecord) => void;
}

export const AiInvestigationModal: React.FC<AiInvestigationModalProps> = ({ 
  exception, 
  onClose, 
  onInvestigationUpdated 
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [resolutionAction, setResolutionAction] = useState('Credit Note Requested & Verified');
  const [resolutionNotes, setResolutionNotes] = useState('Confirmed shortage with warehouse manager. Adjusted payment accordingly.');
  const [isResolving, setIsResolving] = useState(false);

  if (!exception) return null;

  const handleRunInvestigation = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/investigate/${exception.id}`, {
        method: 'POST'
      });
      const data = await response.json();
      if (data.success) {
        onInvestigationUpdated(data.exception);
      }
    } catch (e) {
      console.error('Investigation failed', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsResolving(true);
    try {
      const response = await fetch(`/api/resolve/${exception.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: resolutionAction,
          notes: resolutionNotes,
          resolvedBy: 'Priya Sharma (AP Manager)'
        })
      });
      const data = await response.json();
      if (data.success) {
        onInvestigationUpdated(data.exception);
        onClose();
      }
    } catch (e) {
      console.error('Resolution failed', e);
    } finally {
      setIsResolving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">AI Investigation & Hindsight Memory Workbench</h2>
                <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                  {exception.exceptionType}
                </span>
              </div>
              <p className="text-xs text-slate-400">Supplier: <strong className="text-slate-200">{exception.supplierName}</strong> • PO: <span className="font-mono text-slate-200">{exception.poNumber}</span></p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Section 1: Discrepancy Summary & Evidence */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-slate-950/50 border border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Deterministic Discrepancy Details</span>
              </h3>
              <p className="text-sm text-slate-300">{exception.description}</p>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800 text-xs">
                {exception.discrepancyDetails.orderedQty !== undefined && (
                  <div>
                    <span className="text-slate-500">Ordered Qty:</span>
                    <div className="font-bold text-white">{exception.discrepancyDetails.orderedQty}</div>
                  </div>
                )}
                {exception.discrepancyDetails.receivedQty !== undefined && (
                  <div>
                    <span className="text-slate-500">Received (GRN):</span>
                    <div className="font-bold text-emerald-400">{exception.discrepancyDetails.receivedQty}</div>
                  </div>
                )}
                {exception.discrepancyDetails.billedQty !== undefined && (
                  <div>
                    <span className="text-slate-500">Billed Qty:</span>
                    <div className="font-bold text-amber-400">{exception.discrepancyDetails.billedQty}</div>
                  </div>
                )}
                <div>
                  <span className="text-slate-500">Variance Amount:</span>
                  <div className="font-bold text-red-400 font-mono">₹{exception.discrepancyDetails.varianceAmount?.toLocaleString()}</div>
                </div>
              </div>
            </div>

            {/* AI Investigation Trigger Box */}
            <div className="bg-gradient-to-br from-indigo-950/50 to-slate-950 border border-indigo-500/30 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>AI Agent Analysis</span>
                </h3>
                <p className="text-xs text-slate-300">Run Gemini + Hindsight memory recall to generate investigation report.</p>
              </div>

              <div className="mt-4">
                <button
                  onClick={handleRunInvestigation}
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  <BrainCircuit className="w-4 h-4" />
                  <span>{isLoading ? 'Running Investigation...' : 'Run AI Investigation'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Hindsight Organisational Memory Recall */}
          {exception.investigationReport && (
            <div className="bg-slate-950/60 border border-indigo-500/20 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-indigo-300 flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-400" />
                  <span>Hindsight Organisational Memory Recall</span>
                </h3>
                <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                  {exception.investigationReport.recalledMemories.length} Relevant Past Cases Recalled
                </span>
              </div>

              {exception.investigationReport.recalledMemories.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {exception.investigationReport.recalledMemories.map((mem) => (
                    <div key={mem.memoryId} className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-indigo-400 font-bold">{mem.memoryId}</span>
                        <span className="text-emerald-400 font-semibold">Similarity: {(mem.similarityScore * 100).toFixed(0)}%</span>
                      </div>
                      <p className="text-xs text-slate-300">{mem.caseSummary}</p>
                      <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                        <strong className="text-slate-200">Past Resolution:</strong> {mem.pastOutcome}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No matching historical cases found in Hindsight memory.</p>
              )}

              {/* Reflection Notes */}
              <div className="p-3.5 rounded-lg bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200 flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-white block mb-0.5">Hindsight Reflection Observation:</strong>
                  {exception.investigationReport.reflectionNotes}
                </div>
              </div>
            </div>
          )}

          {/* Section 3: AI Investigation Report */}
          {exception.investigationReport && (
            <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-400" />
                  <span>Evidence-Backed Investigation Report</span>
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Fraud Risk Score:</span>
                  <span className={`px-2 py-0.5 rounded font-bold ${
                    exception.investigationReport.riskScore > 75 ? 'bg-red-500/20 text-red-300' : 'bg-amber-500/20 text-amber-300'
                  }`}>
                    {exception.investigationReport.riskScore}/100
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-300">{exception.investigationReport.summary}</p>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Verified Evidence</h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {exception.investigationReport.evidence.map((ev, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                <strong>Recommended Action:</strong> {exception.investigationReport.recommendation}
              </div>
            </div>
          )}

          {/* Section 4: Human Review & Resolution Form */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>Human Review & Confirmed Resolution (Stores into Hindsight)</span>
            </h3>

            {exception.status === 'RESOLVED' ? (
              <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 space-y-2 text-xs">
                <div className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Case Resolved & Retained in Hindsight Memory</span>
                </div>
                <div><strong>Resolution Action:</strong> {exception.resolution?.action}</div>
                <div><strong>Notes:</strong> {exception.resolution?.notes}</div>
                <div><strong>Resolved By:</strong> {exception.resolution?.resolvedBy} on {new Date(exception.resolution?.resolvedAt || '').toLocaleString()}</div>
              </div>
            ) : (
              <form onSubmit={handleConfirmResolution} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Resolution Action</label>
                    <select
                      value={resolutionAction}
                      onChange={(e) => setResolutionAction(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Credit Note Requested & Verified">Credit Note Requested & Verified</option>
                      <option value="Payment Adjusted for Shortfall">Payment Adjusted for Shortfall</option>
                      <option value="Unit Price Reverted to PO Contract">Unit Price Reverted to PO Contract</option>
                      <option value="Duplicate Invoice Rejected">Duplicate Invoice Rejected</option>
                      <option value="Manual Override Approved">Manual Override Approved</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Investigator Name</label>
                    <input
                      type="text"
                      defaultValue="Priya Sharma (AP Manager)"
                      readOnly
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Resolution Notes & Audit Trail</label>
                  <textarea
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    rows={2}
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                    placeholder="Enter final confirmation notes..."
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isResolving}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isResolving ? 'Saving & Retaining...' : 'Confirm Resolution & Retain in Memory'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
