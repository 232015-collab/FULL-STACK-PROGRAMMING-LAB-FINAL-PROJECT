'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AnalyticsPanel } from '@/components/AnalyticsPanel';
import {
  ShieldCheck, Users, Stethoscope, Calendar, Activity,
  Clock, CheckCircle, XCircle, Plus, RefreshCw, Edit, Trash2,
  AlertCircle, BarChart3, ClipboardCheck, TrendingUp, FileText,
  Bell, Eye, History, Pill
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

const EMPTY_DOCTOR = { name: '', email: '', password: '', specialization: 'General Medicine', experience: 5, phone: '', bio: '', availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] };
const EMPTY_PATIENT = { name: '', email: '', password: '', dateOfBirth: '', gender: 'Male', bloodGroup: 'O+', phone: '', address: '', assignedDoctor: '' };

export default function AdminDashboard() {
  const { user, loading, apiUrl } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState({ totalDoctors: 0, totalPatients: 0, totalAppointments: 0, pendingAppointments: 0, activeTreatments: 0 });
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [activities, setActivities] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [notifCount, setNotifCount] = useState(0);

  // Doctor modal
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [doctorForm, setDoctorForm] = useState(EMPTY_DOCTOR);

  // Patient modal
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [patientForm, setPatientForm] = useState(EMPTY_PATIENT);

  // Patient history modal
  const [showPatientHistoryModal, setShowPatientHistoryModal] = useState(false);
  const [patientHistoryData, setPatientHistoryData] = useState(null);
  const [patientFollowUps, setPatientFollowUps] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [assignDoctorMap, setAssignDoctorMap] = useState({});

  const prevNotifCount = useRef(0);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    else if (user && user.role !== 'admin') router.push(`/dashboard/${user.role}`);
  }, [user, loading, router]);

  const fetchAdminData = useCallback(async (silent = false) => {
    if (!silent) setLoadingData(true);
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const [statsRes, apptRes, docRes, patRes, actRes, treatRes, notifRes] = await Promise.all([
        fetch(`${apiUrl}/dashboard/stats`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/appointments?limit=500`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/doctors?limit=200`),
        fetch(`${apiUrl}/patients?limit=200`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/activities/all`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/treatments?limit=500`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiUrl}/notifications?limit=1`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      const [statsData, apptData, docData, patData, actData, treatData, notifData] = await Promise.all([
        statsRes.json(), apptRes.json(), docRes.json(), patRes.json(),
        actRes.json().catch(() => ({ success: false, data: [] })),
        treatRes.json().catch(() => ({ success: false, data: [] })),
        notifRes.json().catch(() => ({ success: false })),
      ]);

      if (statsData.success) setStats(statsData.data);
      if (apptData.success) {
        setAppointments(apptData.data);
        const docMap = {};
        apptData.data.filter(a => a.status === 'pending').forEach(a => { docMap[a._id] = a.doctor?._id || ''; });
        setAssignDoctorMap(docMap);
      }
      if (docData.success) setDoctors(docData.data);
      if (patData.success) setPatients(patData.data);
      if (actData.success) setActivities(actData.data || []);
      if (treatData.success) setTreatments(treatData.data || []);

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
      console.error('Error fetching admin data:', err);
    } finally {
      setLoadingData(false);
    }
  }, [apiUrl]);

  // Initial fetch
  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchAdminData();
      const interval = setInterval(() => fetchAdminData(true), 20000);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleApptAction = async (apptId, status) => {
    const token = localStorage.getItem('token');
    const doctorId = assignDoctorMap[apptId];
    setActionError(''); setActionSuccess('');
    if (status === 'confirmed' && !doctorId) {
      setActionError('Please assign a doctor before confirming.');
      return;
    }
    try {
      const res = await fetch(`${apiUrl}/appointments/${apptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status, doctorId }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Appointment ${status} successfully!`);
        setActionSuccess(`Appointment ${status} successfully.`);
        fetchAdminData(true);
      } else setActionError(data.message || 'Action failed.');
    } catch { setActionError('Server error.'); }
  };

  /* ── Doctor CRUD ──────────────────────────────────────────────────────── */
  const handleDoctorSubmit = async (e) => {
    e.preventDefault();
    setActionError(''); setActionSuccess(''); setSubmitting(true);
    const token = localStorage.getItem('token');

    if (!editingDoctor && (!doctorForm.password || doctorForm.password.length < 6)) {
      setActionError('Password must be at least 6 characters.'); setSubmitting(false); return;
    }
    if (!doctorForm.name.trim()) { setActionError('Full name is required.'); setSubmitting(false); return; }
    if (!doctorForm.email.trim()) { setActionError('Email is required.'); setSubmitting(false); return; }
    if (!doctorForm.phone.trim()) { setActionError('Phone number is required.'); setSubmitting(false); return; }
    if (!doctorForm.specialization.trim()) { setActionError('Specialization is required.'); setSubmitting(false); return; }

    try {
      const url = editingDoctor ? `${apiUrl}/doctors/${editingDoctor._id}` : `${apiUrl}/doctors`;
      const method = editingDoctor ? 'PUT' : 'POST';
      const payload = { ...doctorForm };
      if (editingDoctor && !payload.password) delete payload.password;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Doctor ${editingDoctor ? 'updated' : 'registered'} successfully!`);
        setActionSuccess(`Doctor ${editingDoctor ? 'updated' : 'registered'} successfully.`);
        setShowDoctorModal(false); setEditingDoctor(null);
        fetchAdminData(true);
      } else {
        setActionError(data.message || 'Operation failed. Check all required fields.');
      }
    } catch (err) {
      setActionError(err?.message || 'Server error. Please check console.');
    } finally { setSubmitting(false); }
  };

  const handleDeleteDoctor = async (docId) => {
    if (!confirm('Delete this doctor? This will remove all associated records.')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${apiUrl}/doctors/${docId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) { toast.success('Doctor deleted.'); setActionSuccess('Doctor deleted.'); fetchAdminData(true); }
      else setActionError(data.message || 'Failed.');
    } catch { setActionError('Server error.'); }
  };

  /* ── Patient CRUD ─────────────────────────────────────────────────────── */
  const handlePatientSubmit = async (e) => {
    e.preventDefault();
    setActionError(''); setActionSuccess(''); setSubmitting(true);
    const token = localStorage.getItem('token');

    if (!editingPatient && (!patientForm.password || patientForm.password.length < 6)) {
      setActionError('Password must be at least 6 characters.'); setSubmitting(false); return;
    }
    if (!patientForm.name.trim()) { setActionError('Full name is required.'); setSubmitting(false); return; }
    if (!patientForm.email.trim()) { setActionError('Email is required.'); setSubmitting(false); return; }
    if (!patientForm.phone.trim()) { setActionError('Phone number is required.'); setSubmitting(false); return; }
    if (!editingPatient && !patientForm.dateOfBirth) { setActionError('Date of birth is required.'); setSubmitting(false); return; }

    try {
      const url = editingPatient ? `${apiUrl}/patients/${editingPatient._id}` : `${apiUrl}/patients`;
      const method = editingPatient ? 'PUT' : 'POST';
      const payload = { ...patientForm };
      if (editingPatient && !payload.password) delete payload.password;
      if (!payload.assignedDoctor) delete payload.assignedDoctor;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Patient ${editingPatient ? 'updated' : 'registered'} successfully!`);
        setActionSuccess(`Patient ${editingPatient ? 'updated' : 'registered'} successfully.`);
        setShowPatientModal(false); setEditingPatient(null);
        fetchAdminData(true);
      } else {
        setActionError(data.message || 'Operation failed. Check all required fields.');
      }
    } catch (err) { setActionError(err?.message || 'Server error.'); }
    finally { setSubmitting(false); }
  };

  const handleDeletePatient = async (patId) => {
    if (!confirm('Delete this patient profile? This cannot be undone.')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${apiUrl}/patients/${patId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) { toast.success('Patient deleted.'); setActionSuccess('Patient deleted.'); fetchAdminData(true); }
      else setActionError(data.message || 'Failed.');
    } catch { setActionError('Server error.'); }
  };

  /* ── View Patient History ─────────────────────────────────────────────── */
  const viewPatientHistory = async (patientId) => {
    setLoadingHistory(true);
    setShowPatientHistoryModal(true);
    setPatientHistoryData(null);
    setPatientFollowUps([]);
    const token = localStorage.getItem('token');
    try {
      const [treatRes, followRes] = await Promise.all([
        fetch(`${apiUrl}/treatments?patientId=${patientId}&limit=50`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${apiUrl}/followups?patientId=${patientId}&limit=100`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const [treatData, followData] = await Promise.all([treatRes.json(), followRes.json()]);
      setPatientHistoryData(treatData.success ? treatData.data : []);
      setPatientFollowUps(followData?.success ? followData.data : []);
    } catch {
      setPatientHistoryData([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  /* ── Modal openers ────────────────────────────────────────────────────── */
  const openDoctorCreate = () => {
    setEditingDoctor(null); setActionError(''); setActionSuccess('');
    setDoctorForm(EMPTY_DOCTOR); setShowDoctorModal(true);
  };
  const openDoctorEdit = (doc) => {
    setEditingDoctor(doc); setActionError(''); setActionSuccess('');
    setDoctorForm({ name: doc.user?.name || '', email: doc.user?.email || '', password: '', specialization: doc.specialization || '', experience: doc.experience || 0, phone: doc.phone || '', bio: doc.bio || '', availability: doc.availability || EMPTY_DOCTOR.availability });
    setShowDoctorModal(true);
  };
  const openPatientCreate = () => {
    setEditingPatient(null); setActionError(''); setActionSuccess('');
    setPatientForm(EMPTY_PATIENT); setShowPatientModal(true);
  };
  const openPatientEdit = (pat) => {
    setEditingPatient(pat); setActionError(''); setActionSuccess('');
    setPatientForm({ name: pat.user?.name || '', email: pat.user?.email || '', password: '', dateOfBirth: pat.dateOfBirth ? pat.dateOfBirth.split('T')[0] : '', gender: pat.gender || 'Male', bloodGroup: pat.bloodGroup || 'O+', phone: pat.phone || '', address: pat.address || '', assignedDoctor: pat.assignedDoctor?._id || '' });
    setShowPatientModal(true);
  };

  if (loading || loadingData || !user) {
    return (
      <div className="container max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
        <Skeleton className="h-16 w-72 rounded-xl" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const pendingAppts = appointments.filter(a => a.status === 'pending');
  const otherAppts = appointments.filter(a => a.status !== 'pending');

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-xl">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Admin Portal</h1>
          </div>
          <p className="text-muted-foreground ml-[52px]">
            System Administration — {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {notifCount > 0 && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/30 rounded-full animate-pulse">
              <Bell className="h-3 w-3" /> {notifCount} new
            </span>
          )}
          <Button onClick={() => fetchAdminData()} variant="outline" size="sm" className="gap-2">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard icon={Stethoscope} title="Doctors" value={stats.totalDoctors} color="bg-blue-500/10 text-blue-500" />
        <StatCard icon={Users} title="Patients" value={stats.totalPatients} color="bg-purple-500/10 text-purple-500" />
        <StatCard icon={Calendar} title="Appointments" value={stats.totalAppointments} color="bg-cyan-500/10 text-cyan-500" />
        <StatCard icon={Clock} title="Pending" value={stats.pendingAppointments} color="bg-amber-500/10 text-amber-500" />
        <StatCard icon={Activity} title="Active Treatments" value={stats.activeTreatments} color="bg-emerald-500/10 text-emerald-500" />
      </div>

      {/* Feedback messages */}
      {actionError && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" /> {actionError}
          <button className="ml-auto" onClick={() => setActionError('')}><XCircle className="h-4 w-4" /></button>
        </div>
      )}
      {actionSuccess && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm">
          <CheckCircle className="h-4 w-4 shrink-0" /> {actionSuccess}
          <button className="ml-auto" onClick={() => setActionSuccess('')}><XCircle className="h-4 w-4" /></button>
        </div>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="grid grid-cols-5 h-11 rounded-xl mb-6">
          <TabsTrigger value="overview" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <BarChart3 className="h-4 w-4" /> Overview
            {pendingAppts.length > 0 && (
              <span className="ml-1 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {pendingAppts.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="doctors" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <Stethoscope className="h-4 w-4" /> Doctors
          </TabsTrigger>
          <TabsTrigger value="patients" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <Users className="h-4 w-4" /> Patients
          </TabsTrigger>
          <TabsTrigger value="analytics" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <TrendingUp className="h-4 w-4" /> Analytics
          </TabsTrigger>
          <TabsTrigger value="activity" className="rounded-lg gap-1.5 text-xs sm:text-sm">
            <FileText className="h-4 w-4" /> Activity
          </TabsTrigger>
        </TabsList>

        {/* ── Overview Tab ──────────────────────────────────────────────────── */}
        <TabsContent value="overview" className="space-y-6">
          {/* Pending Queue */}
          {pendingAppts.length > 0 && (
            <Card className="glass-card border-amber-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-500">
                  <Clock className="h-5 w-5" /> Pending Appointment Queue ({pendingAppts.length})
                </CardTitle>
                <CardDescription>Assign a doctor, then approve or reject</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingAppts.map(appt => (
                    <div key={appt._id} className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 flex flex-col lg:flex-row lg:items-center gap-4">
                      <div className="flex-1">
                        <p className="font-bold">{appt.patient?.user?.name || 'Unknown Patient'}</p>
                        <p className="text-sm text-muted-foreground">{appt.reason}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(appt.date), 'MMM dd, yyyy')} • {appt.timeSlot}</p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                        <select
                          className="form-select text-sm py-2"
                          value={assignDoctorMap[appt._id] || ''}
                          onChange={e => setAssignDoctorMap({ ...assignDoctorMap, [appt._id]: e.target.value })}
                        >
                          <option value="">— Assign Doctor —</option>
                          {doctors.map(d => (
                            <option key={d._id} value={d._id}>Dr. {d.user?.name} ({d.specialization})</option>
                          ))}
                        </select>
                        <div className="flex gap-2">
                          <Button size="sm" className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex-1 sm:flex-none"
                            onClick={() => handleApptAction(appt._id, 'confirmed')}>
                            <CheckCircle className="h-3.5 w-3.5" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1 border-destructive/50 text-destructive hover:bg-destructive/10 rounded-lg flex-1 sm:flex-none"
                            onClick={() => handleApptAction(appt._id, 'rejected')}>
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Consultation Registry */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-primary" /> Consultation Registry ({otherAppts.length})
              </CardTitle>
              <CardDescription>All processed appointments — confirmed, completed, and rejected</CardDescription>
            </CardHeader>
            <CardContent>
              {otherAppts.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No consultation history yet.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border/50">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                      <tr>
                        {['Patient', 'Assigned Doctor', 'Date & Time', 'Reason', 'Status'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {otherAppts.map(appt => (
                        <tr key={appt._id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 font-semibold">{appt.patient?.user?.name || '—'}</td>
                          <td className="px-4 py-3 text-muted-foreground">{appt.doctor?.user?.name ? `Dr. ${appt.doctor.user.name}` : 'Unassigned'}</td>
                          <td className="px-4 py-3 text-muted-foreground text-xs">{format(new Date(appt.date), 'MMM dd, yyyy')} • {appt.timeSlot}</td>
                          <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">{appt.reason}</td>
                          <td className="px-4 py-3"><span className={`badge badge-${appt.status}`}>{appt.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Treatment Overview */}
          {treatments.length > 0 && (
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" /> Active Treatments ({treatments.filter(t => t.status === 'active' || t.status === 'under-observation').length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-xl border border-border/50">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                      <tr>
                        {['Patient', 'Doctor', 'Status', 'Visits', 'Prescriptions', 'Last Updated'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {treatments.filter(t => t.status === 'active' || t.status === 'under-observation').map(t => (
                        <tr key={t._id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 font-semibold">{t.patient?.user?.name || '—'}</td>
                          <td className="px-4 py-3 text-muted-foreground">{t.doctor?.user?.name ? `Dr. ${t.doctor.user.name}` : '—'}</td>
                          <td className="px-4 py-3"><span className={`badge badge-${t.status === 'active' ? 'confirmed' : 'pending'}`}>{t.status}</span></td>
                          <td className="px-4 py-3 text-muted-foreground">{t.visits?.length || 0}</td>
                          <td className="px-4 py-3 text-muted-foreground">{t.prescriptions?.length || 0}</td>
                          <td className="px-4 py-3 text-muted-foreground text-xs">{format(new Date(t.updatedAt), 'MMM dd, yyyy')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ── Doctors Tab ───────────────────────────────────────────────────── */}
        <TabsContent value="doctors">
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-primary" /> Medical Practitioners ({doctors.length})
                </CardTitle>
                <CardDescription>Manage all registered doctors</CardDescription>
              </div>
              <Button onClick={openDoctorCreate} className="gap-2 rounded-xl shadow-sm">
                <Plus className="h-4 w-4" /> Add Doctor
              </Button>
            </CardHeader>
            <CardContent>
              {doctors.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <Stethoscope className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="font-semibold">No doctors registered yet</p>
                  <p className="text-sm mt-1">Click "Add Doctor" to register a new doctor.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border/50">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                      <tr>
                        {['Name', 'Email', 'Specialization', 'Experience', 'Phone', 'Actions'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {doctors.map(d => (
                        <tr key={d._id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 font-semibold">Dr. {d.user?.name}</td>
                          <td className="px-4 py-3 text-muted-foreground">{d.user?.email}</td>
                          <td className="px-4 py-3"><span className="badge badge-confirmed">{d.specialization}</span></td>
                          <td className="px-4 py-3 text-muted-foreground">{d.experience} yrs</td>
                          <td className="px-4 py-3 text-muted-foreground">{d.phone}</td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" className="gap-1 h-7 rounded-lg" onClick={() => openDoctorEdit(d)}>
                                <Edit className="h-3 w-3" /> Edit
                              </Button>
                              <Button size="sm" variant="outline" className="gap-1 h-7 rounded-lg border-destructive/50 text-destructive hover:bg-destructive/10" onClick={() => handleDeleteDoctor(d._id)}>
                                <Trash2 className="h-3 w-3" /> Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Patients Tab ──────────────────────────────────────────────────── */}
        <TabsContent value="patients">
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" /> Patient Database ({patients.length})
                </CardTitle>
                <CardDescription>Manage patient profiles, assignments, and medical history</CardDescription>
              </div>
              <Button onClick={openPatientCreate} className="gap-2 rounded-xl shadow-sm">
                <Plus className="h-4 w-4" /> Register Patient
              </Button>
            </CardHeader>
            <CardContent>
              {patients.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="font-semibold">No patients registered yet</p>
                  <p className="text-sm mt-1">Click "Register Patient" to add a new patient.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border/50">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                      <tr>
                        {['Name', 'Blood Group', 'Gender', 'DOB', 'Phone', 'Primary Doctor', 'Actions'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {patients.map(p => (
                        <tr key={p._id} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 font-semibold">{p.user?.name}</td>
                          <td className="px-4 py-3"><span className="badge badge-pending">{p.bloodGroup}</span></td>
                          <td className="px-4 py-3 text-muted-foreground">{p.gender}</td>
                          <td className="px-4 py-3 text-muted-foreground">{p.dateOfBirth ? format(new Date(p.dateOfBirth), 'MMM dd, yyyy') : 'N/A'}</td>
                          <td className="px-4 py-3 text-muted-foreground">{p.phone}</td>
                          <td className="px-4 py-3 text-primary text-xs">{p.assignedDoctor?.user?.name ? `Dr. ${p.assignedDoctor.user.name}` : '—'}</td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1.5">
                              <Button size="sm" variant="outline" className="gap-1 h-7 rounded-lg text-blue-500 border-blue-500/30 hover:bg-blue-500/10" onClick={() => viewPatientHistory(p._id)}>
                                <Eye className="h-3 w-3" /> History
                              </Button>
                              <Button size="sm" variant="outline" className="gap-1 h-7 rounded-lg" onClick={() => openPatientEdit(p)}>
                                <Edit className="h-3 w-3" /> Edit
                              </Button>
                              <Button size="sm" variant="outline" className="gap-1 h-7 rounded-lg border-destructive/50 text-destructive hover:bg-destructive/10" onClick={() => handleDeletePatient(p._id)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Analytics Tab ─────────────────────────────────────────────────── */}
        <TabsContent value="analytics" className="space-y-6">
          <AnalyticsPanel appointments={appointments} treatments={treatments} />
        </TabsContent>

        {/* ── Activity Log Tab ──────────────────────────────────────────────── */}
        <TabsContent value="activity">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" /> System Activity Log
              </CardTitle>
              <CardDescription>Real-time activity across all users</CardDescription>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded yet.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border/50">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                      <tr>
                        {['User', 'Role', 'Action', 'Details', 'Time'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {activities.map((act, i) => (
                        <tr key={act._id || i} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 font-semibold">{act.user?.name || 'System'}</td>
                          <td className="px-4 py-3"><span className="badge badge-confirmed capitalize">{act.user?.role || '—'}</span></td>
                          <td className="px-4 py-3 text-primary font-medium">{act.action}</td>
                          <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">{act.details}</td>
                          <td className="px-4 py-3 text-muted-foreground text-xs">{act.createdAt ? format(new Date(act.createdAt), 'MMM dd, HH:mm') : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Doctor Modal ──────────────────────────────────────────────────── */}
      <Dialog open={showDoctorModal} onOpenChange={(v) => { setShowDoctorModal(v); if (!v) { setActionError(''); setEditingDoctor(null); } }}>
        <DialogContent className="sm:max-w-[600px] rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" />
              {editingDoctor ? 'Edit Doctor Profile' : 'Register New Doctor'}
            </DialogTitle>
          </DialogHeader>
          {actionError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" /> {actionError}
            </div>
          )}
          <form onSubmit={handleDoctorSubmit} className="grid grid-cols-2 gap-4 mt-2">
            {[
              { label: 'Full Name *', key: 'name', placeholder: 'Dr. Jonas Salk' },
              { label: 'Email *', key: 'email', placeholder: 'jonas@hospital.com', type: 'email' },
              { label: 'Specialization *', key: 'specialization', placeholder: 'Cardiology' },
              { label: 'Phone *', key: 'phone', placeholder: '+1-555-0104' },
            ].map(({ label, key, placeholder, type = 'text' }) => (
              <div key={key} className="form-group !mb-0">
                <label className="form-label">{label}</label>
                <input className="form-input" type={type} placeholder={placeholder} value={doctorForm[key]}
                  onChange={e => setDoctorForm({ ...doctorForm, [key]: e.target.value })} />
              </div>
            ))}
            <div className="form-group !mb-0">
              <label className="form-label">Experience (years)</label>
              <input className="form-input" type="number" min="0" value={doctorForm.experience}
                onChange={e => setDoctorForm({ ...doctorForm, experience: parseInt(e.target.value) || 0 })} />
            </div>
            {!editingDoctor && (
              <div className="form-group !mb-0">
                <label className="form-label">Password * (min 6 chars)</label>
                <input className="form-input" type="password" placeholder="••••••••" value={doctorForm.password}
                  onChange={e => setDoctorForm({ ...doctorForm, password: e.target.value })} />
              </div>
            )}
            <div className="form-group !mb-0 col-span-2">
              <label className="form-label">Short Bio</label>
              <textarea className="form-textarea" rows={2} placeholder="Expert in..." value={doctorForm.bio}
                onChange={e => setDoctorForm({ ...doctorForm, bio: e.target.value })} />
            </div>
            <div className="col-span-2 flex justify-end gap-3 pt-2 border-t border-border/40">
              <Button type="button" variant="outline" className="rounded-xl" onClick={() => setShowDoctorModal(false)}>Cancel</Button>
              <Button type="submit" className="rounded-xl min-w-[140px]" disabled={submitting}>
                {submitting ? 'Saving...' : editingDoctor ? 'Update Doctor' : 'Register Doctor'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Patient Modal ─────────────────────────────────────────────────── */}
      <Dialog open={showPatientModal} onOpenChange={(v) => { setShowPatientModal(v); if (!v) { setActionError(''); setEditingPatient(null); } }}>
        <DialogContent className="sm:max-w-[600px] rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              {editingPatient ? 'Edit Patient Profile' : 'Register New Patient'}
            </DialogTitle>
          </DialogHeader>
          {actionError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" /> {actionError}
            </div>
          )}
          <form onSubmit={handlePatientSubmit} className="grid grid-cols-2 gap-4 mt-2">
            {[
              { label: 'Full Name *', key: 'name', placeholder: 'Jane Doe' },
              { label: 'Email *', key: 'email', placeholder: 'jane@example.com', type: 'email' },
              { label: 'Date of Birth *', key: 'dateOfBirth', type: 'date', required: !editingPatient },
              { label: 'Phone *', key: 'phone', placeholder: '+1-555-0212' },
              { label: 'Address', key: 'address', placeholder: '123 Main St', span: true },
            ].map(({ label, key, placeholder, type = 'text', span, required = true }) => (
              <div key={key} className={`form-group !mb-0 ${span ? 'col-span-2' : ''}`}>
                <label className="form-label">{label}</label>
                <input className="form-input" type={type} placeholder={placeholder} value={patientForm[key]}
                  onChange={e => setPatientForm({ ...patientForm, [key]: e.target.value })}
                  required={required} />
              </div>
            ))}
            <div className="form-group !mb-0">
              <label className="form-label">Gender</label>
              <select className="form-select" value={patientForm.gender}
                onChange={e => setPatientForm({ ...patientForm, gender: e.target.value })}>
                {['Male', 'Female', 'Other'].map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group !mb-0">
              <label className="form-label">Blood Group</label>
              <select className="form-select" value={patientForm.bloodGroup}
                onChange={e => setPatientForm({ ...patientForm, bloodGroup: e.target.value })}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            {!editingPatient && (
              <div className="form-group !mb-0">
                <label className="form-label">Password * (min 6 chars)</label>
                <input className="form-input" type="password" placeholder="••••••••" value={patientForm.password}
                  onChange={e => setPatientForm({ ...patientForm, password: e.target.value })} />
              </div>
            )}
            <div className={`form-group !mb-0 ${!editingPatient ? '' : 'col-span-2'}`}>
              <label className="form-label">Assign Primary Doctor</label>
              <select className="form-select" value={patientForm.assignedDoctor}
                onChange={e => setPatientForm({ ...patientForm, assignedDoctor: e.target.value })}>
                <option value="">— No Doctor —</option>
                {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.user?.name} ({d.specialization})</option>)}
              </select>
            </div>
            <div className="col-span-2 flex justify-end gap-3 pt-2 border-t border-border/40">
              <Button type="button" variant="outline" className="rounded-xl" onClick={() => setShowPatientModal(false)}>Cancel</Button>
              <Button type="submit" className="rounded-xl min-w-[140px]" disabled={submitting}>
                {submitting ? 'Saving...' : editingPatient ? 'Update Patient' : 'Register Patient'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Patient History Modal ─────────────────────────────────────────── */}
      <Dialog open={showPatientHistoryModal} onOpenChange={setShowPatientHistoryModal}>
        <DialogContent className="sm:max-w-[700px] rounded-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" /> Patient Medical History
            </DialogTitle>
          </DialogHeader>
          {loadingHistory ? (
            <div className="space-y-3 mt-4">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
            </div>
          ) : !patientHistoryData || patientHistoryData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <History className="h-10 w-10 mb-3 opacity-30" />
              <p className="font-semibold">No treatment history found</p>
              <p className="text-sm mt-1">This patient has no recorded treatments yet.</p>
            </div>
          ) : (
            <div className="space-y-4 mt-4">
              {patientHistoryData.map((t, ti) => (
                <div key={t._id} className="border border-border/50 rounded-xl overflow-hidden">
                  <div className="p-4 bg-muted/30 flex items-center justify-between">
                    <div>
                      <p className="font-bold">Treatment #{ti + 1} — {t.diagnosis || 'Ongoing'}</p>
                      <p className="text-xs text-muted-foreground">Dr. {t.doctor?.user?.name || 'Unknown'} · Started {format(new Date(t.createdAt), 'MMM dd, yyyy')}</p>
                    </div>
                    <span className={`badge badge-${t.status === 'active' ? 'confirmed' : t.status === 'discharged' ? 'rejected' : 'pending'}`}>{t.status}</span>
                  </div>

                  {/* Visits */}
                  {t.visits?.length > 0 && (
                    <div className="p-4 border-t border-border/40">
                      <p className="text-xs font-bold uppercase text-primary mb-2">Consultations ({t.visits.length})</p>
                      <div className="space-y-2">
                        {t.visits.map((v, i) => (
                          <div key={i} className="p-3 rounded-lg bg-muted/20">
                            <div className="flex justify-between text-xs text-muted-foreground mb-1">
                              <span className="font-semibold text-foreground">{v.diagnosis || 'General Visit'}</span>
                              <span>{v.date ? format(new Date(v.date), 'MMM dd, yyyy') : ''}</span>
                            </div>
                            {v.notes && <p className="text-xs text-muted-foreground">{v.notes}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Prescriptions */}
                  {t.prescriptions?.length > 0 && (
                    <div className="p-4 border-t border-border/40">
                      <p className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-1"><Pill className="h-3 w-3" /> Prescriptions ({t.prescriptions.length})</p>
                      <div className="space-y-1.5">
                        {t.prescriptions.map((rx, i) => (
                          <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                            <div>
                              <span className="font-semibold text-sm">{rx.medicationName}</span>
                              <span className="text-xs text-muted-foreground ml-2">{rx.dosage} · {rx.frequency} · {rx.duration}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">{rx.date ? format(new Date(rx.date), 'MMM dd') : ''}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Follow-up History */}
                  {(() => {
                    const treatmentFollowUps = patientFollowUps.filter(f =>
                      f.treatment === t._id || f.treatment?._id === t._id
                    );
                    if (treatmentFollowUps.length === 0) return null;
                    return (
                      <div className="p-4 border-t border-border/40">
                        <p className="text-xs font-bold uppercase text-amber-600 dark:text-amber-400 mb-2 flex items-center gap-1">
                          <Activity className="h-3 w-3" /> Follow-ups ({treatmentFollowUps.length})
                        </p>
                        <div className="space-y-1.5">
                          {treatmentFollowUps.map((f, idx) => (
                            <div key={f._id || idx} className="flex items-center justify-between p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20">
                              <div>
                                <span className="font-semibold text-sm">
                                  {f.followUpDate ? format(new Date(f.followUpDate), 'MMM dd, yyyy') : 'TBD'}
                                </span>
                                {f.notes && <span className="text-xs text-muted-foreground ml-2">{f.notes}</span>}
                                {f.outcome && <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">Outcome: {f.outcome}</p>}
                              </div>
                              <span className={`badge badge-${f.status === 'completed' ? 'confirmed' : f.status === 'missed' ? 'rejected' : 'pending'} text-[10px]`}>
                                {f.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Vitals */}
                  {t.physicalCheckups?.length > 0 && (
                    <div className="p-4 border-t border-border/40">
                      <p className="text-xs font-bold uppercase text-blue-600 dark:text-blue-400 mb-2">Latest Vitals</p>
                      {(() => {
                        const latest = t.physicalCheckups[t.physicalCheckups.length - 1];
                        return (
                          <div className="grid grid-cols-4 gap-2">
                            <div className="p-2 rounded-lg bg-blue-500/5 border border-blue-500/20 text-center">
                              <p className="text-[10px] text-muted-foreground">Weight</p>
                              <p className="font-bold text-sm">{latest.weight}kg</p>
                            </div>
                            <div className="p-2 rounded-lg bg-blue-500/5 border border-blue-500/20 text-center">
                              <p className="text-[10px] text-muted-foreground">BP</p>
                              <p className="font-bold text-sm">{latest.bloodPressure}</p>
                            </div>
                            <div className="p-2 rounded-lg bg-blue-500/5 border border-blue-500/20 text-center">
                              <p className="text-[10px] text-muted-foreground">Temp</p>
                              <p className="font-bold text-sm">{latest.temperature}°C</p>
                            </div>
                            <div className="p-2 rounded-lg bg-blue-500/5 border border-blue-500/20 text-center">
                              <p className="text-[10px] text-muted-foreground">Pulse</p>
                              <p className="font-bold text-sm">{latest.pulse}bpm</p>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
