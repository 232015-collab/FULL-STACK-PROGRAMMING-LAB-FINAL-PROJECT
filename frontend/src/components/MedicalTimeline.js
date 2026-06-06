'use client';

import React from 'react';
import { Calendar, Heart, FileText, Pill, HeartPulse, Stethoscope } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';

function getEventStyle(item) {
  const title = item.title?.toLowerCase() || '';
  const status = item.status?.toLowerCase() || '';
  
  if (title.includes('prescribed') || title.includes('rx:') || title.includes('medication')) {
    return { icon: Pill, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', line: 'bg-emerald-500/30' };
  }
  if (title.includes('consultation') || title.includes('diagnosis') || title.includes('visit')) {
    return { icon: FileText, color: 'bg-amber-500/10 text-amber-400 border-amber-500/30', line: 'bg-amber-500/30' };
  }
  if (title.includes('checkup') || title.includes('vital')) {
    return { icon: HeartPulse, color: 'bg-rose-500/10 text-rose-400 border-rose-500/30', line: 'bg-rose-500/30' };
  }
  return { icon: Calendar, color: 'bg-blue-500/10 text-blue-400 border-blue-500/30', line: 'bg-blue-500/30' };
}

function getStatusBadge(status) {
  if (!status) return null;
  const map = {
    confirmed: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
    completed: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    pending: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    rejected: 'bg-rose-500/20 text-rose-400 border border-rose-500/30',
  };
  return map[status.toLowerCase()] || 'bg-muted text-muted-foreground border border-border';
}

export function MedicalTimeline({ items = [] }) {
  if (items.length === 0) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-primary" />
            Medical Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <HeartPulse className="h-10 w-10 mb-3 opacity-30" />
            <p className="font-semibold">No records yet</p>
            <p className="text-sm mt-1">Your health history will appear here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const sorted = [...items].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Stethoscope className="h-5 w-5 text-primary" />
          Medical Timeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border/50" />
          <ul className="space-y-6">
            {sorted.map((item, idx) => {
              const { icon: Icon, color } = getEventStyle(item);
              const badgeClass = getStatusBadge(item.status);
              const dateObj = item.date ? new Date(item.date) : null;
              return (
                <li key={item.id || idx} className="relative flex gap-4 pl-2">
                  <div className={`relative z-10 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border ${color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0 pb-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{item.title}</p>
                        {item.status && (
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide mt-1 ${badgeClass}`}>
                            {item.status}
                          </span>
                        )}
                      </div>
                      {dateObj && !isNaN(dateObj) && (
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {format(dateObj, 'MMM d, yyyy')}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed bg-muted/30 p-2 rounded-lg border border-border/30">
                        {item.description}
                      </p>
                    )}
                    {(item.doctor || item.department) && (
                      <p className="text-[11px] text-muted-foreground mt-1.5 font-medium">
                        {item.doctor && `Dr. ${item.doctor}`}{item.doctor && item.department && ' · '}{item.department}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

export default MedicalTimeline;
