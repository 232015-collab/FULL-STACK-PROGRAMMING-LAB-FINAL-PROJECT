'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pill, Clock, Calendar, AlertCircle, CheckCircle2 } from 'lucide-react';

const frequencyColors = {
  'Once a day': 'bg-blue-500/10 text-blue-500 border-blue-500/30',
  'Twice a day': 'bg-purple-500/10 text-purple-500 border-purple-500/30',
  'Three times a day': 'bg-amber-500/10 text-amber-500 border-amber-500/30',
  'Every 8 hours': 'bg-rose-500/10 text-rose-500 border-rose-500/30',
  'As needed': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
};

export function MedicationTracker({ prescriptions = [] }) {
  if (prescriptions.length === 0) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Pill className="h-5 w-5 text-primary" />
            Active Medications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Pill className="h-8 w-8 mb-2 opacity-30" />
            <p className="text-sm">No active medications</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pill className="h-5 w-5 text-primary" />
          Active Medications
          <span className="ml-auto text-xs font-normal bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">
            {prescriptions.length} active
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {prescriptions.map((rx, idx) => {
          const freqColor = frequencyColors[rx.frequency] || 'bg-muted text-muted-foreground border-border';
          return (
            <div
              key={rx._id || idx}
              className="group p-4 rounded-xl bg-muted/20 border border-border/50 hover:bg-muted/40 hover:border-primary/20 transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg mt-0.5 group-hover:scale-110 transition-transform">
                    <Pill className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-foreground">{rx.medicationName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{rx.dosage}</p>
                  </div>
                </div>
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-1" />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full border font-medium ${freqColor}`}>
                  <Clock className="h-3 w-3" />
                  {rx.frequency}
                </span>
                {rx.duration && (
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-500 font-medium">
                    <Calendar className="h-3 w-3" />
                    {rx.duration}
                  </span>
                )}
              </div>

              {rx.instructions && (
                <div className="mt-2.5 flex items-start gap-1.5">
                  <AlertCircle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">{rx.instructions}</p>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default MedicationTracker;
