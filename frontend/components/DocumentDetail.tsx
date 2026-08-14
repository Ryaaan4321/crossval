'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Printer, Copy, CheckCircle2, History, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/StatusBadge';
import { ApiClientError } from '@/lib/api';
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

interface DocumentDetailProps {
  doc: IDocument;
  onBack: () => void;
  onFinalize: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onDuplicate: (id: string) => Promise<void>;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
}

export function DocumentDetail({
  doc,
  onBack,
  onFinalize,
  onDelete,
  onDuplicate,
  currency,
  onCurrencyChange,
}: DocumentDetailProps) {
  const [finalizing, setFinalizing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFinalize = async () => {
    setError(null);
    setFinalizing(true);
    try {
      await onFinalize(doc._id);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to finalize document');
    } finally {
      setFinalizing(false);
    }
  };

  const handleDelete = async () => {
    setError(null);
    setDeleting(true);
    try {
      await onDelete(doc._id);
      onBack();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to delete document');
      setDeleting(false);
    }
  };

  const handleDuplicate = async () => {
    setError(null);
    setDuplicating(true);
    try {
      await onDuplicate(doc._id);
      onBack();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to duplicate document');
      setDuplicating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const totals = doc.totals || {
    subtotal: 0,
    totalDiscount: 0,
    totalTax: 0,
    grandTotal: 0,
  };

  const createdAtFormatted = doc.createdAt ? formatDate(doc.createdAt) : formatDate(doc.issueDate);
  const updatedAtFormatted = doc.updatedAt ? formatDate(doc.updatedAt) : createdAtFormatted;

  return (
    <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onBack}
          className="gap-1.5 text-xs font-semibold border-stone-200 text-stone-700 hover:bg-stone-100 self-start cursor-pointer"
        >
          <ChevronLeft size={14} />
          Back to list
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
            {CURRENCIES.map((c) => (
              <button
                key={c.code}
                onClick={() => onCurrencyChange(c.code)}
                className={`px-2 py-0.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${currency === c.code ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-500 hover:text-stone-900'
                  }`}
              >
                {c.code}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDuplicate}
            disabled={duplicating}
            className="text-xs border-stone-200 text-stone-700 gap-1.5 cursor-pointer"
          >
            <Copy size={13} /> {duplicating ? 'Copying...' : 'Duplicate as Draft'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="text-xs border-stone-200 text-stone-700 gap-1.5 cursor-pointer"
          >
            <Printer size={14} /> Print / Save PDF
          </Button>

          {doc.status === 'draft' && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                disabled={deleting || finalizing}
                className="text-xs border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Draft'}
              </Button>
              <Button
                size="sm"
                onClick={handleFinalize}
                disabled={finalizing || deleting}
                className="bg-stone-900 hover:bg-stone-800 text-white text-xs gap-1.5 font-semibold px-4 cursor-pointer"
              >
                <CheckCircle2 size={14} />
                {finalizing ? 'Finalizing...' : 'Finalize Document'}
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
          {error}
        </div>
      )}

      <Card className="border-stone-200/90 shadow-sm bg-white overflow-hidden rounded-2xl">
        <CardHeader className="pb-5 border-b border-stone-100 bg-stone-50/40">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono font-semibold text-stone-400 uppercase tracking-wider block mb-1">
                INV-{doc._id.slice(-8).toUpperCase()}
              </span>
              <CardTitle className="text-lg sm:text-xl font-bold text-stone-900">{doc.title}</CardTitle>
            </div>
            <StatusBadge status={doc.status} />
          </div>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 px-5 sm:px-6 py-4 sm:py-5 bg-stone-50/20 border-b border-stone-100 text-xs">
          <div>
            <p className="text-[10.5px] font-semibold text-stone-400 uppercase tracking-wider mb-1">Billed To</p>
            <p className="font-semibold text-stone-900 text-sm">{doc.customer}</p>
          </div>
          <div>
            <p className="text-[10.5px] font-semibold text-stone-400 uppercase tracking-wider mb-1">Issue Date</p>
            <p className="font-medium text-stone-800">{formatDate(doc.issueDate)}</p>
          </div>
          <div>
            <p className="text-[10.5px] font-semibold text-stone-400 uppercase tracking-wider mb-1">Document Status</p>
            <p className={`font-semibold ${doc.status === 'draft' ? 'text-amber-700' : 'text-emerald-700'}`}>
              {doc.status === 'draft' ? 'Draft (Editable)' : 'Finalized (Locked)'}
            </p>
          </div>
        </div>

        <div className="px-4 sm:px-6 py-5 overflow-x-auto">
          <div className="min-w-[500px]">
            <div className="grid grid-cols-[2fr_70px_90px_90px_70px_90px] gap-2 pb-3 text-[10.5px] font-semibold text-stone-400 uppercase tracking-wider border-b border-stone-100">
              <div>Description</div>
              <div className="text-center">Qty</div>
              <div className="text-right">Unit Price</div>
              <div className="text-right">Discount</div>
              <div className="text-right">Tax</div>
              <div className="text-right">Line Total</div>
            </div>

            <div className="divide-y divide-stone-50">
              {doc.lineItems.map((line, idx) => {
                const lineSubtotal = line.lineSubtotal ?? line.quantity * line.unitPrice;
                const discountAmt = line.discountAmount ?? 0;
                const taxAmt = line.taxAmount ?? 0;
                const lineTotal = line.lineTotal ?? lineSubtotal - discountAmt + taxAmt;

                return (
                  <div
                    key={idx}
                    className="grid grid-cols-[2fr_70px_90px_90px_70px_90px] gap-2 py-3.5 items-center text-xs"
                  >
                    <div className="font-medium text-stone-900">{line.description}</div>
                    <div className="text-center text-stone-600 tabular">{line.quantity}</div>
                    <div className="text-right text-stone-600 tabular">{formatMoney(line.unitPrice, currency)}</div>
                    <div className="text-right text-stone-600 tabular">
                      {line.discount
                        ? line.discount.type === 'percent'
                          ? `${line.discount.value}%`
                          : formatMoney(line.discount.value, currency)
                        : '—'}
                    </div>
                    <div className="text-right text-stone-600 tabular">
                      {line.taxPercent ? `${line.taxPercent}%` : '—'}
                    </div>
                    <div className="text-right font-semibold text-stone-900 tabular">
                      {formatMoney(lineTotal, currency)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-5 sm:px-6 py-5 bg-stone-50/60 border-t border-stone-100">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Subtotal', value: totals.subtotal },
              { label: 'Total Discount', value: totals.totalDiscount, isMinus: true },
              { label: 'Total Tax', value: totals.totalTax, isPlus: true },
              { label: 'Grand Total', value: totals.grandTotal, highlight: true },
            ].map((t) => (
              <div key={t.label} className="p-3 sm:p-4 bg-white rounded-xl border border-stone-200/80 text-center shadow-2xs">
                <p className="text-[10px] sm:text-[10.5px] font-semibold text-stone-400 uppercase tracking-wider mb-1">{t.label}</p>
                <p className={`font-bold tabular-nums ${t.highlight ? 'text-emerald-700 text-lg sm:text-xl' : 'text-stone-900 text-base sm:text-lg'}`}>
                  {t.isMinus && totals.totalDiscount > 0 ? `− ${formatMoney(t.value, currency)}` : t.isPlus && totals.totalTax > 0 ? `+ ${formatMoney(t.value, currency)}` : formatMoney(t.value, currency)}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="px-5 sm:px-6 py-4 bg-stone-50/30 border-t border-stone-100 text-xs">
          <div className="flex items-center gap-2 mb-3">
            <History size={14} className="text-stone-500" />
            <span className="font-semibold text-stone-700 uppercase tracking-wider text-[10.5px]">Audit Activity Trail</span>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 text-stone-500 text-[11.5px]">
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="text-stone-400" />
              <span>Created on <strong className="text-stone-800 font-semibold">{createdAtFormatted}</strong></span>
            </div>
            <span className="hidden sm:inline text-stone-300">•</span>
            {doc.status === 'finalized' ? (
              <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 size={12} />
                <span>Finalized & Locked on {updatedAtFormatted}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-amber-700 font-medium">
                <span>Currently in Draft state</span>
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}