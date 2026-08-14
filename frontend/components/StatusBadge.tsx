'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2 } from 'lucide-react';
import type { DocumentStatus } from '@/lib/type';

export function StatusBadge({ status }: { status: DocumentStatus }) {
  if (status === 'finalized') {
    return (
      <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium gap-1.5 px-2.5 py-0.5 text-xs">
        <CheckCircle2 size={12} className="text-emerald-600" />
        Finalized
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="bg-amber-50 text-amber-700 border border-amber-200 font-medium gap-1.5 px-2.5 py-0.5 text-xs">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
      Draft
    </Badge>
  );
}