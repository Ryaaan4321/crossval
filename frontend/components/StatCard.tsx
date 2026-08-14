'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';

interface StatCardProps {
  label: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  index: number;
}

export function StatCard({ label, value, subtitle, icon: Icon, index }: StatCardProps) {
  return (
    <motion.div
      custom={index}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Card className="border-stone-200/80 shadow-xs hover:shadow-md transition-all duration-300 bg-white group">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <p className="text-[10px] sm:text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
              {label}
            </p>
            <div className="w-7 h-7 rounded-lg bg-stone-100 flex items-center justify-center text-stone-600 group-hover:bg-stone-900 group-hover:text-white transition-colors">
              <Icon size={14} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 tabular-nums">
            {value}
          </p>
          <p className="text-[11px] sm:text-xs text-stone-500 mt-1 font-medium truncate">
            {subtitle}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}