'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Trash2, Copy, Check, Download } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/StatusBadge';
import { exportDocumentsToCSV } from '@/lib/csvExport';
import { formatMoney, CurrencyCode, CURRENCIES } from '@/lib/currency';
import type { IDocument } from '@/lib/type';

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

interface DocumentsListProps {
  docs: IDocument[];
  onSelect: (doc: IDocument) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onNewClick: () => void;
  search: string;
  setSearch: (s: string) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
}

export function DocumentsList({
  docs,
  onSelect,
  onDelete,
  onNewClick,
  search,
  setSearch,
  currency,
  onCurrencyChange,
}: DocumentsListProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'finalized'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return docs.filter((d) => {
      const matchesSearch =
        !search.trim() ||
        d._id.toLowerCase().includes(search.toLowerCase()) ||
        d.title.toLowerCase().includes(search.toLowerCase()) ||
        d.customer.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [docs, search, statusFilter]);

  const handleCopyId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportCSV = () => {
    exportDocumentsToCSV(filtered, `CrossVal_Documents_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const draftCount = docs.filter((d) => d.status === 'draft').length;
  const finalizedCount = docs.filter((d) => d.status === 'finalized').length;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.15 }}>
      <Card className="border-stone-200/80 shadow-xs bg-white overflow-hidden rounded-2xl">
        <CardHeader className="pb-4 border-b border-stone-100 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold text-stone-900">Documents Directory</CardTitle>
              <p className="text-xs text-stone-500 mt-0.5">Manage and track your quotes, estimates, and invoices</p>
            </div>

            <Button
              onClick={onNewClick}
              size="sm"
              className="h-9 bg-stone-900 hover:bg-stone-800 text-white gap-1.5 text-xs font-semibold px-4 shadow-xs shrink-0 cursor-pointer self-start sm:self-auto"
            >
              <Plus size={15} />
              <span>New document</span>
            </Button>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:w-56">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <Input
                  placeholder="Search title, customer, ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8.5 h-8.5 text-xs bg-stone-50 border-stone-200 focus-visible:ring-stone-900 focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-1 bg-stone-100/80 p-0.5 rounded-xl">
                {[
                  { id: 'all', label: 'All', count: docs.length },
                  { id: 'draft', label: 'Drafts', count: draftCount },
                  { id: 'finalized', label: 'Finalized', count: finalizedCount },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setStatusFilter(tab.id as 'all' | 'draft' | 'finalized')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all shrink-0 ${
                      statusFilter === tab.id
                        ? 'bg-white text-stone-900 shadow-2xs font-bold'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    {tab.label} <span className="opacity-60 ml-0.5">({tab.count})</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto">
              <div className="flex items-center gap-0.5 bg-stone-100/80 p-0.5 rounded-xl">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => onCurrencyChange(c.code)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                      currency === c.code ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    {c.code}
                  </button>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                className="h-8.5 border-stone-200 text-stone-700 hover:bg-stone-100 gap-1.5 text-xs font-semibold px-3 cursor-pointer"
              >
                <Download size={13} />
                <span>Export CSV</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[600px]">
            <thead>
              <tr className="border-b border-stone-100 bg-stone-50/60">
                {['Document ID', 'Title', 'Customer', 'Issue Date', 'Status', `Grand Total (${currency})`, ''].map((h, i) => (
                  <th
                    key={h}
                    className={`px-4 sm:px-5 py-3 text-left text-[10.5px] font-semibold text-stone-400 uppercase tracking-wider ${
                      i === 5 ? 'text-right' : ''
                    } ${i === 6 ? 'w-16' : ''}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-stone-400 text-xs">
                    <p className="font-medium text-stone-600">No matching documents found</p>
                    <p className="text-[11px] mt-1">Try adjusting your filter or create a new document.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((doc) => {
                  const grandTotal = doc.totals?.grandTotal ?? 0;
                  const isCopied = copiedId === doc._id;

                  return (
                    <tr
                      key={doc._id}
                      onClick={() => onSelect(doc)}
                      className="hover:bg-stone-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="px-4 sm:px-5 py-3.5">
                        <div className="flex items-center gap-1.5 font-mono text-[11.5px] text-stone-800 font-semibold">
                          <span>INV-{doc._id.slice(-6).toUpperCase()}</span>
                          <button
                            onClick={(e) => handleCopyId(doc._id, e)}
                            title="Copy full ID"
                            className="text-stone-300 hover:text-stone-700 cursor-pointer transition-colors"
                          >
                            {isCopied ? <Check size={12} className="text-emerald-600" /> : <Copy size={11} />}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5">
                        <div className="font-semibold text-stone-900 text-xs truncate max-w-[160px] sm:max-w-[200px]">{doc.title}</div>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 text-stone-600 font-medium">{doc.customer}</td>
                      <td className="px-4 sm:px-5 py-3.5 text-stone-500 font-medium">{formatDate(doc.issueDate)}</td>
                      <td className="px-4 sm:px-5 py-3.5">
                        <StatusBadge status={doc.status} />
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 text-right font-bold text-stone-900 tabular-nums text-xs">
                        {formatMoney(grandTotal, currency)}
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {doc.status === 'draft' && (
                            <button
                              onClick={(e) => onDelete(doc._id, e)}
                              className="p-1 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer transition-colors"
                              title="Delete draft"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-t border-stone-100 bg-stone-50/40">
          <span className="text-[11px] text-stone-500 font-medium">
            Showing {filtered.length} of {docs.length} documents
          </span>
        </div>
      </Card>
    </motion.div>
  );
}