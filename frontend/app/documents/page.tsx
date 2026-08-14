'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { FileText, Sparkles, Calculator, Filter, Menu, X } from 'lucide-react';

import { Sidebar, SidebarContent } from '@/components/Sidebar';
import { StatCard } from '@/components/StatCard';
import { CreateDocumentModal } from '@/components/CreateDocumentModal';
import { DocumentsList } from '@/components/DocumentsList';
import { DocumentDetail } from '@/components/DocumentDetail';
import { ReportView } from '@/components/ReportView';

import { useRequireAuth } from '@/hooks/useRequireAuth';
import { api, ApiClientError } from '@/lib/api';
import { clearToken, getUser, UserSession } from '@/lib/auth';
import { formatMoney, CurrencyCode } from '@/lib/currency';
import type { IDocument, ISummaryReport } from '@/lib/type';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export default function DocumentsPage({ initialTab = 'documents' }: { initialTab?: string }) {
  const isAuthReady = useRequireAuth();
  const router = useRouter();

  const [docs, setDocs] = useState<IDocument[]>([]);
  const [report, setReport] = useState<ISummaryReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedDoc, setSelectedDoc] = useState<IDocument | null>(null);
  const [search, setSearch] = useState('');
  const [user, setUserState] = useState<UserSession | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [fromDate, setFromDate] = useState('2020-01-01');
  const [toDate, setToDate] = useState('2030-12-31');

  const fetchDocuments = useCallback(async () => {
    try {
      setError(null);
      const data = await api.get<IDocument[]>('/documents');
      setDocs(data || []);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) return;
      setError(err instanceof ApiClientError ? err.message : 'Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchReport = useCallback(async (from = fromDate, to = toDate) => {
    try {
      const data = await api.get<ISummaryReport>(`/reports/summary?from=${from}&to=${to}`);
      setReport(data);
    } catch {
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    if (isAuthReady) {
      setUserState(getUser());
      fetchDocuments();
      fetchReport(fromDate, toDate);
    }
  }, [isAuthReady, fetchDocuments, fetchReport, fromDate, toDate]);

  const handleDateRangeChange = (from: string, to: string) => {
    setFromDate(from);
    setToDate(to);
    fetchReport(from, to);
  };

  const handleLogout = () => {
    clearToken();
    router.push('/login');
  };

  const handleFinalize = async (id: string) => {
    const updated = await api.post<IDocument>(`/documents/${id}/finalize`);
    setDocs((prev) => prev.map((d) => (d._id === id ? updated : d)));
    if (selectedDoc?._id === id) {
      setSelectedDoc(updated);
    }
    fetchReport(fromDate, toDate);
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await api.delete(`/documents/${id}`);
    setDocs((prev) => prev.filter((d) => d._id !== id));
    if (selectedDoc?._id === id) {
      setSelectedDoc(null);
    }
    fetchReport(fromDate, toDate);
  };

  const handleDuplicate = async (id: string) => {
    const duplicated = await api.post<IDocument>(`/documents/${id}/duplicate`);
    setDocs((prev) => [duplicated, ...prev]);
    setSelectedDoc(duplicated);
    fetchReport(fromDate, toDate);
  };

  const stats = useMemo(() => {
    const totalDocs = docs.length;
    const grandTotal = round2(docs.reduce((s, d) => s + (d.totals?.grandTotal ?? 0), 0));
    const totalTax = round2(docs.reduce((s, d) => s + (d.totals?.totalTax ?? 0), 0));
    const totalDiscount = round2(docs.reduce((s, d) => s + (d.totals?.totalDiscount ?? 0), 0));
    return { totalDocs, grandTotal, totalTax, totalDiscount };
  }, [docs]);

  if (!isAuthReady || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-stone-900 border-t-transparent" />
          <p className="text-xs font-medium text-stone-500">Loading workspace...</p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (activeTab === 'reports') {
      return (
        <ReportView
          report={report}
          fromDate={fromDate}
          toDate={toDate}
          onDateChange={handleDateRangeChange}
          currency={currency}
          onCurrencyChange={setCurrency}
        />
      );
    }

    if (selectedDoc) {
      return (
        <DocumentDetail
          doc={selectedDoc}
          onBack={() => setSelectedDoc(null)}
          onFinalize={handleFinalize}
          onDelete={handleDelete}
          onDuplicate={handleDuplicate}
          currency={currency}
          onCurrencyChange={setCurrency}
        />
      );
    }

    return (
      <div className="space-y-5 sm:space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            label="Total Documents"
            value={stats.totalDocs.toString()}
            subtitle="Active quotes & invoices"
            icon={FileText}
            index={0}
          />
          <StatCard
            label="Grand Total"
            value={formatMoney(stats.grandTotal, currency)}
            subtitle="Aggregated total value"
            icon={Sparkles}
            index={1}
          />
          <StatCard
            label="Total Tax"
            value={formatMoney(stats.totalTax, currency)}
            subtitle="Collected tax amount"
            icon={Calculator}
            index={2}
          />
          <StatCard
            label="Total Discounts"
            value={formatMoney(stats.totalDiscount, currency)}
            subtitle="Applied reductions"
            icon={Filter}
            index={3}
          />
        </div>

        <DocumentsList
          docs={docs}
          onSelect={setSelectedDoc}
          onDelete={handleDelete}
          onNewClick={() => setIsCreateOpen(true)}
          search={search}
          setSearch={setSearch}
          currency={currency}
          onCurrencyChange={setCurrency}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900 selection:bg-stone-200">
      <Sidebar activeTab={activeTab} onTabChange={(t) => { setActiveTab(t); setSelectedDoc(null); }} user={user} onLogout={handleLogout} />

      <div className="md:hidden sticky top-0 z-40 bg-white border-b border-stone-200 px-4 py-3 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-stone-900 rounded-lg flex items-center justify-center text-white text-xs font-bold">
            C
          </div>
          <span className="font-bold text-sm text-stone-900">CrossVal</span>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-stone-900/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="md:hidden fixed left-0 top-0 bottom-0 z-50 w-[270px] bg-white border-r border-stone-200"
            >
              <SidebarContent
                activeTab={activeTab}
                onTabChange={(t) => {
                  setActiveTab(t);
                  setSelectedDoc(null);
                  setMobileMenuOpen(false);
                }}
                user={user}
                onLogout={handleLogout}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="ml-0 md:ml-[250px] p-4 sm:p-6 md:p-8 max-w-[1150px]">
        {error && (
          <div className="mb-4 sm:mb-5 p-3.5 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 font-medium">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + (selectedDoc?._id || '')}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>

        <CreateDocumentModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onCreated={fetchDocuments}
        />

        <div className="h-12 sm:h-16" />
      </main>
    </div>
  );
}