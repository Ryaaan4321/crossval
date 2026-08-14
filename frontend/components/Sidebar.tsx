'use client';

import React from 'react';
import { FileText, BarChart3, ChevronRight, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import type { UserSession } from '@/lib/auth';

interface SidebarContentProps {
  activeTab: string;
  onTabChange: (t: string) => void;
  user: UserSession | null;
  onLogout: () => void;
}

export function SidebarContent({
  activeTab,
  onTabChange,
  user,
  onLogout,
}: SidebarContentProps) {
  const items = [
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  const userEmail = user?.email || 'user@crossval.com';
  const userInitials = userEmail.split('@')[0].slice(0, 2).toUpperCase();

  return (
    <div className="flex flex-col h-full select-none bg-white">
      <div className="flex items-center gap-3 px-6 pt-7 pb-8">
        <div className="w-9 h-9 bg-stone-900 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-xs">
          C
        </div>
        <div>
          <span className="font-bold text-base tracking-tight text-stone-900 block leading-none">CrossVal</span>
          <span className="text-[11px] text-stone-400 font-medium">Pricing Studio</span>
        </div>
      </div>

      <nav className="px-3.5 flex-1 space-y-1">
        <p className="px-3 text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">
          Workspace
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold cursor-pointer transition-all duration-200 ${
                isActive
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              }`}
            >
              <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{item.label}</span>
              {isActive && <ChevronRight size={14} className="ml-auto text-stone-400" />}
            </button>
          );
        })}
      </nav>

      <div className="m-3.5 p-3 bg-stone-50 border border-stone-200/80 rounded-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar className="h-8 w-8 border border-stone-200">
            <AvatarFallback className="bg-gradient-to-br from-stone-800 to-stone-950 text-white text-xs font-semibold">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-stone-900 truncate leading-tight">{userEmail.split('@')[0]}</p>
            <p className="text-[11px] text-stone-500 truncate leading-tight">{userEmail}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          title="Sign out"
          className="text-stone-400 hover:text-stone-900 hover:bg-stone-200/60 p-1.5 rounded-lg cursor-pointer transition-colors"
        >
          <LogOut size={15} />
        </button>
      </div>
    </div>
  );
}

export function Sidebar(props: SidebarContentProps) {
  return (
    <aside className="hidden md:block fixed left-0 top-0 h-screen w-[250px] z-40 border-r border-stone-200">
      <SidebarContent {...props} />
    </aside>
  );
}