'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/DatePicker';
import { formatMoney, CurrencyCode, CURRENCIES } from '@/lib/currency';
import type { ISummaryReport } from '@/lib/type';

interface ReportViewProps {
  report: ISummaryReport | null;
  fromDate: string;
  toDate: string;
  onDateChange: (from: string, to: string) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
}

export function ReportView({
  report,
  fromDate,
  toDate,
  onDateChange,
  currency,
  onCurrencyChange,
}: ReportViewProps) {
  const [activePreset, setActivePreset] = useState('All Time');

  const summary = report || {
    documentCount: 0,
    totalGrandTotal: 0,
    totalTax: 0,
    totalDiscount: 0,
    from: fromDate,
    to: toDate,
  };

  const handlePreset = (preset: string) => {
    setActivePreset(preset);
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    if (preset === 'All Time') {
      onDateChange('2020-01-01', '2030-12-31');
    } else if (preset === 'This Month') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
      onDateChange(firstDay, todayStr);
    } else if (preset === 'Last 30 Days') {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      onDateChange(d.toISOString().split('T')[0], todayStr);
    } else if (preset === 'Year to Date') {
      const firstJan = `${today.getFullYear()}-01-01`;
      onDateChange(firstJan, todayStr);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-stone-900 tracking-tight">Financial Summary Report</h2>
          <p className="text-xs text-stone-500 mt-0.5">Aggregated metrics across registered invoices and quotes</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
            {CURRENCIES.map((c) => (
              <button
                key={c.code}
                onClick={() => onCurrencyChange(c.code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  currency === c.code ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                {c.code}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
            {['All Time', 'This Month', 'Last 30 Days', 'Year to Date'].map((p) => (
              <button
                key={p}
                onClick={() => handlePreset(p)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  activePreset === p ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Card className="border-stone-200/80 shadow-xs bg-white rounded-2xl overflow-hidden">
        <CardHeader className="pb-4 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <CardTitle className="text-sm font-semibold text-stone-900">Custom Date Window</CardTitle>

          <div className="flex flex-wrap items-center gap-3">
            <div className="w-40">
              <DatePicker
                label="From Date"
                value={fromDate}
                onChange={(d) => onDateChange(d, toDate)}
                align="left"
              />
            </div>
            <div className="w-40">
              <DatePicker
                label="To Date"
                value={toDate}
                onChange={(d) => onDateChange(fromDate, d)}
                align="right"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            {[
              { label: 'Total Documents', value: summary.documentCount.toString(), color: 'text-stone-900' },
              { label: 'Sum of Grand Totals', value: formatMoney(summary.totalGrandTotal, currency), color: 'text-emerald-700' },
              { label: 'Sum of Total Tax', value: formatMoney(summary.totalTax, currency), color: 'text-amber-700' },
              { label: 'Sum of Discounts', value: formatMoney(summary.totalDiscount, currency), color: 'text-stone-700' },
            ].map((item) => (
              <div key={item.label} className="p-4 rounded-xl bg-stone-50/60 border border-stone-100">
                <div className={`text-2xl font-bold tabular-nums tracking-tight ${item.color}`}>
                  {item.value}
                </div>
                <div className="text-[10.5px] font-semibold text-stone-400 uppercase tracking-wider mt-2">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}