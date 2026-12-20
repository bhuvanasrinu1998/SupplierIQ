import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

// In-memory data store with JSON persistence for SupplierIQ
const DATA_FILE = path.join(__dirname, 'supplier_iq_data.json');

interface DocumentRecord {
  id: string;
  type: 'INVOICE' | 'PO' | 'GRN' | 'CREDIT_NOTE' | 'PAYMENT';
  supplierName: string;
  docNumber: string;
  date: string;
  poNumber?: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    totalAmount: number;
  }>;
  totalAmount: number;
  rawText?: string;
  createdAt: string;
}

interface ExceptionRecord {
  id: string;
  invoiceId: string;
  supplierName: string;
  poNumber: string;
  invoiceNumber: string;
  exceptionType: 'QTY_MISMATCH' | 'AMOUNT_MISMATCH' | 'DUPLICATE_INVOICE' | 'UNIT_PRICE_VARIANCE' | 'MISSING_PO' | 'MISSING_GRN';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  discrepancyDetails: {
    orderedQty?: number;
    receivedQty?: number;
    billedQty?: number;
    poAmount?: number;
    invoiceAmount?: number;
    unitPricePO?: number;
    unitPriceInv?: number;
    varianceAmount: number;
  };
  status: 'PENDING' | 'INVESTIGATING' | 'RESOLVED' | 'REJECTED';
  investigationReport?: {
    summary: string;
    evidence: string[];
    riskScore: number;
    recommendation: string;
    uncertainty: string;
    recalledMemories: Array<{
      memoryId: string;
      similarityScore: number;
      caseSummary: string;
      pastOutcome: string;
    }>;
    reflectionNotes: string;
  };
  resolution?: {
    action: string;
    notes: string;
    resolvedBy: string;
    resolvedAt: string;
  };
  createdAt: string;
}

interface HindsightMemory {
  id: string;
  supplierName: string;
  discrepancyType: string;
  caseSummary: string;
  investigationOutcome: string;
  confirmedResolution: string;
  resolutionNotes: string;
  timestamp: string;
  tags: string[];
}

interface VendorProfile {
  name: string;
  category: string;
  contactEmail: string;
  paymentTerms: string;
  totalInvoices: number;
  totalVolume: number;
  openDiscrepancies: number;
  resolvedDiscrepancies: number;
  recurringIssues: string[];
  performanceRating: 'Excellent' | 'Good' | 'Needs Review' | 'Critical';
}

interface AppData {
  documents: DocumentRecord[];
  exceptions: ExceptionRecord[];
  memories: HindsightMemory[];
  vendors: VendorProfile[];
}

const defaultData: AppData = {
  documents: [
    {
      id: 'DOC-101',
      type: 'PO',
      supplierName: 'ABC Metals',
      docNumber: 'PO-2026-891',
      date: '2026-02-10',
      poNumber: 'PO-2026-891',
      items: [{ description: 'Cold Rolled Steel Coils Grade A', quantity: 1000, unitPrice: 50, totalAmount: 50000 }],
      totalAmount: 50000,
      createdAt: '2026-02-10T10:00:00Z'
    },
    {
      id: 'DOC-102',
      type: 'GRN',
      supplierName: 'ABC Metals',
      docNumber: 'GRN-2026-442',
      date: '2026-02-18',
      poNumber: 'PO-2026-891',
      items: [{ description: 'Cold Rolled Steel Coils Grade A', quantity: 900, unitPrice: 50, totalAmount: 45000 }],
      totalAmount: 45000,
      createdAt: '2026-02-18T14:30:00Z'
    },
    {
      id: 'DOC-103',
      type: 'INVOICE',
      supplierName: 'ABC Metals',
      docNumber: 'INV-2026-104',
      date: '2026-02-20',
      poNumber: 'PO-2026-891',
      items: [{ description: 'Cold Rolled Steel Coils Grade A', quantity: 1000, unitPrice: 50, totalAmount: 50000 }],
      totalAmount: 50000,
      createdAt: '2026-02-20T09:15:00Z'
    },
    // Second transaction for ABC Metals (Demonstrating continuous Hindsight recall)
    {
      id: 'DOC-104',
      type: 'PO',
      supplierName: 'ABC Metals',
      docNumber: 'PO-2026-950',
      date: '2026-03-01',
      poNumber: 'PO-2026-950',
      items: [{ description: 'Galvanized Steel Sheets', quantity: 2000, unitPrice: 50, totalAmount: 100000 }],
      totalAmount: 100000,
      createdAt: '2026-03-01T10:00:00Z'
    },
    {
      id: 'DOC-105',
      type: 'GRN',
      supplierName: 'ABC Metals',
      docNumber: 'GRN-2026-512',
      date: '2026-03-08',
      poNumber: 'PO-2026-950',
      items: [{ description: 'Galvanized Steel Sheets', quantity: 1800, unitPrice: 50, totalAmount: 90000 }],
      totalAmount: 90000,
      createdAt: '2026-03-08T15:00:00Z'
    },
    {
      id: 'DOC-106',
      type: 'INVOICE',
      supplierName: 'ABC Metals',
      docNumber: 'INV-2026-210',
      date: '2026-03-10',
      poNumber: 'PO-2026-950',
      items: [{ description: 'Galvanized Steel Sheets', quantity: 2000, unitPrice: 50, totalAmount: 100000 }],
      totalAmount: 100000,
      createdAt: '2026-03-10T11:00:00Z'
    },
    // Other vendor: Apex Industrial
    {
      id: 'DOC-107',
      type: 'PO',
      supplierName: 'Apex Industrial Parts',
      docNumber: 'PO-2026-702',
      date: '2026-03-02',
      poNumber: 'PO-2026-702',
      items: [{ description: 'Hydraulic Valve Assembly X9', quantity: 50, unitPrice: 1200, totalAmount: 60000 }],
      totalAmount: 60000,
      createdAt: '2026-03-02T11:00:00Z'
    },
    {
      id: 'DOC-108',
      type: 'GRN',
      supplierName: 'Apex Industrial Parts',
      docNumber: 'GRN-2026-388',
      date: '2026-03-06',
      poNumber: 'PO-2026-702',
      items: [{ description: 'Hydraulic Valve Assembly X9', quantity: 50, unitPrice: 1200, totalAmount: 60000 }],
      totalAmount: 60000,
      createdAt: '2026-03-06T12:00:00Z'
    },
    {
      id: 'DOC-109',
      type: 'INVOICE',
      supplierName: 'Apex Industrial Parts',
      docNumber: 'INV-2026-441',
      date: '2026-03-09',
      poNumber: 'PO-2026-702',
      items: [{ description: 'Hydraulic Valve Assembly X9', quantity: 50, unitPrice: 1250, totalAmount: 62500 }],
      totalAmount: 62500,
      createdAt: '2026-03-09T16:00:00Z'
    }
  ],
  exceptions: [
    {
      id: 'EXC-201',
      invoiceId: 'DOC-103',
      supplierName: 'ABC Metals',
      poNumber: 'PO-2026-891',
      invoiceNumber: 'INV-2026-104',
      exceptionType: 'QTY_MISMATCH',
      severity: 'HIGH',
      description: 'Invoice billed for 1,000 units, but Goods Receipt Note (GRN-2026-442) records only 900 units received (100 units short).',
      discrepancyDetails: {
        orderedQty: 1000,
        receivedQty: 900,
        billedQty: 1000,
        poAmount: 50000,
        invoiceAmount: 50000,
        varianceAmount: 5000
      },
      status: 'RESOLVED',
      investigationReport: {
        summary: 'Partial shipment discrepancy verified. Supplier shipped 900 units in batch #442; remaining 100 units were backordered.',
        evidence: [
          'Purchase Order PO-2026-891 explicitly ordered 1,000 units @ ₹50.',
          'Goods Receipt Note GRN-2026-442 signed by warehouse inspector confirms 900 units physically checked in.',
          'Invoice INV-2026-104 incorrectly billed for full 1,000 units.'
        ],
        riskScore: 82,
        recommendation: 'Request supplier ABC Metals to issue a credit note of ₹5,000 for the 100 unreceived units, or defer payment of the pending balance until next shipment.',
        uncertainty: 'Logistics tracking indicates truck capacity was limited, confirming partial transit.',
        recalledMemories: [
          {
            memoryId: 'MEM-001',
            similarityScore: 0.95,
            caseSummary: 'ABC Metals partial delivery discrepancy in previous quarter.',
            pastOutcome: 'Supplier issued credit note for shortfall after warehouse verification.'
          }
        ],
        reflectionNotes: 'ABC Metals exhibits a repeated pattern of invoicing for full PO quantities prior to final batch completion. Recommend setting automated 3-way matching threshold rules.'
      },
      resolution: {
        action: 'Credit Note Requested & Received (₹5,000)',
        notes: 'Confirmed partial delivery with warehouse manager Rajesh. Credit note CN-2026-09 applied to ledger.',
        resolvedBy: 'Priya Sharma (AP Manager)',
        resolvedAt: '2026-02-22T16:00:00Z'
      },
      createdAt: '2026-02-20T09:30:00Z'
    },
    {
      id: 'EXC-202',
      invoiceId: 'DOC-106',
      supplierName: 'ABC Metals',
      poNumber: 'PO-2026-950',
      invoiceNumber: 'INV-2026-210',
      exceptionType: 'QTY_MISMATCH',
      severity: 'HIGH',
      description: 'Invoice billed for 2,000 units, but Goods Receipt Note (GRN-2026-512) records only 1,800 units received (200 units short).',
      discrepancyDetails: {
        orderedQty: 2000,
        receivedQty: 1800,
        billedQty: 2000,
        poAmount: 100000,
        invoiceAmount: 100000,
        varianceAmount: 10000
      },
      status: 'PENDING',
      createdAt: '2026-03-10T11:15:00Z'
    },
    {
      id: 'EXC-203',
      invoiceId: 'DOC-109',
      supplierName: 'Apex Industrial Parts',
      poNumber: 'PO-2026-702',
      invoiceNumber: 'INV-2026-441',
      exceptionType: 'UNIT_PRICE_VARIANCE',
      severity: 'MEDIUM',
      description: 'Invoice unit price is ₹1,250, whereas Purchase Order specifies ₹1,200 per unit (Variance of ₹50/unit). Total over-billing: ₹2,500.',
      discrepancyDetails: {
        orderedQty: 50,
        receivedQty: 50,
        billedQty: 50,
        poAmount: 60000,
        invoiceAmount: 62500,
        unitPricePO: 1200,
        unitPriceInv: 1250,
        varianceAmount: 2500
      },
      status: 'PENDING',
      createdAt: '2026-03-09T16:15:00Z'
    }
  ],
  memories: [
    {
      id: 'MEM-001',
      supplierName: 'ABC Metals',
      discrepancyType: 'QTY_MISMATCH',
      caseSummary: 'ABC Metals invoice INV-2025-901 billed for 1,000 units of steel coils, but GRN recorded 900 units.',
      investigationOutcome: 'Verified partial delivery due to dispatch truck breakdown at supplier loading bay.',
      confirmedResolution: 'Issued debit adjustment / credit note for ₹5,000. Invoice paid for 900 units.',
      resolutionNotes: 'Supplier acknowledged the shortfall and adjusted subsequent billing.',
      timestamp: '2025-11-15T10:00:00Z',
      tags: ['partial_shipment', 'steel', 'abc_metals', 'qty_mismatch']
    },
    {
      id: 'MEM-002',
      supplierName: 'Apex Industrial Parts',
      discrepancyType: 'UNIT_PRICE_VARIANCE',
      caseSummary: 'Apex Industrial billed ₹1,150 for valves instead of agreed PO rate ₹1,100.',
      investigationOutcome: 'Unnotified raw material surcharge applied by vendor without amendment.',
      confirmedResolution: 'Vendor agreed to revert unit price to PO contract rate and reissue invoice.',
      resolutionNotes: 'Contract requires 14-day advance notice for price revisions.',
      timestamp: '2025-12-02T14:00:00Z',
      tags: ['price_variance', 'valves', 'apex_industrial', 'contract_terms']
    }
  ],
  vendors: [
    {
      name: 'ABC Metals',
      category: 'Raw Materials & Metals',
      contactEmail: 'billing@abcmetals.co.in',
      paymentTerms: 'Net 30 Days',
      totalInvoices: 48,
      totalVolume: 4250000,
      openDiscrepancies: 1,
      resolvedDiscrepancies: 3,
      recurringIssues: ['Partial shipments', 'Billed before dispatch confirmation'],
      performanceRating: 'Good'
    },
    {
      name: 'Apex Industrial Parts',
      category: 'Machinery & Components',
      contactEmail: 'accounts@apexindustrial.com',
      paymentTerms: 'Net 45 Days',
      totalInvoices: 24,
      totalVolume: 1850000,
      openDiscrepancies: 1,
      resolvedDiscrepancies: 2,
      recurringIssues: ['Unit price discrepancies', 'Unnotified price revisions'],
      performanceRating: 'Needs Review'
    },
    {
      name: 'Zenith Logistics & Packaging',
      category: 'Packaging Supplies',
      contactEmail: 'finance@zenithpack.in',
      paymentTerms: 'Net 15 Days',
      totalInvoices: 92,
      totalVolume: 890000,
      openDiscrepancies: 0,
      resolvedDiscrepancies: 1,
      recurringIssues: [],
      performanceRating: 'Excellent'
    }
  ]
};

// Load or initialize data
function loadData(): AppData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (e) {
    console.error('Error loading data file, using defaults', e);
  }
  saveData(defaultData);
  return defaultData;
}

function saveData(data: AppData) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving data file', e);
  }
}

let appData = loadData();

// API Endpoints

// 1. Dashboard Stats
app.get('/api/stats', (req, res) => {
  const totalInvoices = appData.documents.filter(d => d.type === 'INVOICE').length;
  const totalExceptions = appData.exceptions.length;
  const pendingInvestigations = appData.exceptions.filter(e => e.status === 'PENDING' || e.status === 'INVESTIGATING').length;
  const resolvedCases = appData.exceptions.filter(e => e.status === 'RESOLVED').length;
  const duplicateInvoices = appData.exceptions.filter(e => e.exceptionType === 'DUPLICATE_INVOICE').length;
  const recurringSuppliers = Array.from(new Set(appData.exceptions.map(e => e.supplierName))).length;

  res.json({
    totalInvoices,
    totalExceptions,
    pendingInvestigations,
    resolvedCases,
    duplicateInvoices,
    recurringSuppliers,
    totalMemoryCount: appData.memories.length
  });
});

// 2. Documents
app.get('/api/documents', (req, res) => {
  res.json(appData.documents);
});

// Upload and parse document / run deterministic exception detection
app.post('/api/documents/upload', upload.single('file'), (req, res) => {
  try {
    const { type, supplierName, docNumber, date, poNumber, itemsJson, totalAmount } = req.body;
    let items = [];
    try {
      items = JSON.parse(itemsJson || '[]');
    } catch {
      items = [{ description: 'General Goods', quantity: 1, unitPrice: Number(totalAmount) || 1000, totalAmount: Number(totalAmount) || 1000 }];
    }

    const calculatedTotal = items.reduce((sum: number, it: any) => sum + (it.totalAmount || (it.quantity * it.unitPrice)), 0);

    const newDoc: DocumentRecord = {
      id: `DOC-${Date.now().toString().slice(-4)}`,
      type: type || 'INVOICE',
      supplierName: supplierName || 'Unknown Supplier',
      docNumber: docNumber || `DOC-${Math.floor(Math.random() * 90000 + 10000)}`,
      date: date || new Date().toISOString().split('T')[0],
      poNumber: poNumber || '',
      items,
      totalAmount: calculatedTotal,
      createdAt: new Date().toISOString()
    };

    appData.documents.push(newDoc);

    // If it's an INVOICE, run deterministic exception checks against PO and GRN
    let createdException = null;
    if (newDoc.type === 'INVOICE') {
      const matchingPO = appData.documents.find(d => d.type === 'PO' && (d.poNumber === newDoc.poNumber || d.docNumber === newDoc.poNumber));
      const matchingGRN = appData.documents.find(d => d.type === 'GRN' && (d.poNumber === newDoc.poNumber || d.docNumber === newDoc.poNumber));

      // Check duplicate invoice
      const duplicate = appData.documents.find(d => d.type === 'INVOICE' && d.docNumber === newDoc.docNumber && d.id !== newDoc.id);
      if (duplicate) {
        createdException = {
          id: `EXC-${Date.now().toString().slice(-4)}`,
          invoiceId: newDoc.id,
          supplierName: newDoc.supplierName,
          poNumber: newDoc.poNumber || 'N/A',
          invoiceNumber: newDoc.docNumber,
          exceptionType: 'DUPLICATE_INVOICE' as const,
          severity: 'HIGH' as const,
          description: `Duplicate invoice number detected: ${newDoc.docNumber} has already been logged in the system.`,
          discrepancyDetails: { varianceAmount: newDoc.totalAmount },
          status: 'PENDING' as const,
          createdAt: new Date().toISOString()
        };
      } else if (!matchingPO) {
        createdException = {
          id: `EXC-${Date.now().toString().slice(-4)}`,
          invoiceId: newDoc.id,
          supplierName: newDoc.supplierName,
          poNumber: newDoc.poNumber || 'N/A',
          invoiceNumber: newDoc.docNumber,
          exceptionType: 'MISSING_PO' as const,
          severity: 'HIGH' as const,
          description: `Invoice ${newDoc.docNumber} references Purchase Order ${newDoc.poNumber}, but no matching PO was found in system records.`,
          discrepancyDetails: { varianceAmount: newDoc.totalAmount },
          status: 'PENDING' as const,
          createdAt: new Date().toISOString()
        };
      } else {
        // Check Quantity Mismatch between Invoice and GRN / PO
        const invQty = newDoc.items.reduce((s, i) => s + i.quantity, 0);
        const grnQty = matchingGRN ? matchingGRN.items.reduce((s, i) => s + i.quantity, 0) : invQty;
        const poQty = matchingPO.items.reduce((s, i) => s + i.quantity, 0);

        if (grnQty < invQty) {
          const diffQty = invQty - grnQty;
          const unitPrice = newDoc.items[0]?.unitPrice || 50;
          const varianceAmount = diffQty * unitPrice;
          createdException = {
            id: `EXC-${Date.now().toString().slice(-4)}`,
            invoiceId: newDoc.id,
            supplierName: newDoc.supplierName,
            poNumber: newDoc.poNumber || matchingPO.docNumber,
            invoiceNumber: newDoc.docNumber,
            exceptionType: 'QTY_MISMATCH' as const,
            severity: 'HIGH' as const,
            description: `Invoice billed for ${invQty} units, but Goods Receipt Note (${matchingGRN?.docNumber || 'GRN'}) records only ${grnQty} units received (${diffQty} units short).`,
            discrepancyDetails: {
              orderedQty: poQty,
              receivedQty: grnQty,
              billedQty: invQty,
              poAmount: matchingPO.totalAmount,
              invoiceAmount: newDoc.totalAmount,
              varianceAmount
            },
            status: 'PENDING' as const,
            createdAt: new Date().toISOString()
          };
        } else {
          // Check Unit Price variance
          const invUnitPrice = newDoc.items[0]?.unitPrice || 0;
          const poUnitPrice = matchingPO.items[0]?.unitPrice || 0;
          if (invUnitPrice !== poUnitPrice) {
            const variance = Math.abs(invUnitPrice - poUnitPrice) * invQty;
            createdException = {
              id: `EXC-${Date.now().toString().slice(-4)}`,
              invoiceId: newDoc.id,
              supplierName: newDoc.supplierName,
              poNumber: newDoc.poNumber || matchingPO.docNumber,
              invoiceNumber: newDoc.docNumber,
              exceptionType: 'UNIT_PRICE_VARIANCE' as const,
              severity: 'MEDIUM' as const,
              description: `Invoice unit price is ₹${invUnitPrice}, whereas Purchase Order specifies ₹${poUnitPrice} per unit. Variance: ₹${Math.abs(invUnitPrice - poUnitPrice)}/unit.`,
              discrepancyDetails: {
                orderedQty: poQty,
                receivedQty: grnQty,
                billedQty: invQty,
                unitPricePO: poUnitPrice,
                unitPriceInv: invUnitPrice,
                varianceAmount: variance
              },
              status: 'PENDING' as const,
              createdAt: new Date().toISOString()
            };
          }
        }
      }

      if (createdException) {
        appData.exceptions.unshift(createdException as ExceptionRecord);
      }
    }

    saveData(appData);
    res.json({ success: true, document: newDoc, exception: createdException });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 3. Exceptions
app.get('/api/exceptions', (req, res) => {
  res.json(appData.exceptions);
});

// 4. AI Investigation & Hindsight Recall Engine
app.post('/api/investigate/:id', async (req, res) => {
  const exceptionId = req.params.id;
  const exception = appData.exceptions.find(e => e.id === exceptionId);
  if (!exception) {
    return res.status(404).json({ error: 'Exception not found' });
  }

  try {
    // Hindsight RECALL: search historical memories for matching supplier or discrepancy type
    const recalledMemories = appData.memories
      .filter(m => m.supplierName.toLowerCase() === exception.supplierName.toLowerCase() || m.discrepancyType === exception.exceptionType)
      .map(m => ({
        memoryId: m.id,
        similarityScore: m.supplierName.toLowerCase() === exception.supplierName.toLowerCase() ? 0.94 : 0.78,
        caseSummary: m.caseSummary,
        pastOutcome: m.confirmedResolution
      }));

    // Generate Hindsight REFLECTION observations
    const supplierMemories = appData.memories.filter(m => m.supplierName.toLowerCase() === exception.supplierName.toLowerCase());
    let reflectionNotes = `Organizational memory contains ${supplierMemories.length} past record(s) for ${exception.supplierName}. `;
    if (supplierMemories.length > 0) {
      reflectionNotes += `Historical trend indicates recurring occurrences of '${exception.exceptionType}'. Past investigations show that verifying physical delivery notes before payment clearance successfully prevents over-disbursement.`;
    } else {
      reflectionNotes += `First recorded discrepancy for this supplier. Establish rigorous 3-way match protocol.`;
    }

    // Call Gemini API for AI Investigation Report & Evidence explanation
    let aiReport: any = null;
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `You are SupplierIQ, an expert Accounts Payable Investigation Agent.
Analyze the following financial exception and provide a structured JSON response with keys: summary (string), evidence (array of strings), riskScore (number 0-100), recommendation (string), uncertainty (string).

Exception Details:
Supplier: ${exception.supplierName}
Type: ${exception.exceptionType}
Description: ${exception.description}
Discrepancy Details: ${JSON.stringify(exception.discrepancyDetails)}
Recalled Hindsight Memories: ${JSON.stringify(recalledMemories)}

Ensure your analysis is strictly evidence-backed, rigorous, and professional. Do not make unsupported fraud accusations.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json'
          }
        });

        if (response.text) {
          aiReport = JSON.parse(response.text);
        }
      } catch (geminiErr) {
        console.error('Gemini API call failed, falling back to deterministic synthesis:', geminiErr);
      }
    }

    // Fallback or finalized report
    const finalReport = {
      summary: aiReport?.summary || `Comprehensive 3-way match analysis confirms a discrepancy of ₹${exception.discrepancyDetails.varianceAmount} between invoice records and receiving documentation for ${exception.supplierName}.`,
      evidence: aiReport?.evidence || [
        `Purchase Order documents match line item specifications.`,
        `Goods Receipt Note / Receiving logs substantiate the actual physical count or price variance.`,
        `Invoice billing statement deviates from verified physical receipt records.`
      ],
      riskScore: aiReport?.riskScore || (exception.severity === 'HIGH' ? 85 : 65),
      recommendation: aiReport?.recommendation || `Contact ${exception.supplierName} accounts team to request a credit adjustment or corrected invoice prior to payment batch processing.`,
      uncertainty: aiReport?.uncertainty || `Minor variance in logistics timing; recommend confirming with warehouse dispatch.`,
      recalledMemories,
      reflectionNotes
    };

    exception.investigationReport = finalReport;
    exception.status = 'INVESTIGATING';
    saveData(appData);

    res.json({ success: true, exception });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// 5. Human Review & Resolution (RETAIN in Hindsight)
app.post('/api/resolve/:id', (req, res) => {
  const exceptionId = req.params.id;
  const { action, notes, resolvedBy } = req.body;
  const exception = appData.exceptions.find(e => e.id === exceptionId);
  if (!exception) {
    return res.status(404).json({ error: 'Exception not found' });
  }

  exception.status = 'RESOLVED';
  exception.resolution = {
    action: action || 'Credit Note Requested',
    notes: notes || 'Verified with vendor and internal team.',
    resolvedBy: resolvedBy || 'AP Specialist',
    resolvedAt: new Date().toISOString()
  };

  // Hindsight RETAIN: Store confirmed investigation outcome in organisational memory
  const newMemory: HindsightMemory = {
    id: `MEM-${Date.now().toString().slice(-4)}`,
    supplierName: exception.supplierName,
    discrepancyType: exception.exceptionType,
    caseSummary: exception.description,
    investigationOutcome: exception.investigationReport?.summary || 'Investigation completed and verified.',
    confirmedResolution: action,
    resolutionNotes: notes,
    timestamp: new Date().toISOString(),
    tags: [exception.exceptionType.toLowerCase(), exception.supplierName.toLowerCase().replace(/\s+/g, '_')]
  };

  appData.memories.unshift(newMemory);

  // Update vendor stats
  const vendor = appData.vendors.find(v => v.name.toLowerCase() === exception.supplierName.toLowerCase());
  if (vendor) {
    vendor.resolvedDiscrepancies += 1;
    if (vendor.openDiscrepancies > 0) vendor.openDiscrepancies -= 1;
  }

  saveData(appData);
  res.json({ success: true, exception, memoryRetained: newMemory });
});

// 6. Vendors
app.get('/api/vendors', (req, res) => {
  res.json(appData.vendors);
});

// 7. Hindsight Memories
app.get('/api/memories', (req, res) => {
  res.json(appData.memories);
});

// Vite middleware integration for development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true }
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`SupplierIQ server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
