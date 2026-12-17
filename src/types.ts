export interface DashboardStats {
  totalInvoices: number;
  totalExceptions: number;
  pendingInvestigations: number;
  resolvedCases: number;
  duplicateInvoices: number;
  recurringSuppliers: number;
  totalMemoryCount: number;
}

export interface DocumentRecord {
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
  createdAt: string;
}

export interface ExceptionRecord {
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

export interface HindsightMemory {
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

export interface VendorProfile {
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
