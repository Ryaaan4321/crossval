'use client';

import React, { useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { Calculator, X, Plus, Trash2, Upload, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/DatePicker';
import { api, ApiClientError } from '@/lib/api';
import { parseLineItemsCSV, downloadSampleCSVTemplate } from '@/lib/csvParser';
import type { ILineItemInput } from '@/lib/type';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function formatCurrency(n: number): string {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

interface CreateDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateDocumentModal({
  isOpen,
  onClose,
  onCreated,
}: CreateDocumentModalProps) {
  const [title, setTitle] = useState('');
  const [customer, setCustomer] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [lineItems, setLineItems] = useState<ILineItemInput[]>([
    { description: 'Consulting & Strategy', quantity: 1, unitPrice: 150, discount: { type: 'percent', value: 10 }, taxPercent: 5 },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const liveTotals = useMemo(() => {
    let subtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;

    lineItems.forEach((item) => {
      const q = Math.max(1, Number(item.quantity) || 1);
      const p = Math.max(0, Number(item.unitPrice) || 0);
      const lineSub = round2(q * p);

      let lineDisc = 0;
      if (item.discount) {
        if (item.discount.type === 'percent') {
          const perc = Math.min(100, Math.max(0, Number(item.discount.value) || 0));
          lineDisc = round2(lineSub * (perc / 100));
        } else {
          lineDisc = round2(Math.min(lineSub, Math.max(0, Number(item.discount.value) || 0)));
        }
      }

      const afterDisc = round2(lineSub - lineDisc);
      const taxP = Math.min(100, Math.max(0, Number(item.taxPercent) || 0));
      const lineTax = taxP ? round2(afterDisc * (taxP / 100)) : 0;

      subtotal += lineSub;
      totalDiscount += lineDisc;
      totalTax += lineTax;
    });

    const grandTotal = round2(subtotal - totalDiscount + totalTax);
    return { subtotal, totalDiscount, totalTax, grandTotal };
  }, [lineItems]);

  if (!isOpen) return null;

  const handleAddLineItem = () => {
    setLineItems([...lineItems, { description: '', quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveLineItem = (idx: number) => {
    if (lineItems.length <= 1) return;
    setLineItems(lineItems.filter((_, i) => i !== idx));
  };

  const handleLineItemChange = (idx: number, field: keyof ILineItemInput, value: unknown) => {
    const updated = [...lineItems];
    updated[idx] = { ...updated[idx], [field]: value };
    setLineItems(updated);
  };

  const handleDiscountValueChange = (idx: number, valStr: string) => {
    const updated = [...lineItems];
    const item = updated[idx];
    const val = valStr === '' ? undefined : Number(valStr);

    if (val === undefined || isNaN(val)) {
      updated[idx] = { ...item, discount: undefined };
    } else {
      const currentType = item.discount?.type || 'percent';
      updated[idx] = { ...item, discount: { type: currentType, value: val } };
    }
    setLineItems(updated);
  };

  const handleDiscountTypeChange = (idx: number, type: 'percent' | 'fixed') => {
    const updated = [...lineItems];
    const item = updated[idx];
    const currentVal = item.discount?.value ?? 0;
    updated[idx] = { ...item, discount: { type, value: currentVal } };
    setLineItems(updated);
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      setError('Please convert your Excel file to CSV format before uploading.');
      if (e.target) e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        const { items, error: parseErr } = parseLineItemsCSV(text);
        if (parseErr) {
          setError(parseErr);
        } else if (items.length > 0) {
          setLineItems(items);
          setError(null);
        } else {
          setError('Could not parse items from CSV. Please check formatting.');
        }
      }
    };
    reader.readAsText(file, 'UTF-8');
    if (e.target) e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await api.post('/documents', {
        title,
        customer,
        issueDate,
        lineItems,
      });
      onCreated();
      onClose();
      setTitle('');
      setCustomer('');
      setLineItems([{ description: 'Consulting & Strategy', quantity: 1, unitPrice: 150, discount: { type: 'percent', value: 10 }, taxPercent: 5 }]);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to create document');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-xs p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-stone-200"
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-stone-100 bg-stone-50/50">
          <div className="flex items-center gap-2">
            <Calculator size={18} className="text-stone-700" />
            <h3 className="font-semibold text-stone-900 text-sm sm:text-base">New Pricing Document</h3>
          </div>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-900 transition-colors p-1 rounded-lg cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Document Title</label>
              <Input
                required
                placeholder="e.g. Website Redesign Proposal"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-xs h-9 bg-stone-50/50 border-stone-200 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Customer / Client</label>
              <Input
                required
                placeholder="e.g. Acme Corporation"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="text-xs h-9 bg-stone-50/50 border-stone-200 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <DatePicker
              label="Issue Date"
              value={issueDate}
              onChange={setIssueDate}
            />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <label className="text-xs font-semibold text-stone-700 uppercase tracking-wider">Line Items</label>

              <div className="flex items-center gap-1.5 flex-wrap">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleCSVUpload}
                  accept=".csv"
                  className="hidden"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] border-stone-200 text-stone-700 gap-1 cursor-pointer"
                >
                  <Upload size={12} />
                  <span>Import CSV</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={downloadSampleCSVTemplate}
                  className="text-[11px] text-stone-500 hover:text-stone-900 gap-1 cursor-pointer"
                >
                  <FileSpreadsheet size={12} />
                  <span>Sample Template</span>
                </Button>

                <button
                  type="button"
                  onClick={handleAddLineItem}
                  className="text-xs text-stone-900 hover:text-stone-700 font-semibold flex items-center gap-1 bg-stone-100 hover:bg-stone-200 px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
                >
                  <Plus size={13} /> Add item
                </button>
              </div>
            </div>

            {lineItems.map((item, idx) => {
              const discType = item.discount?.type || 'percent';

              return (
                <div key={idx} className="p-3 sm:p-3.5 bg-stone-50/70 rounded-xl space-y-2.5 border border-stone-200/80 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-stone-600 text-[11px]">Item #{idx + 1}</span>
                    {lineItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLineItem(idx)}
                        className="text-stone-400 hover:text-red-600 cursor-pointer transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>

                  <Input
                    placeholder="Description (e.g. Design Phase)"
                    required
                    value={item.description}
                    onChange={(e) => handleLineItemChange(idx, 'description', e.target.value)}
                    className="text-xs h-8 bg-white border-stone-200"
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="text-[10px] font-medium text-stone-500">Qty</label>
                      <Input
                        type="number"
                        min={1}
                        required
                        value={item.quantity}
                        onChange={(e) => handleLineItemChange(idx, 'quantity', Number(e.target.value))}
                        className="text-xs h-8 bg-white border-stone-200"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-medium text-stone-500">Unit Price ($)</label>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        required
                        value={item.unitPrice}
                        onChange={(e) => handleLineItemChange(idx, 'unitPrice', Number(e.target.value))}
                        className="text-xs h-8 bg-white border-stone-200"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-0.5">
                        <label className="text-[10px] font-medium text-stone-500">Discount</label>
                        <div className="flex items-center gap-0.5 text-[9px] font-bold">
                          <button
                            type="button"
                            onClick={() => handleDiscountTypeChange(idx, 'percent')}
                            className={`px-1 py-0.2 rounded cursor-pointer ${discType === 'percent' ? 'bg-stone-900 text-white' : 'text-stone-400 hover:text-stone-700'}`}
                          >
                            %
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDiscountTypeChange(idx, 'fixed')}
                            className={`px-1 py-0.2 rounded cursor-pointer ${discType === 'fixed' ? 'bg-stone-900 text-white' : 'text-stone-400 hover:text-stone-700'}`}
                          >
                            $
                          </button>
                        </div>
                      </div>
                      <Input
                        type="number"
                        min={0}
                        max={discType === 'percent' ? 100 : undefined}
                        placeholder="0"
                        value={item.discount?.value ?? ''}
                        onChange={(e) => handleDiscountValueChange(idx, e.target.value)}
                        className="text-xs h-8 bg-white border-stone-200"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-medium text-stone-500">Tax (%)</label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        placeholder="0"
                        value={item.taxPercent ?? ''}
                        onChange={(e) =>
                          handleLineItemChange(
                            idx,
                            'taxPercent',
                            e.target.value === '' ? undefined : Number(e.target.value)
                          )
                        }
                        className="text-xs h-8 bg-white border-stone-200"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 sm:p-4 bg-stone-900 text-white rounded-xl space-y-1.5">
            <div className="flex justify-between text-xs text-stone-300">
              <span>Subtotal</span>
              <span className="tabular">{formatCurrency(liveTotals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-stone-400">
              <span>Total Discount</span>
              <span className="tabular">− {formatCurrency(liveTotals.totalDiscount)}</span>
            </div>
            <div className="flex justify-between text-xs text-stone-400">
              <span>Total Tax</span>
              <span className="tabular">+ {formatCurrency(liveTotals.totalTax)}</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm font-bold text-emerald-400 pt-1.5 border-t border-stone-800">
              <span>Estimated Grand Total</span>
              <span className="tabular text-sm sm:text-base">{formatCurrency(liveTotals.grandTotal)}</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={submitting} className="text-xs border-stone-200 cursor-pointer">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold px-4 cursor-pointer" disabled={submitting}>
              {submitting ? 'Saving Draft...' : 'Create Draft'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}