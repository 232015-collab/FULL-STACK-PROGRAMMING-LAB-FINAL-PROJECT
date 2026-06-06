'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarView } from '@/components/CalendarView';
import { downloadPrescriptionPDF } from '@/components/PrescriptionPDF';
import {
  Stethoscope, Users, Calendar, ClipboardList, Activity,
  CheckCircle, Clock, XCircle, Plus, RefreshCw, Pill,
  HeartPulse, AlertCircle, ChevronDown, ChevronUp, Download,
  History, FileText, Bell, Eye, Search, Thermometer, Weight, Zap
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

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

// ── Patient History Expanded Panel ──────────────────────────────────────────
function PatientHistoryPanel({ treatment, user, profile, apiUrl }) {
  const [activeSection, setActiveSection] = useState('overview');

  const visits = treatment?.visits || [];
  const prescriptions = treatment?.prescriptions || [];
  const checkups = treatment?.physicalCheckups || [];

  return (
    <div className="mt-4 border border-primary/20 rounded-xl overflow-hidden">
      <div className="flex bg-primary/5 border-b border-primary/20">
        {[
          { id: 'overview', label: 'Overview', icon: Eye },
          { id: 'visits', label: `Visits (${visits.length})`, icon: FileText },
          { id: 'prescriptions', label: `Rx (${prescriptions.length})`, icon: Pill },
          { id: 'checkups', label: `Vitals (${checkups.length})`, icon: HeartPulse },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-colors ${
              activeSection === id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      <div className="p-4 max-h-64 overflow-y-auto">
        {/* Overview */}
        {activeSection === 'overview' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-muted/30 border border-border/40">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="font-bold capitalize text-sm mt-0.5">{treatment.status}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 border border-border/40">
                <p className="text-xs text-muted-foreground">Since</p>
                <p className="font-bold text-sm mt-0.5">{format(new Date(treatment.createdAt), 'MMM dd, yyyy')}</p>
              </div>
            </div>
            {treatment.diagnosis && (
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-xs font-bold uppercase text-primary mb-1">Latest Diagnosis</p>
                <p className="text-sm">{treatment.diagnosis}</p>
              </div>
            )}
            {treatment.treatmentPlan && (
              <div className="p-3 rounded-lg bg-muted/20 border border-border/40">
                <p className="text-xs font-bold uppercase text-muted-foreground mb-1">Treatment Plan</p>
                <p className="text-sm text-muted-foreground">{treatment.treatmentPlan}</p>
              </div>
            )}
          </div>
        )}

        {/* Consultation Visits */}
        {activeSection === 'visits' && (
          <div className="space-y-2">
            {visits.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No consultation visits recorded.</p>
            ) : [...visits].reverse().map((v, i) => (
              <div key={i} className="p-3 rounded-lg bg-muted/20 border border-border/40">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-primary uppercase">Visit {visits.length - i}</span>
                  <span className="text-xs text-muted-foreground">{v.date ? format(new Date(v.date), 'MMM dd, yyyy') : 'N/A'}</span>
                </div>
                <p className="font-semibold text-sm">{v.diagnosis || 'General Consultation'}</p>
                {v.notes && <p className="text-xs text-muted-foreground mt-0.5">{v.notes}</p>}
                {v.nextFollowUpDate && (
                  <p className="text-xs text-amber-500 mt-1">Follow-up: {format(new Date(v.nextFollowUpDate), 'MMM dd, yyyy')}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Prescriptions */}
        {activeSection === 'prescriptions' && (
          <div className="space-y-2">
            {prescriptions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No prescriptions issued.</p>
            ) : [...prescriptions].reverse().map((rx, i) => (
              <div key={i} className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-emerald-700 dark:text-emerald-400">{rx.medicationName} — {rx.dosage}</p>
                  <p className="text-xs text-muted-foreground">{rx.frequency} · {rx.duration}</p>
                  {rx.instructions && <p className="text-xs text-muted-foreground mt-0.5">{rx.instructions}</p>}
                  <p className="text-xs text-muted-foreground mt-0.5">{rx.date ? format(new Date(rx.date), 'MMM dd, yyyy') : ''}</p>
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
                    treatment.doctor || { user: { name: user.name }, specialization: profile?.specialization },
                    rx,
                    treatment.physicalCheckups?.[treatment.physicalCheckups.length - 1] || null
                  )}
                >
                  <Download className="h-3 w-3" /> PDF
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Checkups / Vitals */}
        {activeSection === 'checkups' && (
          <div className="space-y-2">
            {checkups.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No vital readings recorded.</p>
            ) : [...checkups].reverse().map((c, i) => (
              <div key={i} className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                <p className="text-xs text-muted-foreground mb-2">{c.date ? format(new Date(c.date), 'MMM dd, yyyy HH:mm') : ''}</p>
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-xs"><span className="text-muted-foreground">Weight:</span> <strong>{c.weight}kg</strong></span>
                  <span className="text-xs"><span className="text-muted-foreground">BP:</span> <strong>{c.bloodPressure}</strong></span>
                  <span className="text-xs"><span className="text-muted-foreground">Temp:</span> <strong>{c.temperature}°C</strong></span>
                  <span className="text-xs"><span className="text-muted-foreground">Pulse:</span> <strong>{c.pulse}bpm</strong></span>
                </div>
                {c.symptoms && <p className="text-xs text-muted-foreground mt-1.5">Symptoms: {c.symptoms}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DoctorDashboard() {
  const { user, profile, loading, apiUrl } = useAuth();
  const router = useRouter();

  const [appointments, setAppointments] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [completingFollowUp, setCompletingFollowUp] = useState(null);
  const [newFollowUpForm, setNewFollowUpForm] = useState({ patientId: '', date: '', notes: '' });
  const [loadingData, setLoadingData] = useState(true);
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [showPatientHistory, setShowPatientHistory] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [notifCount, setNotifCount] = useState(0);

  const [checkupForm, setCheckupForm] = useState({ weight: '', bloodPressure: '', temperature: '', pulse: '', symptoms: '' });
  const [visitForm, setVisitForm] = useState({ diagnosis: '', notes: '', nextFollowUpDate: '', status: '' });
  const [prescriptionForm, setPrescriptionForm] = useState({ medicationName: '', dosage: '', frequency: 'Once a day', duration: '', instructions: '', appointmentId: '' });
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeFormTab, setActiveFormTab] = useState('visit');

  // Add Appointment form (doctor-initiated)
  const TIME_SLOTS = [
    '08:00 AM - 08:30 AM', '08:30 AM - 09:00 AM',
    '09:00 AM - 09:30 AM', '09:30 AM - 10:00 AM',
    '10:00 AM - 10:30 AM', '10:30 AM - 11:00 AM',
    '11:00 AM - 11:30 AM', '11:30 AM - 12:00 PM',
    '12:00 PM - 12:30 PM', '01:00 PM - 01:30 PM',
    '01:30 PM - 02:00 PM', '02:00 PM - 02:30 PM',
    '02:30 PM - 03:00 PM', '03:00 PM - 03:30 PM',
    '03:30 PM - 04:00 PM', '04:00 PM - 04:30 PM',
    '04:30 PM - 05:00 PM',
  ];
  const [apptForm, setApptForm] = useState({ patientId: '', date: '', timeSlot: '09:00 AM - 09:30 AM', reason: '', symptoms: '' });
  const [apptError, setApptError] = useState('');
  const [apptSuccess, setApptSuccess] = useState('');
  const [apptSubmitting, setApptSubmitting] = useState(false);
  const [showAddAppt, setShowAddAppt] = useState(false);

  const prevNotifCount = useRef(0);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    else if (user && user.role !== 'doctor') router.push(`/dashboard/${user.role}`);
  }, [user, loading, router]);

  const fetchDoctorData = useCallback(async () => {
    setLoadingData(true);
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const [apptRes, treatRes, notifRes, followRes, patientRes] = await Promise.all([
        fetch(`${apiUrl}/appointments?limit=200`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/treatments?limit=200`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/notifications?limit=1`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/followups?limit=200`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/patients?limit=1000`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const [apptData, treatData, notifData, followData, patientData] = await Promise.all([
        apptRes.json(), treatRes.json(), notifRes.json(), followRes.json(), patientRes.json()
      ]);
      if (apptData.success) setAppointments(apptData.data);
      if (treatData.success) {
        setTreatments(treatData.data);
        // Refresh selected treatment with fresh data
        if (selectedTreatment) {
          const fresh = treatData.data.find(t => t._id === selectedTreatment._id);
          if (fresh) setSelectedTreatment(fresh);
        }
      }
      if (patientData.success) {
        setPatients(patientData.data || []);
      }
      if (followData.success) setFollowUps(followData.data || []);
      // Live notification count
      if (notifData.success) {
        const newCount = notifData.unreadCount || 0;
        if (newCount > prevNotifCount.current && prevNotifCount.current > 0) {
          toast.custom((t) => (
            <div className={`${t.visible ? 'animate-in' : 'animate-out'} flex items-center gap-3 p-4 rounded-xl bg-primary text-primary-foreground shadow-2xl max-w-sm`}>
              <Bell className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold text-sm">New Notification</p>
                <p className="text-xs opacity-80">You have {newCount} unread alert(s)</p>
              </div>
            </div>
          ), { duration: 4000 });
        }
        prevNotifCount.current = newCount;
        setNotifCount(newCount);
      }
    } catch (err) {
      console.error('Error fetching doctor data:', err);
    } finally {
      setLoadingData(false);
    }
  }, [apiUrl, selectedTreatment]);

  const handleCompleteFollowUp = async (followUpId, outcome) => {
    const token = localStorage.getItem('token');
    setActionError(''); setActionSuccess(''); setSubmitting(true);
    try {
      const res = await fetch(`${apiUrl}/followups/${followUpId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'completed', outcome }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Follow-up marked as completed!');
        setCompletingFollowUp(null);
        setFollowUpNotes('');
        fetchDoctorData();
      } else {
        setActionError(data.message || 'Failed to update follow-up.');
      }
    } catch {
      setActionError('Server error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMissFollowUp = async (followUpId) => {
    const token = localStorage.getItem('token');
    setActionError(''); setActionSuccess(''); setSubmitting(true);
    try {
      const res = await fetch(`${apiUrl}/followups/${followUpId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'missed' }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Follow-up marked as missed.');
        fetchDoctorData();
      } else {
        setActionError(data.message || 'Failed to update follow-up.');
      }
    } catch {
      setActionError('Server error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateFollowUp = async (e) => {
    e.preventDefault();
    if (!newFollowUpForm.patientId || !newFollowUpForm.date) {
      toast.error('Patient and Date are required');
      return;
    }
    const token = localStorage.getItem('token');
    setActionError(''); setActionSuccess(''); setSubmitting(true);
    try {
      const res = await fetch(`${apiUrl}/followups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          patientId: newFollowUpForm.patientId,
          followUpDate: newFollowUpForm.date,
          notes: newFollowUpForm.notes,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Follow-up scheduled successfully!');
        setNewFollowUpForm({ patientId: '', date: '', notes: '' });
        fetchDoctorData();
      } else {
        setActionError(data.message || 'Failed to schedule follow-up.');
      }
    } catch {
      setActionError('Server error.');
    } finally {
      setSubmitting(false);
    }
  };

  // Initial fetch + live polling every 20s
  useEffect(() => {
    if (user && user.role === 'doctor') {
      fetchDoctorData();
      const interval = setInterval(fetchDoctorData, 20000);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleApptAction = async (apptId, status) => {
    const token = localStorage.getItem('token');
    setActionError(''); setActionSuccess(''); setSubmitting(true);
    try {
      const res = await fetch(`${apiUrl}/appointments/${apptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        setActionSuccess(`Appointment ${status} successfully!`);
        toast.success(`Appointment ${status}!`);
        fetchDoctorData();
      } else setActionError(data.message || 'Failed to update appointment.');
    } catch { setActionError('Server error.'); }
    finally { setSubmitting(false); }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    setApptError(''); setApptSuccess(''); setApptSubmitting(true);
    const token = localStorage.getItem('token');
    if (!apptForm.patientId) { setApptError('Please select a patient.'); setApptSubmitting(false); return; }
    if (!apptForm.date) { setApptError('Please select a date.'); setApptSubmitting(false); return; }
    if (!apptForm.reason.trim()) { setApptError('Please provide a reason.'); setApptSubmitting(false); return; }
    try {
      const res = await fetch(`${apiUrl}/appointments/doctor-create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(apptForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Appointment created successfully!');
        setApptSuccess('Appointment created. Patient has been notified.');
        setApptForm({ patientId: '', date: '', timeSlot: '09:00 AM - 09:30 AM', reason: '', symptoms: '' });
        setShowAddAppt(false);
        fetchDoctorData();
      } else {
        setApptError(data.message || 'Failed to create appointment.');
      }
    } catch (err) {
      setApptError(err?.message || 'Server connection error.');
    } finally {
      setApptSubmitting(false);
    }
  };

  const submitTreatmentForm = async (type) => {
    if (!selectedTreatment) return;
    const token = localStorage.getItem('token');
    setActionError(''); setActionSuccess(''); setSubmitting(true);

    const endpointMap = {
      checkup: `${apiUrl}/treatments/${selectedTreatment._id}/checkup`,
      visit: `${apiUrl}/treatments/${selectedTreatment._id}/visit`,
      prescription: `${apiUrl}/treatments/${selectedTreatment._id}/prescription`,
    };

    const bodyMap = {
      checkup: { weight: checkupForm.weight, bloodPressure: checkupForm.bloodPressure, temperature: checkupForm.temperature, pulse: checkupForm.pulse, symptoms: checkupForm.symptoms },
      visit: { diagnosis: visitForm.diagnosis, notes: visitForm.notes, nextFollowUpDate: visitForm.nextFollowUpDate || null, status: visitForm.status || undefined },
      prescription: { medicationName: prescriptionForm.medicationName, dosage: prescriptionForm.dosage, frequency: prescriptionForm.frequency, duration: prescriptionForm.duration, instructions: prescriptionForm.instructions, appointmentId: prescriptionForm.appointmentId || undefined },
    };

    if (type === 'checkup' && (!checkupForm.weight || !checkupForm.bloodPressure || !checkupForm.temperature || !checkupForm.pulse || !checkupForm.symptoms)) {
      setActionError('All checkup fields are required.'); setSubmitting(false); return;
    }
    if (type === 'visit' && !visitForm.diagnosis) {
      setActionError('Diagnosis is required to log a visit.'); setSubmitting(false); return;
    }
    if (type === 'prescription' && (!prescriptionForm.medicationName || !prescriptionForm.dosage || !prescriptionForm.duration)) {
      setActionError('Medication name, dosage, and duration are required.'); setSubmitting(false); return;
    }

    try {
      const res = await fetch(endpointMap[type], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(bodyMap[type]),
      });
      const data = await res.json();
      if (data.success) {
        const labels = { checkup: 'Checkup vitals', visit: 'Consultation visit', prescription: 'Prescription' };
        setActionSuccess(`${labels[type]} logged successfully!`);
        toast.success(`${labels[type]} saved!`);
        if (type === 'checkup') setCheckupForm({ weight: '', bloodPressure: '', temperature: '', pulse: '', symptoms: '' });
        else if (type === 'visit') setVisitForm({ diagnosis: '', notes: '', nextFollowUpDate: '', status: '' });
        else setPrescriptionForm({ medicationName: '', dosage: '', frequency: 'Once a day', duration: '', instructions: '', appointmentId: '' });
        fetchDoctorData();
      } else setActionError(data.message || 'Failed to log data.');
    } catch (err) { setActionError(err?.message || 'Server connection error.'); }
    finally { setSubmitting(false); }
  };

  if (loading || loadingData || !user) {
    return (
      <div className="container max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
        <Skeleton className="h-16 w-80 rounded-xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const pendingAppts = appointments.filter(a => a.status === 'pending');
  const confirmedAppts = appointments.filter(a => a.status === 'confirmed');
  const activePatients = treatments.filter(t => t.status === 'active' || t.status === 'under-observation');
  const todayAppts = appointments.filter(a => {
    const d = new Date(a.date);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  // Consultation history: all visits from all treatments, newest first
  const allConsultations = [];
  treatments.forEach(t => {
    (t.visits || []).forEach(v => {
      allConsultations.push({ ...v, patientName: t.patient?.user?.name || 'Patient', treatment: t });
    });
  });
  allConsultations.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Filtered consultation history
  const filteredConsultations = historySearch
    ? allConsultations.filter(c =>
        c.patientName.toLowerCase().includes(historySearch.toLowerCase()) ||
        (c.diagnosis || '').toLowerCase().includes(historySearch.toLowerCase()) ||
        (c.notes || '').toLowerCase().includes(historySearch.toLowerCase())
      )
    : allConsultations;

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-xl">
              <Stethoscope className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Dr. {user.name}</h1>
          </div>
          <p className="text-muted-foreground ml-[52px]">
            {profile?.specialization || 'General Practice'} — {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {notifCount > 0 && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/30 rounded-full animate-pulse">
              <Bell className="h-3 w-3" /> {notifCount} new
            </span>
          )}
          <Button onClick={fetchDoctorData} variant="outline" size="sm" className="gap-2 hidden sm:flex">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <StatCard icon={Calendar} title="Today's Appts" value={todayAppts.length} color="bg-blue-500/10 text-blue-500" desc="Scheduled today" />
        <StatCard icon={Clock} title="Pending Review" value={pendingAppts.length} color="bg-amber-500/10 text-amber-500" desc="Awaiting action" />
        <StatCard icon={Users} title="Active Patients" value={activePatients.length} color="bg-purple-500/10 text-purple-500" desc="Under active care" />
        <StatCard icon={ClipboardList} title="Total Cases" value={treatments.length} color="bg-emerald-500/10 text-emerald-500" desc="All treatments" />
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="appointments" className="w-full">
        <TabsList className="grid grid-cols-5 h-11 rounded-xl mb-6">
          <TabsTrigger value="appointments" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <Calendar className="h-4 w-4" /> Appointments
            {pendingAppts.length > 0 && (
              <span className="ml-1 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {pendingAppts.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="patients" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <Users className="h-4 w-4" /> Patients
          </TabsTrigger>
          <TabsTrigger value="followups" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <Activity className="h-4 w-4" /> Follow-ups
            {followUps.filter(f => f.status === 'scheduled').length > 0 && (
              <span className="ml-1 bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {followUps.filter(f => f.status === 'scheduled').length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <History className="h-4 w-4" /> History
          </TabsTrigger>
          <TabsTrigger value="calendar" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <Activity className="h-4 w-4" /> Calendar
          </TabsTrigger>
        </TabsList>

        {/* ── Appointments Tab ─────────────────────────────────────────────── */}
        <TabsContent value="appointments" className="space-y-5">
          {actionError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" /> {actionError}
            </div>
          )}
          {actionSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm">
              <CheckCircle className="h-4 w-4 shrink-0" /> {actionSuccess}
            </div>
          )}

          {/* Pending */}
          {pendingAppts.length > 0 && (
            <Card className="glass-card border-amber-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-500">
                  <Clock className="h-5 w-5" /> Pending Approval ({pendingAppts.length})
                </CardTitle>
                <CardDescription>Review and confirm or reject patient appointment requests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {pendingAppts.map(apt => (
                  <div key={apt._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 gap-3">
                    <div>
                      <p className="font-bold">{apt.patient?.user?.name || 'Patient'}</p>
                      <p className="text-sm text-muted-foreground">{apt.reason}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {format(new Date(apt.date), 'MMM dd, yyyy')} • {apt.timeSlot}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                        onClick={() => handleApptAction(apt._id, 'confirmed')} disabled={submitting}>
                        <CheckCircle className="h-3.5 w-3.5" /> Confirm
                      </Button>
                      <Button size="sm" variant="outline" className="gap-1.5 border-destructive/50 text-destructive hover:bg-destructive/10 rounded-lg"
                        onClick={() => handleApptAction(apt._id, 'rejected')} disabled={submitting}>
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* All Appointments */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-500" /> All Appointments ({appointments.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {appointments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">No appointments yet.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border/50">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                      <tr>
                        {['Patient', 'Reason', 'Date & Time', 'Status'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {appointments.map(apt => (
                        <tr key={apt._id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 font-semibold">{apt.patient?.user?.name || '—'}</td>
                          <td className="px-4 py-3 text-muted-foreground max-w-[180px] truncate">{apt.reason}</td>
                          <td className="px-4 py-3 text-muted-foreground text-xs">{format(new Date(apt.date), 'MMM dd, yyyy')} • {apt.timeSlot}</td>
                          <td className="px-4 py-3"><span className={`badge badge-${apt.status}`}>{apt.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ── Schedule New Appointment (Doctor-initiated) ───────────────── */}
          <Card className="glass-card">
            <CardHeader
              className="flex flex-row items-center justify-between cursor-pointer select-none"
              onClick={() => { setShowAddAppt(v => !v); setApptError(''); setApptSuccess(''); }}
            >
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" /> Schedule New Appointment
                </CardTitle>
                <CardDescription>Directly book a confirmed appointment for one of your patients</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="gap-1.5 pointer-events-none">
                {showAddAppt ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                {showAddAppt ? 'Close' : 'Open'}
              </Button>
            </CardHeader>
            {showAddAppt && (
              <CardContent>
                {apptError && (
                  <div className="flex items-center gap-2 p-3 mb-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {apptError}
                  </div>
                )}
                {apptSuccess && (
                  <div className="flex items-center gap-2 p-3 mb-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm">
                    <CheckCircle className="h-4 w-4 shrink-0" /> {apptSuccess}
                  </div>
                )}
                <form onSubmit={handleCreateAppointment} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Patient */}
                  <div className="form-group !mb-0">
                    <label className="form-label">Patient *</label>
                    <select
                      className="form-select"
                      value={apptForm.patientId}
                      onChange={e => setApptForm(f => ({ ...f, patientId: e.target.value }))}
                      required
                    >
                      <option value="">— Select Patient —</option>
                      {patients.map(p => (
                        <option key={p._id} value={p._id}>
                          {p.user?.name || 'Unknown Patient'} (DOB: {p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : 'N/A'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date */}
                  <div className="form-group !mb-0">
                    <label className="form-label">Date *</label>
                    <input
                      className="form-input"
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={apptForm.date}
                      onChange={e => setApptForm(f => ({ ...f, date: e.target.value }))}
                      required
                    />
                  </div>

                  {/* Time Slot */}
                  <div className="form-group !mb-0">
                    <label className="form-label">Time Slot *</label>
                    <select
                      className="form-select"
                      value={apptForm.timeSlot}
                      onChange={e => setApptForm(f => ({ ...f, timeSlot: e.target.value }))}
                    >
                      {TIME_SLOTS.map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>

                  {/* Reason */}
                  <div className="form-group !mb-0">
                    <label className="form-label">Reason / Chief Complaint *</label>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="e.g. Hypertension follow-up"
                      value={apptForm.reason}
                      onChange={e => setApptForm(f => ({ ...f, reason: e.target.value }))}
                      required
                    />
                  </div>

                  {/* Additional Symptoms */}
                  <div className="form-group !mb-0 sm:col-span-2">
                    <label className="form-label">Additional Symptoms / Notes (optional)</label>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="Any extra details for this appointment..."
                      value={apptForm.symptoms}
                      onChange={e => setApptForm(f => ({ ...f, symptoms: e.target.value }))}
                    />
                  </div>

                  {/* Actions */}
                  <div className="sm:col-span-2 flex justify-end gap-3 pt-5 mt-3 border-t border-border/40">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => { setShowAddAppt(false); setApptError(''); setApptSuccess(''); }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="rounded-xl min-w-[190px] gap-2" disabled={apptSubmitting}>
                      <Calendar className="h-4 w-4" />
                      {apptSubmitting ? 'Scheduling…' : 'Create Appointment'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            )}
          </Card>
        </TabsContent>

        {/* ── Patients / Treatment Tab ────────────────────────────────────── */}
        <TabsContent value="patients" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Patient list */}
            <Card className="glass-card lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" /> Patient Cases
                </CardTitle>
                <CardDescription>Select a patient to manage treatment & view history</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {treatments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No patient cases yet.</p>
                    <p className="text-xs mt-1">Patient cases are created when appointments are confirmed.</p>
                  </div>
                ) : treatments.map(t => (
                  <button
                    key={t._id}
                    onClick={() => {
                      setSelectedTreatment(t);
                      setShowPatientHistory(false);
                      setActionError('');
                      setActionSuccess('');
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between gap-3
                      ${selectedTreatment?._id === t._id
                        ? 'bg-primary/10 border-primary/40 shadow-sm'
                        : 'bg-muted/20 border-border/40 hover:bg-muted/40'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${t.status === 'active' ? 'bg-emerald-500/10' : t.status === 'under-observation' ? 'bg-amber-500/10' : 'bg-muted'}`}>
                        <HeartPulse className={`h-4 w-4 ${t.status === 'active' ? 'text-emerald-500' : t.status === 'under-observation' ? 'text-amber-500' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{t.patient?.user?.name || 'Patient'}</p>
                        <p className="text-xs text-muted-foreground capitalize">{t.status} · {(t.visits?.length || 0)} visits · {(t.prescriptions?.length || 0)} Rx</p>
                      </div>
                    </div>
                    {selectedTreatment?._id === t._id ? <ChevronUp className="h-4 w-4 text-primary shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Treatment management panel */}
            <div className="lg:col-span-3 space-y-4">
              {!selectedTreatment ? (
                <Card className="glass-card h-full flex items-center justify-center">
                  <CardContent className="flex flex-col items-center text-muted-foreground p-12">
                    <ClipboardList className="h-12 w-12 mb-4 opacity-30" />
                    <p className="font-semibold">Select a patient</p>
                    <p className="text-sm mt-1">Choose a patient from the list to manage their treatment</p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="glass-card">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{selectedTreatment.patient?.user?.name || 'Patient'}</CardTitle>
                        <CardDescription className="flex gap-2 items-center mt-1">
                          <span className={`badge badge-${selectedTreatment.status === 'active' ? 'confirmed' : 'pending'}`}>
                            {selectedTreatment.status}
                          </span>
                          <span>Updated {format(new Date(selectedTreatment.updatedAt), 'MMM dd, yyyy')}</span>
                        </CardDescription>
                      </div>
                      <Button
                        size="sm"
                        variant={showPatientHistory ? 'default' : 'outline'}
                        className="gap-2 rounded-xl"
                        onClick={() => setShowPatientHistory(!showPatientHistory)}
                      >
                        <Eye className="h-4 w-4" />
                        {showPatientHistory ? 'Hide' : 'View'} History
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {actionError && (
                      <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4 shrink-0" /> {actionError}
                      </div>
                    )}
                    {actionSuccess && (
                      <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm">
                        <CheckCircle className="h-4 w-4 shrink-0" /> {actionSuccess}
                      </div>
                    )}

                    {/* ── Patient History Panel ── */}
                    {showPatientHistory && (
                      <PatientHistoryPanel
                        treatment={selectedTreatment}
                        user={user}
                        profile={profile}
                        apiUrl={apiUrl}
                      />
                    )}

                    {/* ── Forms ── */}
                    {!showPatientHistory && (
                      <div className="mt-2">
                        {/* Form Tab Buttons */}
                        <div className="flex rounded-xl overflow-hidden border border-border/50 mb-4">
                          {[
                            { id: 'visit', label: 'Consultation', icon: FileText },
                            { id: 'prescription', label: 'Prescription', icon: Pill },
                            { id: 'checkup', label: 'Vitals', icon: HeartPulse },
                          ].map(({ id, label, icon: Icon }) => (
                            <button
                              key={id}
                              onClick={() => setActiveFormTab(id)}
                              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-colors ${
                                activeFormTab === id
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" /> {label}
                            </button>
                          ))}
                        </div>

                        {/* Consultation Form */}
                        {activeFormTab === 'visit' && (
                          <div className="space-y-3">
                            {[
                              { label: 'Diagnosis *', key: 'diagnosis', placeholder: 'E.g., Hypertension Stage 2' },
                              { label: 'Clinical Notes', key: 'notes', placeholder: 'Observations and treatment plan...' },
                            ].map(({ label, key, placeholder }) => (
                              <div key={key} className="form-group !mb-0">
                                <label className="form-label">{label}</label>
                                <input className="form-input" placeholder={placeholder} value={visitForm[key]}
                                  onChange={e => setVisitForm({ ...visitForm, [key]: e.target.value })} />
                              </div>
                            ))}
                            <div className="grid grid-cols-2 gap-3">
                              <div className="form-group !mb-0">
                                <label className="form-label">Update Status</label>
                                <select className="form-select" value={visitForm.status}
                                  onChange={e => setVisitForm({ ...visitForm, status: e.target.value })}>
                                  <option value="">Keep current</option>
                                  <option value="active">Active</option>
                                  <option value="under-observation">Under Observation</option>
                                  <option value="discharged">Discharged</option>
                                </select>
                              </div>
                              <div className="form-group !mb-0">
                                <label className="form-label">Follow-Up Date</label>
                                <input className="form-input" type="date" value={visitForm.nextFollowUpDate}
                                  onChange={e => setVisitForm({ ...visitForm, nextFollowUpDate: e.target.value })} />
                              </div>
                            </div>
                            <Button className="w-full gap-2 rounded-xl" onClick={() => submitTreatmentForm('visit')} disabled={submitting}>
                              <Plus className="h-4 w-4" /> {submitting ? 'Saving...' : 'Log Consultation'}
                            </Button>
                          </div>
                        )}

                        {/* Prescription Form */}
                        {activeFormTab === 'prescription' && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              {[
                                { label: 'Medication Name *', key: 'medicationName', placeholder: 'E.g., Amlodipine' },
                                { label: 'Dosage *', key: 'dosage', placeholder: 'E.g., 5mg' },
                                { label: 'Duration *', key: 'duration', placeholder: 'E.g., 30 days' },
                                { label: 'Instructions', key: 'instructions', placeholder: 'E.g., Take with food' },
                              ].map(({ label, key, placeholder }) => (
                                <div key={key} className="form-group !mb-0">
                                  <label className="form-label">{label}</label>
                                  <input className="form-input" placeholder={placeholder} value={prescriptionForm[key]}
                                    onChange={e => setPrescriptionForm({ ...prescriptionForm, [key]: e.target.value })} />
                                </div>
                              ))}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="form-group !mb-0">
                                <label className="form-label">Frequency</label>
                                <select className="form-select" value={prescriptionForm.frequency}
                                  onChange={e => setPrescriptionForm({ ...prescriptionForm, frequency: e.target.value })}>
                                  {['Once a day', 'Twice a day', 'Three times a day', 'Every 8 hours', 'Every 12 hours', 'As needed'].map(f =>
                                    <option key={f} value={f}>{f}</option>)}
                                </select>
                              </div>
                              <div className="form-group !mb-0">
                                <label className="form-label">Link to Appointment</label>
                                <select 
                                  className="form-select" 
                                  value={prescriptionForm.appointmentId || ''}
                                  onChange={e => setPrescriptionForm({ ...prescriptionForm, appointmentId: e.target.value })}
                                >
                                  <option value="">— Select Appointment —</option>
                                  {appointments
                                    .filter(appt => appt.patient?._id === selectedTreatment.patient?._id && appt.status === 'confirmed')
                                    .map(appt => (
                                      <option key={appt._id} value={appt._id}>
                                        {format(new Date(appt.date), 'MMM dd, yyyy')} — {appt.reason.substring(0, 15)}...
                                      </option>
                                    ))
                                  }
                                </select>
                              </div>
                            </div>
                            <Button className="w-full gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => submitTreatmentForm('prescription')} disabled={submitting}>
                              <Pill className="h-4 w-4" /> {submitting ? 'Saving...' : 'Add Prescription & Notify Patient'}
                            </Button>

                            {/* Existing Prescriptions */}
                            {selectedTreatment?.prescriptions?.length > 0 && (
                              <div className="mt-4 space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Existing Prescriptions</p>
                                {selectedTreatment.prescriptions.map((rx, i) => (
                                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-muted/20 border border-border/40">
                                    <div>
                                      <p className="font-semibold text-sm">{rx.medicationName} — {rx.dosage}</p>
                                      <p className="text-xs text-muted-foreground">{rx.frequency} · {rx.duration}</p>
                                    </div>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="gap-1.5 h-8 rounded-lg border-primary/30 text-primary hover:bg-primary/10"
                                      onClick={() => downloadPrescriptionPDF(
                                        selectedTreatment.patient,
                                        selectedTreatment.doctor || { user: { name: user.name }, specialization: profile?.specialization },
                                        rx,
                                        selectedTreatment.physicalCheckups?.[selectedTreatment.physicalCheckups.length - 1] || null
                                      )}
                                    >
                                      <Download className="h-3 w-3" /> PDF
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Checkup / Vitals Form */}
                        {activeFormTab === 'checkup' && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              {[
                                { label: 'Weight (kg) *', key: 'weight', placeholder: '72' },
                                { label: 'Blood Pressure *', key: 'bloodPressure', placeholder: '120/80' },
                                { label: 'Temperature (°C) *', key: 'temperature', placeholder: '37.0' },
                                { label: 'Pulse (bpm) *', key: 'pulse', placeholder: '72' },
                              ].map(({ label, key, placeholder }) => (
                                <div key={key} className="form-group !mb-0">
                                  <label className="form-label">{label}</label>
                                  <input className="form-input" placeholder={placeholder} value={checkupForm[key]}
                                    onChange={e => setCheckupForm({ ...checkupForm, [key]: e.target.value })} />
                                </div>
                              ))}
                            </div>
                            <div className="form-group !mb-0">
                              <label className="form-label">Reported Symptoms *</label>
                              <input className="form-input" placeholder="Reported symptoms..." value={checkupForm.symptoms}
                                onChange={e => setCheckupForm({ ...checkupForm, symptoms: e.target.value })} />
                            </div>
                            <Button className="w-full gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white" onClick={() => submitTreatmentForm('checkup')} disabled={submitting}>
                              <HeartPulse className="h-4 w-4" /> {submitting ? 'Saving...' : 'Log Vitals & Notify Patient'}
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ── Follow-ups Tab ────────────────────────────────────────────────── */}
        <TabsContent value="followups" className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* List of Follow-ups */}
            <Card className="glass-card lg:col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-primary" /> Follow-up Appointments
                </CardTitle>
                <CardDescription>Monitor patient progress and log outcome reports</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {followUps.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No scheduled follow-up visits.</p>
                ) : (
                  followUps.map(f => (
                    <div key={f._id} className="p-4 rounded-xl border border-border/40 bg-muted/20 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm">{f.patient?.user?.name || 'Patient'}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Scheduled Date: <strong>{format(new Date(f.followUpDate), 'PPP')}</strong>
                          </p>
                          {f.notes && <p className="text-xs text-muted-foreground mt-1 bg-muted/50 p-2 rounded-lg">{f.notes}</p>}
                          {f.outcome && (
                            <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1.5 bg-emerald-500/5 border border-emerald-500/10 p-2 rounded-lg">
                              <strong>Outcome:</strong> {f.outcome}
                            </div>
                          )}
                        </div>
                        <span className={`badge badge-${f.status === 'scheduled' ? 'pending' : f.status === 'completed' ? 'confirmed' : 'rejected'} capitalize`}>
                          {f.status}
                        </span>
                      </div>
                      
                      {f.status === 'scheduled' && (
                        <div className="flex gap-2 justify-end border-t border-border/30 pt-3">
                          {completingFollowUp === f._id ? (
                            <div className="w-full space-y-2">
                              <input 
                                className="form-input text-xs !mb-0" 
                                placeholder="Enter outcome notes..." 
                                value={followUpNotes} 
                                onChange={e => setFollowUpNotes(e.target.value)} 
                              />
                              <div className="flex justify-end gap-1.5">
                                <Button size="sm" variant="ghost" className="h-7 rounded-lg text-xs" onClick={() => setCompletingFollowUp(null)}>Cancel</Button>
                                <Button size="sm" className="h-7 rounded-lg text-xs bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => handleCompleteFollowUp(f._id, followUpNotes)} disabled={submitting}>Submit</Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <Button size="sm" className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg h-8" onClick={() => setCompletingFollowUp(f._id)}>
                                <CheckCircle className="h-3.5 w-3.5" /> Complete
                              </Button>
                              <Button size="sm" variant="outline" className="gap-1.5 border-destructive/50 text-destructive hover:bg-destructive/10 rounded-lg h-8" onClick={() => handleMissFollowUp(f._id)} disabled={submitting}>
                                <XCircle className="h-3.5 w-3.5" /> Missed
                              </Button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Schedule New Follow-up form */}
            <Card className="glass-card lg:col-span-2 h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" /> Schedule Follow-up
                </CardTitle>
                <CardDescription>Manually book a new follow-up appointment</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateFollowUp} className="space-y-4">
                  <div className="form-group !mb-0">
                    <label className="form-label">Select Patient *</label>
                    <select 
                      className="form-select" 
                      value={newFollowUpForm.patientId} 
                      onChange={e => setNewFollowUpForm({ ...newFollowUpForm, patientId: e.target.value })} 
                      required
                    >
                      <option value="">— Select Patient Case —</option>
                      {treatments
                        .filter(t => t.status === 'active' || t.status === 'under-observation')
                        .map(t => (
                          <option key={t._id} value={t.patient?._id}>
                            {t.patient?.user?.name || 'Patient'}
                          </option>
                        ))
                      }
                    </select>
                  </div>
                  <div className="form-group !mb-0">
                    <label className="form-label">Follow-up Date *</label>
                    <input 
                      className="form-input" 
                      type="date" 
                      min={new Date().toISOString().split('T')[0]} 
                      value={newFollowUpForm.date} 
                      onChange={e => setNewFollowUpForm({ ...newFollowUpForm, date: e.target.value })} 
                      required 
                    />
                  </div>
                  <div className="form-group !mb-0">
                    <label className="form-label">Notes</label>
                    <textarea 
                      className="form-textarea" 
                      rows={3} 
                      placeholder="Follow-up instructions/purpose..." 
                      value={newFollowUpForm.notes} 
                      onChange={e => setNewFollowUpForm({ ...newFollowUpForm, notes: e.target.value })} 
                    />
                  </div>
                  <Button type="submit" className="w-full h-10 font-semibold rounded-xl" disabled={submitting}>
                    {submitting ? 'Scheduling...' : 'Schedule Follow-up Visit'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── Consultation History Tab ────────────────────────────────────── */}
        <TabsContent value="history" className="space-y-4">
          <Card className="glass-card">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-primary" /> Consultation History
                  </CardTitle>
                  <CardDescription>{allConsultations.length} total consultations across all patients</CardDescription>
                </div>
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    className="form-input pl-9 !mb-0 w-full sm:w-56"
                    placeholder="Search patient or diagnosis..."
                    value={historySearch}
                    onChange={e => setHistorySearch(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredConsultations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <History className="h-10 w-10 mb-3 opacity-30" />
                  <p className="font-semibold">No consultations found</p>
                  <p className="text-sm mt-1">
                    {historySearch ? 'Try a different search term.' : 'Consultation visits will appear here once logged.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredConsultations.map((c, i) => (
                    <div key={i} className="p-4 rounded-xl bg-muted/20 border border-border/40 hover:border-primary/30 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="p-1.5 bg-primary/10 rounded-lg">
                              <Stethoscope className="h-3.5 w-3.5 text-primary" />
                            </div>
                            <span className="font-bold text-sm">{c.patientName}</span>
                            <span className={`badge badge-${c.treatment?.status === 'active' ? 'confirmed' : 'pending'} text-[10px]`}>
                              {c.treatment?.status}
                            </span>
                          </div>
                          <p className="text-sm font-semibold ml-7">{c.diagnosis || 'General Consultation'}</p>
                          {c.notes && <p className="text-xs text-muted-foreground ml-7 mt-0.5 line-clamp-2">{c.notes}</p>}
                          {c.nextFollowUpDate && (
                            <p className="text-xs text-amber-500 ml-7 mt-1 flex items-center gap-1">
                              <Clock className="h-3 w-3" /> Follow-up: {format(new Date(c.nextFollowUpDate), 'MMM dd, yyyy')}
                            </p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs text-muted-foreground">{c.date ? format(new Date(c.date), 'MMM dd, yyyy') : '—'}</p>
                          <p className="text-xs text-muted-foreground">{c.date ? format(new Date(c.date), 'h:mm a') : ''}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* All Prescriptions Summary */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Pill className="h-5 w-5 text-emerald-500" /> All Prescriptions Issued
              </CardTitle>
              <CardDescription>Complete record of all prescriptions you have written</CardDescription>
            </CardHeader>
            <CardContent>
              {treatments.every(t => !t.prescriptions?.length) ? (
                <p className="text-sm text-muted-foreground text-center py-6">No prescriptions issued yet.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border/50">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                      <tr>
                        {['Patient', 'Medication', 'Dosage', 'Frequency', 'Duration', 'Date', 'Action'].map(h => (
                          <th key={h} className="px-3 py-3 text-left font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {treatments.flatMap(t =>
                        (t.prescriptions || []).map((rx, i) => (
                          <tr key={`${t._id}-${i}`} className="hover:bg-muted/20 transition-colors">
                            <td className="px-3 py-2.5 font-semibold">{t.patient?.user?.name || '—'}</td>
                            <td className="px-3 py-2.5 text-emerald-600 dark:text-emerald-400 font-medium">
                              {rx.medicationName}
                              {rx.appointment && typeof rx.appointment === 'object' && (
                                <span className="block text-[10px] text-primary mt-0.5 font-normal">
                                  Linked Appt: {rx.appointment.reason ? rx.appointment.reason.substring(0, 15) : 'Consultation'}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-muted-foreground">{rx.dosage}</td>
                            <td className="px-3 py-2.5 text-muted-foreground">{rx.frequency}</td>
                            <td className="px-3 py-2.5 text-muted-foreground">{rx.duration}</td>
                            <td className="px-3 py-2.5 text-muted-foreground text-xs">{rx.date ? format(new Date(rx.date), 'MMM dd, yyyy') : '—'}</td>
                            <td className="px-3 py-2.5">
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1 h-7 rounded-lg border-primary/30 text-primary hover:bg-primary/10"
                                onClick={() => downloadPrescriptionPDF(
                                  t.patient,
                                  t.doctor || { user: { name: user.name }, specialization: profile?.specialization },
                                  rx,
                                  t.physicalCheckups?.[t.physicalCheckups.length - 1] || null
                                )}
                              >
                                <Download className="h-3 w-3" /> PDF
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Calendar Tab ──────────────────────────────────────────────────── */}
        <TabsContent value="calendar">
          <CalendarView appointments={appointments} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
