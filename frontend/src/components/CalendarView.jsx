'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';

export function CalendarView({ appointments = [], onDayClick }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const getAppointmentsForDay = (day) =>
    appointments.filter((apt) =>
      isSameDay(new Date(apt.date || apt.appointmentDate), day)
    );

  const renderHeader = () => (
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-xl font-bold text-foreground">
        {format(currentMonth, 'MMMM yyyy')}
      </h3>
      <div className="flex gap-2">
        <Button variant="outline" size="icon" onClick={prevMonth} className="h-8 w-8 rounded-full">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={() => setCurrentMonth(new Date())} className="h-8 w-8 rounded-full text-xs px-2 w-auto">
          Today
        </Button>
        <Button variant="outline" size="icon" onClick={nextMonth} className="h-8 w-8 rounded-full">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 mb-2">
        {days.map((day) => (
          <div key={day} className="text-center text-xs font-bold text-muted-foreground uppercase tracking-wider py-2">
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day;
        const dayAppts = getAppointmentsForDay(cloneDay);
        const isCurrentMonth = isSameMonth(cloneDay, monthStart);
        const isSelected = isSameDay(cloneDay, selectedDate);
        const isTodayDate = isToday(cloneDay);

        days.push(
          <div
            key={day}
            onClick={() => {
              setSelectedDate(cloneDay);
              if (onDayClick) onDayClick(cloneDay, dayAppts);
            }}
            className={`
              min-h-[80px] p-1.5 border border-border/30 cursor-pointer transition-all duration-200
              ${!isCurrentMonth ? 'opacity-30' : ''}
              ${isSelected ? 'bg-primary/15 border-primary/50 shadow-inner' : 'hover:bg-muted/40'}
              ${isTodayDate && !isSelected ? 'border-primary/30 bg-primary/5' : ''}
              rounded-lg
            `}
          >
            <div className={`
              text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full mb-1 transition-colors
              ${isTodayDate ? 'bg-primary text-primary-foreground' : 'text-foreground/80'}
            `}>
              {format(cloneDay, 'd')}
            </div>
            <div className="space-y-0.5">
              {dayAppts.slice(0, 2).map((apt, idx) => (
                <div
                  key={idx}
                  className="text-[10px] px-1.5 py-0.5 rounded-sm font-medium truncate bg-primary/20 text-primary leading-tight"
                >
                  {apt.patientName || apt.doctorName || apt.reason || 'Appointment'}
                </div>
              ))}
              {dayAppts.length > 2 && (
                <div className="text-[10px] text-muted-foreground font-medium pl-1">
                  +{dayAppts.length - 2} more
                </div>
              )}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day} className="grid grid-cols-7 gap-1">
          {days}
        </div>
      );
      days = [];
    }
    return <div className="space-y-1">{rows}</div>;
  };

  const selectedDayAppts = getAppointmentsForDay(selectedDate);

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Appointment Calendar
        </CardTitle>
      </CardHeader>
      <CardContent>
        {renderHeader()}
        {renderDays()}
        {renderCells()}
        {selectedDayAppts.length > 0 && (
          <div className="mt-6 border-t border-border/50 pt-4">
            <h4 className="font-semibold text-sm text-foreground mb-3">
              {format(selectedDate, 'MMMM d, yyyy')} — {selectedDayAppts.length} appointment{selectedDayAppts.length > 1 ? 's' : ''}
            </h4>
            <div className="space-y-2">
              {selectedDayAppts.map((apt, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/50">
                  <div>
                    <p className="font-semibold text-sm">{apt.patientName || apt.doctorName || 'Patient'}</p>
                    <p className="text-xs text-muted-foreground">{apt.reason || apt.specialization || 'Consultation'}</p>
                  </div>
                  <span className={`badge badge-${apt.status?.toLowerCase() || 'pending'}`}>
                    {apt.status || 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
