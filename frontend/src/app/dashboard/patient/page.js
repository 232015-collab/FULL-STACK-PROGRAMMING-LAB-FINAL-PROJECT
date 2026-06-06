'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { MedicalTimeline } from '@/components/MedicalTimeline';
import { CalendarView } from '@/components/CalendarView';
import { MedicationTracker } from '@/components/MedicationTracker';
import {
  Heart, Calendar, Pill, Bell, User, Activity,
  Stethoscope, ClipboardList, AlertCircle, CheckCircle,
  Clock, Phone, Droplets, RefreshCw, History, FileText,
  HeartPulse, Download, ChevronDown, ChevronUp, Zap
} from 'lucide-react';
import { format } from 'date-fns';
import { downloadPrescriptionPDF } from '@/components/PrescriptionPDF';
import toast from 'react-hot-toast';

const TIME_SLOTS = [
  '09:00 AM - 09:30 AM', '09:30 AM - 10:00 AM',
  '10:00 AM - 10:30 AM', '10:30 AM - 11:00 AM',
  '11:00 AM - 11:30 AM', '11:30 AM - 12:00 PM',
  '02:00 PM - 02:30 PM', '02:30 PM - 03:00 PM',
  '03:00 PM - 03:30 PM', '03:30 PM - 04:00 PM',
  '04:00 PM - 04:30 PM', '04:30 PM - 05:00 PM',
];

function StatCard({ icon: Icon, title, value, color, desc }) {
  return (
    <Card className="glass-card border-border/50 hover:border-primary/30 transition-all duration-300 group">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">{title}</p>
            <p className="text-4xl font-extrabold text-foreground mt-1">{value}</p>
            {desc && <p className="text-xs text-muted-foreground mt-1.5">{desc}</p>}
          </div>
          <div className={`p-3 rounded-xl ${color} transition-transform duration-300 group-hover:scale-110`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TreatmentHistoryCard({ treatment, user, followUps = [] }) {
  const [expanded, setExpanded] = useState(false);
  const visits = treatment.visits || [];
  const prescriptions = treatment.prescriptions || [];
  const checkups = treatment.physicalCheckups || [];

  return (
    <div className="border border-border/50 rounded-xl overflow-hidden hover:border-primary/30 transition-colors">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/20 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${treatment.status === 'active' ? 'bg-emerald-500/10' : treatment.status === 'under-observation' ? 'bg-amber-500/10' : 'bg-muted'}`}>
            <HeartPulse className={`h-4 w-4 ${treatment.status === 'active' ? 'text-emerald-500' : treatment.status === 'under-observation' ? 'text-amber-500' : 'text-muted-foreground'}`} />
          </div>
          <div>
            <p className="font-bold text-sm">Dr. {treatment.doctor?.user?.name || 'Doctor'}</p>
            <p className="text-xs text-muted-foreground">
              {treatment.doctor?.specialization || 'General'} · {visits.length} visits · {prescriptions.length} prescriptions
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`badge badge-${treatment.status === 'active' ? 'confirmed' : treatment.status === 'under-observation' ? 'pending' : 'rejected'}`}>
            {treatment.status}
          </span>
          {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-border/40">
          {/* Diagnosis */}
          {treatment.diagnosis && (
            <div className="p-4 bg-primary/5 border-b border-border/40">
              <p className="text-xs font-bold uppercase text-primary mb-1">Diagnosis</p>
              <p className="text-sm">{treatment.diagnosis}</p>
              {treatment.treatmentPlan && <p className="text-xs text-muted-foreground mt-1">{treatment.treatmentPlan}</p>}
            </div>
          )}

          {/* Visit History */}
          {visits.length > 0 && (
            <div className="p-4 border-b border-border/40">
              <p className="text-xs font-bold uppercase text-muted-foreground mb-3 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" /> Consultation History ({visits.length})
              </p>
              <div className="space-y-2">
                {[...visits].reverse().map((v, i) => (
                  <div key={i} className="p-3 rounded-lg bg-muted/20 border border-border/30">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="font-semibold text-sm">{v.diagnosis || 'General Consultation'}</p>
                      <span className="text-xs text-muted-foreground shrink-0">{v.date ? format(new Date(v.date), 'MMM dd, yyyy') : ''}</span>
                    </div>
                    {v.notes && <p className="text-xs text-muted-foreground">{v.notes}</p>}
                    {v.nextFollowUpDate && (
                      <p className="text-xs text-amber-500 mt-1 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Follow-up: {format(new Date(v.nextFollowUpDate), 'MMM dd, yyyy')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prescriptions */}
          {prescriptions.length > 0 && (
            <div className="p-4 border-b border-border/40">
              <p className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400 mb-3 flex items-center gap-1.5">
                <Pill className="h-3.5 w-3.5" /> Prescriptions ({prescriptions.length})
              </p>
              <div className="space-y-2">
                {[...prescriptions].reverse().map((rx, i) => (
                  <div key={i} className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="font-bold text-sm text-emerald-700 dark:text-emerald-400">{rx.medicationName} — {rx.dosage}</p>
                      <p className="text-xs text-muted-foreground">{rx.frequency} · {rx.duration}</p>
                      {rx.instructions && <p className="text-xs text-muted-foreground mt-0.5">{rx.instructions}</p>}
                      {rx.appointment && typeof rx.appointment === 'object' && (
                        <p className="text-[10px] text-primary mt-1 font-medium bg-primary/5 border border-primary/20 px-2 py-0.5 rounded-full inline-block">
                          🔗 Linked Appt: {rx.appointment.reason ? rx.appointment.reason.substring(0, 20) : 'Consultation'}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1 h-7 rounded-lg border-primary/30 text-primary hover:bg-primary/10 shrink-0"
                      onClick={() => downloadPrescriptionPDF(
                        treatment.patient,
                        treatment.doctor || { user: { name: 'Doctor' } },
                        rx,
                        treatment.physicalCheckups?.[treatment.physicalCheckups.length - 1] || null
                      )}
                    >
                      <Download className="h-3 w-3" /> PDF
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Follow-up Outcomes */}
          {(() => {
            const treatmentFollowUps = followUps.filter(f => f.treatment === treatment._id || f.treatment?._id === treatment._id || (f.patient === treatment.patient?._id && f.doctor === treatment.doctor?._id));
            if (treatmentFollowUps.length === 0) return null;
            return (
              <div className="p-4 border-b border-border/40">
                <p className="text-xs font-bold uppercase text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5" /> Follow-up Outcomes ({treatmentFollowUps.length})
                </p>
                <div className="space-y-2">
                  {treatmentFollowUps.map((f, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="font-semibold text-sm">Follow-up on {f.followUpDate ? format(new Date(f.followUpDate), 'MMM dd, yyyy') : ''}</span>
                        <span className={`badge badge-${f.status === 'completed' ? 'confirmed' : f.status === 'scheduled' ? 'pending' : 'rejected'} text-[10px]`}>{f.status}</span>
                      </div>
                      {f.notes && <p className="text-xs text-muted-foreground">Purpose: {f.notes}</p>}
                      {f.outcome && <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Outcome: {f.outcome}</p>}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Latest Vitals */}
          {checkups.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-bold uppercase text-blue-600 dark:text-blue-400 mb-3 flex items-center gap-1.5">
                <HeartPulse className="h-3.5 w-3.5" /> Latest Vitals
              </p>
              {(() => {
                const c = checkups[checkups.length - 1];
                return (
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: 'Weight', val: `${c.weight}kg` },
                      { label: 'BP', val: c.bloodPressure },
                      { label: 'Temp', val: `${c.temperature}°C` },
                      { label: 'Pulse', val: `${c.pulse}bpm` },
                    ].map(({ label, val }) => (
                      <div key={label} className="p-2 rounded-lg bg-blue-500/5 border border-blue-500/20 text-center">
                        <p className="text-[10px] text-muted-foreground">{label}</p>
                        <p className="font-bold text-sm mt-0.5">{val}</p>
                      </div>
                    ))}
                  </div>
                );
              })()}
              {checkups[checkups.length - 1]?.symptoms && (
                <p className="text-xs text-muted-foreground mt-2">
                  Symptoms: {checkups[checkups.length - 1].symptoms}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Recorded: {checkups[checkups.length - 1]?.date ? format(new Date(checkups[checkups.length - 1].date), 'MMM dd, yyyy') : ''}
              </p>
            </div>
          )}

          {visits.length === 0 && prescriptions.length === 0 && checkups.length === 0 && (
            <div className="p-6 text-center text-muted-foreground text-sm">
              Treatment record created. No consultations or prescriptions yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function PatientDashboard() {
  const { user, profile, loading, apiUrl } = useAuth();
  const router = useRouter();

  const [appointments, setAppointments] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingData, setLoadingData] = useState(true);

  const [bookingForm, setBookingForm] = useState({ doctorId: '', date: '', timeSlot: TIME_SLOTS[0], reason: '' });
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingSubmit, setBookingSubmit] = useState(false);

  const prevUnread = useRef(0);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    else if (user && user.role !== 'patient') router.push(`/dashboard/${user.role}`);
  }, [user, loading, router]);

  const fetchDashboardData = useCallback(async (silent = false) => {
    if (!silent) setLoadingData(true);
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const [apptRes, treatRes, docRes, notifRes, followRes] = await Promise.all([
        fetch(`${apiUrl}/appointments?limit=200`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/treatments?limit=200`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/doctors?limit=200`),
        fetch(`${apiUrl}/notifications?limit=30`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/followups?limit=100`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const [apptData, treatData, docData, notifData, followData] = await Promise.all([
        apptRes.json(), treatRes.json(), docRes.json(), notifRes.json(), followRes.json()
      ]);

      if (apptData.success) setAppointments(apptData.data);
      if (treatData.success) setTreatments(treatData.data);
      if (followData?.success) setFollowUps(followData.data || []);
      if (docData.success) {
        setDoctors(docData.data);
        if (docData.data.length > 0 && !bookingForm.doctorId) {
          setBookingForm(prev => ({ ...prev, doctorId: docData.data[0]._id }));
        }
      }
      if (notifData.success) {
        const newNotifs = notifData.data || [];
        const newUnread = notifData.unreadCount || 0;
        setNotifications(newNotifs);
        setUnreadCount(newUnread);

        // Toast on new live notification
        if (newUnread > prevUnread.current && prevUnread.current > 0) {
          const newest = newNotifs.find(n => !n.isRead);
          if (newest) {
            toast.custom((t) => (
              <div className={`${t.visible ? 'animate-in' : 'animate-out'} flex items-center gap-3 p-4 rounded-xl bg-primary text-primary-foreground shadow-2xl max-w-sm cursor-pointer`}>
                <Bell className="h-5 w-5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{newest.title}</p>
                  <p className="text-xs opacity-80 truncate">{newest.message}</p>
                </div>
              </div>
            ), { duration: 5000 });
          }
        }
        prevUnread.current = newUnread;
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoadingData(false);
    }
  }, [apiUrl, bookingForm.doctorId]);

  // Initial fetch + live poll every 20s
  useEffect(() => {
    if (user && user.role === 'patient') {
      fetchDashboardData();
      const interval = setInterval(() => fetchDashboardData(true), 20000);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    setBookingError(''); setBookingSuccess(''); setBookingSubmit(true);
    const token = localStorage.getItem('token');

    if (!bookingForm.doctorId) { setBookingError('Please select a doctor.'); setBookingSubmit(false); return; }
    if (!bookingForm.date) { setBookingError('Please select a date.'); setBookingSubmit(false); return; }
    if (!bookingForm.reason.trim()) { setBookingError('Please provide a reason for your visit.'); setBookingSubmit(false); return; }

    try {
      const res = await fetch(`${apiUrl}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(bookingForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Appointment booked! Awaiting confirmation.');
        setBookingSuccess('Appointment booked successfully! Awaiting confirmation from the clinic.');
        setBookingForm({ doctorId: doctors[0]?._id || '', date: '', timeSlot: TIME_SLOTS[0], reason: '' });
        fetchDashboardData(true);
      } else {
        setBookingError(data.message || 'Failed to book appointment.');
      }
    } catch {
      setBookingError('Server connection error. Please try again.');
    } finally {
      setBookingSubmit(false);
    }
  };

  const markNotifRead = async (notifId) => {
    const token = localStorage.getItem('token');
    await fetch(`${apiUrl}/notifications/${notifId}/read`, {
      method: 'PUT', headers: { Authorization: `Bearer ${token}` }
    });
    setNotifications(prev => prev.map(n => n._id === notifId ? { ...n, isRead: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllNotifRead = async () => {
    const token = localStorage.getItem('token');
    await fetch(`${apiUrl}/notifications/read-all`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` } });
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
    toast.success('All notifications marked as read');
  };

  if (loading || loadingData || !user) {
    return (
      <div className="container max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
        <Skeleton className="h-16 w-64 rounded-xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  // Build timeline items
  const timelineItems = [];
  treatments.forEach(t => {
    (t.visits || []).forEach(v => timelineItems.push({
      id: v._id, title: `Consultation: ${v.diagnosis || 'General Visit'}`,
      date: v.date, description: v.notes || 'No notes recorded.',
      doctor: t.doctor?.user?.name, department: t.doctor?.specialization, status: 'completed',
    }));
    (t.prescriptions || []).forEach(rx => timelineItems.push({
      id: rx._id, title: `Prescribed: ${rx.medicationName}`,
      date: rx.startDate || t.createdAt,
      description: `${rx.dosage} — ${rx.frequency} for ${rx.duration}. ${rx.instructions || ''}`,
      doctor: t.doctor?.user?.name, status: 'completed',
    }));
  });
  appointments.forEach(apt => timelineItems.push({
    id: apt._id, title: `Appointment: ${apt.reason || 'Consultation'}`,
    date: apt.date, description: `Time slot: ${apt.timeSlot || 'N/A'}`,
    doctor: apt.doctor?.user?.name, department: apt.doctor?.specialization, status: apt.status,
  }));
  timelineItems.sort((a, b) => new Date(b.date) - new Date(a.date));

  const activeTreatment = treatments.find(t => t.status === 'active' || t.status === 'under-observation');
  const upcomingAppts = appointments.filter(a => new Date(a.date) >= new Date() && a.status !== 'rejected');
  const confirmedCount = appointments.filter(a => a.status === 'confirmed').length;
  const pendingCount = appointments.filter(a => a.status === 'pending').length;
  const activePrescriptions = treatments
    .filter(t => t.status === 'active' || t.status === 'under-observation')
    .flatMap(t => t.prescriptions || []);

  const notifColorMap = {
    appointment: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-600 dark:text-indigo-400',
    medication: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400',
    followup: 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400',
    treatment: 'bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400',
    system: 'bg-slate-500/10 border-slate-500/30 text-slate-600 dark:text-slate-400',
  };

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Welcome Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-xl">
              <Heart className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
              Hello, {user.name}
            </h1>
          </div>
          <p className="text-muted-foreground ml-[52px]">
            Welcome to your patient portal — {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/30 rounded-full animate-pulse">
              <Bell className="h-3 w-3" /> {unreadCount} new
            </span>
          )}
          <Button onClick={() => fetchDashboardData()} variant="outline" size="sm" className="gap-2 hidden sm:flex">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <StatCard icon={Calendar} title="Total Appointments" value={appointments.length} color="bg-blue-500/10 text-blue-500" desc="All time" />
        <StatCard icon={CheckCircle} title="Confirmed" value={confirmedCount} color="bg-emerald-500/10 text-emerald-500" desc="Upcoming" />
        <StatCard icon={Clock} title="Pending" value={pendingCount} color="bg-amber-500/10 text-amber-500" desc="Awaiting approval" />
        <StatCard icon={ClipboardList} title="Treatments" value={treatments.length} color="bg-purple-500/10 text-purple-500" desc={activeTreatment ? '1 active treatment' : 'No active treatment'} />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Medical Card */}
        <Card className="glass-card lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" /> Medical Card
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { icon: Droplets, label: 'Blood Group', val: profile?.bloodGroup || 'N/A', cls: 'text-rose-500' },
              { icon: User, label: 'Gender', val: profile?.gender || 'N/A', cls: 'text-blue-500' },
              { icon: Calendar, label: 'Date of Birth', val: profile?.dateOfBirth ? format(new Date(profile.dateOfBirth), 'MMM dd, yyyy') : 'N/A', cls: 'text-purple-500' },
              { icon: Phone, label: 'Phone', val: profile?.phone || 'N/A', cls: 'text-emerald-500' },
            ].map(({ icon: Icon, label, val, cls }) => (
              <div key={label} className="flex items-center justify-between py-2.5 border-b border-border/40 last:border-0">
                <div className="flex items-center gap-2.5 text-muted-foreground text-sm">
                  <Icon className={`h-4 w-4 ${cls}`} /> {label}
                </div>
                <span className="font-semibold text-sm text-foreground">{val}</span>
              </div>
            ))}
            <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <p className="text-xs uppercase tracking-wider font-bold text-primary mb-1">Assigned Practitioner</p>
              <p className="font-bold text-foreground">{profile?.assignedDoctor?.user?.name ? `Dr. ${profile.assignedDoctor.user.name}` : 'Not Assigned'}</p>
              {profile?.assignedDoctor && (
                <p className="text-sm text-muted-foreground mt-0.5">{profile.assignedDoctor.specialization}</p>
              )}
            </div>
            {activeTreatment && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                <div className="flex items-center gap-2 font-bold text-emerald-600 dark:text-emerald-400 text-sm mb-0.5">
                  <Activity className="h-4 w-4" /> Active Treatment
                </div>
                <p className="text-xs text-muted-foreground">
                  Under care of Dr. {activeTreatment.doctor?.user?.name} — {activeTreatment.status}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="book" className="w-full">
            <TabsList className="grid grid-cols-3 mb-5 h-11 rounded-xl">
              <TabsTrigger value="book" className="rounded-lg gap-1.5 text-sm"><Calendar className="h-4 w-4" /> Book</TabsTrigger>
              <TabsTrigger value="upcoming" className="rounded-lg gap-1.5 text-sm">
                <Clock className="h-4 w-4" /> Upcoming
                {upcomingAppts.length > 0 && (
                  <span className="ml-1 bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">{upcomingAppts.length}</span>
                )}
              </TabsTrigger>
              <TabsTrigger value="alerts" className="rounded-lg gap-1.5 text-sm">
                <Bell className="h-4 w-4" /> Alerts
                {unreadCount > 0 && (
                  <span className="ml-1 bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">{unreadCount}</span>
                )}
              </TabsTrigger>
            </TabsList>

            {/* ── Book Appointment ── */}
            <TabsContent value="book">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-primary" /> Schedule a Consultation
                  </CardTitle>
                  <CardDescription>Book an appointment with any available doctor</CardDescription>
                </CardHeader>
                <CardContent>
                  {bookingError && (
                    <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                      <AlertCircle className="h-4 w-4 shrink-0" /> {bookingError}
                    </div>
                  )}
                  {bookingSuccess && (
                    <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm">
                      <CheckCircle className="h-4 w-4 shrink-0" /> {bookingSuccess}
                    </div>
                  )}
                  <form onSubmit={handleBookAppointment} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="form-group">
                      <label className="form-label">Select Doctor *</label>
                      <select className="form-select" name="doctorId" value={bookingForm.doctorId}
                        onChange={e => setBookingForm({ ...bookingForm, doctorId: e.target.value })} required>
                        <option value="">— Choose a Doctor —</option>
                        {doctors.map(doc => (
                          <option key={doc._id} value={doc._id}>
                            Dr. {doc.user?.name} — {doc.specialization}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Preferred Date *</label>
                      <input className="form-input" type="date" name="date" value={bookingForm.date}
                        onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })}
                        min={new Date().toISOString().split('T')[0]} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Time Slot *</label>
                      <select className="form-select" name="timeSlot" value={bookingForm.timeSlot}
                        onChange={e => setBookingForm({ ...bookingForm, timeSlot: e.target.value })} required>
                        {TIME_SLOTS.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Reason for Visit *</label>
                      <input className="form-input" type="text" name="reason"
                        placeholder="E.g., Chest pain, routine checkup"
                        value={bookingForm.reason}
                        onChange={e => setBookingForm({ ...bookingForm, reason: e.target.value })} required />
                    </div>
                    <div className="sm:col-span-2">
                      <Button type="submit" className="w-full h-11 font-semibold text-base rounded-xl shadow-lg hover:shadow-primary/20" disabled={bookingSubmit}>
                        {bookingSubmit ? 'Submitting...' : 'Submit Booking Request'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── Upcoming Appointments ── */}
            <TabsContent value="upcoming">
              <div className="space-y-4">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-primary" /> Upcoming Appointments ({upcomingAppts.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {upcomingAppts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-36 text-muted-foreground">
                        <Calendar className="h-8 w-8 mb-2 opacity-40" />
                        <p className="text-sm font-semibold">No upcoming appointments</p>
                        <p className="text-xs mt-1">Book an appointment using the Book tab.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {upcomingAppts.map(apt => (
                          <div key={apt._id} className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/50 hover:bg-muted/50 transition-colors">
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-primary/10 rounded-lg mt-0.5">
                                <Stethoscope className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="font-semibold text-sm">Dr. {apt.doctor?.user?.name || 'To be assigned'}</p>
                                <p className="text-xs text-muted-foreground">{apt.reason}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  {format(new Date(apt.date), 'MMM dd, yyyy')} • {apt.timeSlot}
                                </p>
                              </div>
                            </div>
                            <span className={`badge badge-${apt.status}`}>{apt.status}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* ── Upcoming Follow-ups ── */}
                {(() => {
                  const upcomingFollowUps = followUps.filter(f =>
                    f.status === 'scheduled' && new Date(f.followUpDate) >= new Date()
                  ).sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate));
                  if (upcomingFollowUps.length === 0) return null;
                  return (
                    <Card className="glass-card border-amber-500/20">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                          <Activity className="h-5 w-5" /> Scheduled Follow-ups ({upcomingFollowUps.length})
                        </CardTitle>
                        <CardDescription>Your upcoming follow-up visits with your care team</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {upcomingFollowUps.map((f, idx) => (
                            <div key={f._id || idx} className="flex items-start justify-between p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 hover:bg-amber-500/10 transition-colors">
                              <div className="flex items-start gap-3">
                                <div className="p-2 bg-amber-500/10 rounded-lg mt-0.5">
                                  <HeartPulse className="h-4 w-4 text-amber-500" />
                                </div>
                                <div>
                                  <p className="font-semibold text-sm">
                                    {f.followUpDate ? format(new Date(f.followUpDate), 'EEEE, MMM dd, yyyy') : 'Date TBD'}
                                  </p>
                                  {f.notes && <p className="text-xs text-muted-foreground mt-0.5">{f.notes}</p>}
                                  {f.doctor?.user?.name && (
                                    <p className="text-xs text-primary mt-1">Dr. {f.doctor.user.name}</p>
                                  )}
                                </div>
                              </div>
                              <span className="badge badge-pending text-[10px] shrink-0">scheduled</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })()}
              </div>
            </TabsContent>

            {/* ── Alerts & Notifications ── */}
            <TabsContent value="alerts">
              <Card className="glass-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="h-5 w-5 text-primary" /> Notifications
                      {unreadCount > 0 && (
                        <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
                      )}
                    </CardTitle>
                    {unreadCount > 0 && (
                      <Button size="sm" variant="outline" className="text-xs rounded-lg" onClick={markAllNotifRead}>
                        <CheckCircle className="h-3 w-3 mr-1" /> Mark all read
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-36 text-muted-foreground">
                      <Bell className="h-8 w-8 mb-2 opacity-40" />
                      <p className="text-sm font-semibold">No notifications yet</p>
                      <p className="text-xs mt-1">Alerts from your care team will appear here.</p>
                    </div>
                  ) : (
                    notifications.map(notif => {
                      const cls = notifColorMap[notif.type] || notifColorMap.system;
                      return (
                        <div
                          key={notif._id}
                          className={`p-3.5 rounded-xl border cursor-pointer transition-all hover:scale-[1.01] ${cls} ${notif.isRead ? 'opacity-60' : 'opacity-100 shadow-sm'}`}
                          onClick={() => !notif.isRead && markNotifRead(notif._id)}
                        >
                          <div className="flex items-center justify-between mb-0.5">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider">{notif.type}</span>
                              {!notif.isRead && <span className="w-2 h-2 bg-current rounded-full animate-pulse" />}
                            </div>
                            <span className="text-[10px] text-muted-foreground">{new Date(notif.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm font-semibold">{notif.title}</p>
                          <p className="text-xs opacity-80 mt-0.5">{notif.message}</p>
                        </div>
                      );
                    })
                  )}

                  {/* Active treatment alert */}
                  {activeTreatment && (
                    <div className="mt-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                      <div className="flex items-center gap-2 font-bold text-emerald-600 dark:text-emerald-400 mb-1">
                        <Activity className="h-4 w-4" /> Active Treatment Status
                      </div>
                      <p className="text-sm text-foreground/80">
                        Under care of Dr. {activeTreatment.doctor?.user?.name} — Status: <strong>{activeTreatment.status}</strong>
                      </p>
                      {activeTreatment.diagnosis && (
                        <p className="text-xs text-muted-foreground mt-1">Diagnosis: {activeTreatment.diagnosis}</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Medication Tracker */}
      {activePrescriptions.length > 0 && (
        <MedicationTracker prescriptions={activePrescriptions} />
      )}

      {/* Patient History — Full Treatment Records */}
      {treatments.length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" /> My Medical History
            </CardTitle>
            <CardDescription>
              Complete treatment records — click any record to expand visits, prescriptions, and vitals
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {treatments.map(t => (
              <TreatmentHistoryCard key={t._id} treatment={t} user={user} followUps={followUps} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Calendar + Medical Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <CalendarView appointments={appointments} />
        <MedicalTimeline items={timelineItems} />
      </div>
    </div>
  );
}
