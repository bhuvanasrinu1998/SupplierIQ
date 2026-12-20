import React, { useState } from 'react';
import { FileText, Upload, CheckCircle2, AlertTriangle, Plus, FileSpreadsheet, Sparkles } from 'lucide-react';
import { DocumentRecord, ExceptionRecord } from '../types';

interface DocumentUploadViewProps {
  documents: DocumentRecord[];
  onDocumentUploaded: (doc: DocumentRecord, exception: ExceptionRecord | null) => void;
}

export const DocumentUploadView: React.FC<DocumentUploadViewProps> = ({ documents, onDocumentUploaded }) => {
  const [docType, setDocType] = useState<'INVOICE' | 'PO' | 'GRN' | 'CREDIT_NOTE'>('INVOICE');
  const [supplierName, setSupplierName] = useState('ABC Metals');
  const [docNumber, setDocNumber] = useState(`INV-2026-${Math.floor(Math.random() * 900 + 100)}`);
  const [poNumber, setPoNumber] = useState('PO-2026-950');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [itemDesc, setItemDesc] = useState('Galvanized Steel Sheets Grade B');
  const [quantity, setQuantity] = useState('1800');
  const [unitPrice, setUnitPrice] = useState('50');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null);

  const handleUploadSample = (presetType: 'PARTIAL_QTY' | 'PRICE_VARIANCE' | 'DUPLICATE') => {
    if (presetType === 'PARTIAL_QTY') {
      setDocType('INVOICE');
      setSupplierName('ABC Metals');
      setDocNumber(`INV-2026-${Math.floor(Math.random() * 900 + 100)}`);
      setPoNumber('PO-2026-950');
      setItemDesc('Galvanized Steel Sheets');
      setQuantity('2000'); // Billed 2000, GRN received 1800 -> Quantity Mismatch!
      setUnitPrice('50');
    } else if (presetType === 'PRICE_VARIANCE') {
      setDocType('INVOICE');
      setSupplierName('Apex Industrial Parts');
      setDocNumber(`INV-2026-${Math.floor(Math.random() * 900 + 100)}`);
      setPoNumber('PO-2026-702');
      setItemDesc('Hydraulic Valve Assembly X9');
      setQuantity('50');
      setUnitPrice('1250'); // PO is 1200, Invoice is 1250 -> Price Variance!
    } else if (presetType === 'DUPLICATE') {
      setDocType('INVOICE');
      setSupplierName('ABC Metals');
      setDocNumber('INV-2026-104'); // Already exists in system -> Duplicate Invoice Exception!
      setPoNumber('PO-2026-891');
      setItemDesc('Cold Rolled Steel Coils Grade A');
      setQuantity('1000');
      setUnitPrice('50');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setUploadSuccessMessage(null);

    const items = [
      {
        description: itemDesc,
        quantity: Number(quantity) || 1,
        unitPrice: Number(unitPrice) || 50,
        totalAmount: (Number(quantity) || 1) * (Number(unitPrice) || 50)
      }
    ];

    try {
      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: docType,
          supplierName,
          docNumber,
          date,
          poNumber,
          itemsJson: JSON.stringify(items),
          totalAmount: items[0].totalAmount
        })
      });

      const data = await response.json();
      if (data.success) {
        onDocumentUploaded(data.document, data.exception);
        setUploadSuccessMessage(`Successfully processed ${docType} (${docNumber}). ${data.exception ? '⚠️ Exception detected & logged!' : '✅ 3-Way Match Passed.'}`);
        setDocNumber(`DOC-${Math.floor(Math.random() * 90000 + 10000)}`);
      }
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Document Intelligence & 3-Way Matching</h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload and extract structured financial data from Supplier Invoices, Purchase Orders, and Goods Receipt Notes (PDF/CSV).
        </p>
      </div>

      {uploadSuccessMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="text-sm font-medium">{uploadSuccessMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload & Entry Form */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-base font-bold text-white">Upload New Financial Document</h2>
            <p className="text-xs text-slate-400 mt-0.5">Select document type and enter extracted attributes</p>
          </div>

          {/* Quick Demo Presets */}
          <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/20 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Demo Scenario Presets</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleUploadSample('PARTIAL_QTY')}
                className="px-2 py-1.5 rounded bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 text-[11px] font-medium border border-indigo-500/30 text-center"
              >
                Quantity Mismatch
              </button>
              <button
                type="button"
                onClick={() => handleUploadSample('PRICE_VARIANCE')}
                className="px-2 py-1.5 rounded bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 text-[11px] font-medium border border-indigo-500/30 text-center"
              >
                Price Variance
              </button>
              <button
                type="button"
                onClick={() => handleUploadSample('DUPLICATE')}
                className="px-2 py-1.5 rounded bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 text-[11px] font-medium border border-indigo-500/30 text-center"
              >
                Duplicate Invoice
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="INVOICE">Supplier Invoice</option>
                <option value="PO">Purchase Order (PO)</option>
                <option value="GRN">Goods Receipt Note (GRN)</option>
                <option value="CREDIT_NOTE">Credit Note</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Supplier Name</label>
              <input
                type="text"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Document No.</label>
                <input
                  type="text"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Reference PO No.</label>
                <input
                  type="text"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Line Item Description</label>
              <input
                type="text"
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Quantity</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Unit Price (₹)</label>
                <input
                  type="number"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all"
              >
                <Upload className="w-4 h-4" />
                <span>{isSubmitting ? 'Processing & Matching...' : 'Process & Check Exceptions'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Documents Table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Extracted Financial Documents Archive</h2>
              <p className="text-xs text-slate-400">All uploaded invoices, POs, and GRNs currently indexed in SupplierIQ</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-mono">
              Total: {documents.length}
            </span>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/60 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Doc No. / PO Ref</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Line Item</th>
                  <th className="px-4 py-3 text-right">Amount (₹)</th>
                  <th className="px-4 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        doc.type === 'INVOICE' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                        doc.type === 'PO' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                        doc.type === 'GRN' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      }`}>
                        {doc.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono font-medium text-white">
                      {doc.docNumber}
                      {doc.poNumber && <div className="text-[10px] text-slate-400">PO: {doc.poNumber}</div>}
                    </td>
                    <td className="px-4 py-3 font-semibold text-white">{doc.supplierName}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {doc.items[0]?.description} ({doc.items[0]?.quantity} units)
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-white">
                      ₹{doc.totalAmount?.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-slate-400">{doc.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
