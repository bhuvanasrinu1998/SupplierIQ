import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { DocumentUploadView } from './components/DocumentUploadView';
import { ExceptionDetectionView } from './components/ExceptionDetectionView';
import { AiInvestigationModal } from './components/AiInvestigationModal';
import { VendorIntelligenceView } from './components/VendorIntelligenceView';
import { HindsightMemoryView } from './components/HindsightMemoryView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { DashboardStats, DocumentRecord, ExceptionRecord, VendorProfile, HindsightMemory } from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [exceptions, setExceptions] = useState<ExceptionRecord[]>([]);
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [memories, setMemories] = useState<HindsightMemory[]>([]);
  const [selectedException, setSelectedException] = useState<ExceptionRecord | null>(null);

  const fetchData = async () => {
    try {
      const [statsRes, docsRes, excRes, vendRes, memRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/documents'),
        fetch('/api/exceptions'),
        fetch('/api/vendors'),
        fetch('/api/memories')
      ]);

      const statsData = await statsRes.json();
      const docsData = await docsRes.json();
      const excData = await excRes.json();
      const vendData = await vendRes.json();
      const memData = await memRes.json();

      setStats(statsData);
      setDocuments(docsData);
      setExceptions(excData);
      setVendors(vendData);
      setMemories(memData);
    } catch (e) {
      console.error('Error fetching data', e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDocumentUploaded = (newDoc: DocumentRecord, newException: ExceptionRecord | null) => {
    fetchData();
    if (newException) {
      setSelectedException(newException);
    }
  };

  const handleInvestigationUpdated = (updatedException: ExceptionRecord) => {
    fetchData();
    setSelectedException(updatedException);
  };

  const pendingCount = exceptions.filter(e => e.status === 'PENDING' || e.status === 'INVESTIGATING').length;

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Persistent Sidebar */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        pendingCount={pendingCount} 
        memoryCount={memories.length} 
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {currentTab === 'dashboard' && (
          <DashboardView 
            stats={stats} 
            exceptions={exceptions} 
            vendors={vendors} 
            memories={memories} 
            onSelectException={(exc) => setSelectedException(exc)} 
            onNavigate={(tab) => setCurrentTab(tab)} 
          />
        )}

        {currentTab === 'documents' && (
          <DocumentUploadView 
            documents={documents} 
            onDocumentUploaded={handleDocumentUploaded} 
          />
        )}

        {currentTab === 'exceptions' && (
          <ExceptionDetectionView 
            exceptions={exceptions} 
            onSelectException={(exc) => setSelectedException(exc)} 
          />
        )}

        {currentTab === 'investigation' && (
          <ExceptionDetectionView 
            exceptions={exceptions} 
            onSelectException={(exc) => setSelectedException(exc)} 
          />
        )}

        {currentTab === 'vendors' && (
          <VendorIntelligenceView vendors={vendors} />
        )}

        {currentTab === 'memory' && (
          <HindsightMemoryView memories={memories} />
        )}

        {currentTab === 'reports' && (
          <ReportsView />
        )}

        {currentTab === 'settings' && (
          <SettingsView />
        )}
      </main>

      {/* AI Investigation & Hindsight Modal */}
      {selectedException && (
        <AiInvestigationModal 
          exception={selectedException} 
          onClose={() => setSelectedException(null)} 
          onInvestigationUpdated={handleInvestigationUpdated} 
        />
      )}
    </div>
  );
}
