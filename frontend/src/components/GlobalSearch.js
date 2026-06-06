'use client';

import React, { useState, useEffect } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from '@/components/ui/command';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Stethoscope, Calendar, LayoutDashboard, Settings, Search, User, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useDoctors } from '@/hooks/queries/useDoctors';
import { useAppointments } from '@/hooks/queries/useAppointments';
import { usePatients } from '@/hooks/queries/usePatients';

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  // Queries
  const isAuthenticated = !!user;
  const isAdminOrDoctor = user && (user.role === 'admin' || user.role === 'doctor');

  const { data: doctorsData } = useDoctors();
  const doctors = doctorsData || [];

  const { data: appointmentsData } = useAppointments(
    {},
    { enabled: isAuthenticated }
  );
  const appointments = appointmentsData || [];

  const { data: patientsData } = usePatients({
    enabled: isAuthenticated && isAdminOrDoctor,
  });
  const patients = patientsData || [];

  useEffect(() => {
    const down = (e) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const runCommand = (cmd) => {
    setOpen(false);
    cmd();
  };

  const handleNavigationForRole = () => {
    if (!user) return '/';
    return `/dashboard/${user.role}`;
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground bg-muted/50 border border-border/50 rounded-lg hover:bg-muted hover:border-primary/30 hover:text-foreground transition-all duration-200 group"
        id="global-search-trigger"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Search...</span>
        <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border border-border/60 bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="overflow-hidden p-0 shadow-2xl bg-card/80 backdrop-blur-2xl border border-border/60 rounded-2xl max-w-lg">
          <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5 bg-transparent">
            <div className="flex items-center border-b border-border/50 px-3">
              <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
              <CommandInput placeholder="Search doctors, appointments, pages..." className="border-0 outline-none focus:ring-0 bg-transparent" />
            </div>
            <CommandList className="max-h-[400px] overflow-y-auto p-2">
              <CommandEmpty>
                <div className="flex flex-col items-center py-8 text-muted-foreground">
                  <Search className="h-8 w-8 mb-2 opacity-30" />
                  <p className="text-sm">No results found.</p>
                </div>
              </CommandEmpty>

              <CommandGroup heading="Quick Navigation">
                <CommandItem onSelect={() => runCommand(() => router.push('/dashboard/admin'))} className="rounded-xl cursor-pointer hover:bg-primary/10 transition-colors">
                  <LayoutDashboard className="mr-2 h-4 w-4 text-primary" />
                  <span>Admin Dashboard</span>
                  <ArrowRight className="ml-auto h-3 w-3 text-muted-foreground" />
                </CommandItem>
                <CommandItem onSelect={() => runCommand(() => router.push('/dashboard/doctor'))} className="rounded-xl cursor-pointer hover:bg-primary/10 transition-colors">
                  <Stethoscope className="mr-2 h-4 w-4 text-emerald-500" />
                  <span>Doctor Dashboard</span>
                  <ArrowRight className="ml-auto h-3 w-3 text-muted-foreground" />
                </CommandItem>
                <CommandItem onSelect={() => runCommand(() => router.push('/dashboard/patient'))} className="rounded-xl cursor-pointer hover:bg-primary/10 transition-colors">
                  <User className="mr-2 h-4 w-4 text-purple-500" />
                  <span>Patient Dashboard</span>
                  <ArrowRight className="ml-auto h-3 w-3 text-muted-foreground" />
                </CommandItem>
              </CommandGroup>

              {doctors.length > 0 && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Doctors">
                    {doctors.slice(0, 5).map((doc) => (
                      <CommandItem
                        key={doc._id}
                        onSelect={() => runCommand(() => router.push(handleNavigationForRole()))}
                        className="rounded-xl cursor-pointer hover:bg-primary/10 transition-colors"
                      >
                        <Stethoscope className="mr-2 h-4 w-4 text-blue-500" />
                        <div>
                          <p className="font-medium">Dr. {doc.user?.name || doc.name}</p>
                          <p className="text-xs text-muted-foreground">{doc.specialization}</p>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}

              {patients.length > 0 && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Patients">
                    {patients.slice(0, 5).map((pat) => (
                      <CommandItem
                        key={pat._id}
                        onSelect={() => runCommand(() => router.push('/dashboard/admin'))}
                        className="rounded-xl cursor-pointer hover:bg-primary/10 transition-colors"
                      >
                        <User className="mr-2 h-4 w-4 text-purple-500" />
                        <div>
                          <p className="font-medium">{pat.user?.name || pat.name}</p>
                          <p className="text-xs text-muted-foreground">{pat.bloodGroup || 'N/A'} · {pat.gender}</p>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}

              {appointments.length > 0 && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Recent Appointments">
                    {appointments.slice(0, 4).map((apt) => (
                      <CommandItem
                        key={apt._id}
                        onSelect={() => runCommand(() => router.push(handleNavigationForRole()))}
                        className="rounded-xl cursor-pointer hover:bg-primary/10 transition-colors"
                      >
                        <Calendar className="mr-2 h-4 w-4 text-cyan-500" />
                        <div>
                          <p className="font-medium">{apt.reason || 'Consultation'}</p>
                          <p className="text-xs text-muted-foreground">
                            {apt.patient?.user?.name || apt.doctor?.user?.name || 'Appointment'} · {apt.status}
                          </p>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}

              <CommandSeparator />
              <CommandGroup heading="Pages">
                {[
                  { label: 'About Us', href: '/about', icon: User },
                  { label: 'Our Services', href: '/services', icon: Settings },
                  { label: 'Contact', href: '/contact', icon: ArrowRight },
                  { label: 'Login', href: '/login', icon: ArrowRight },
                  { label: 'Register', href: '/register', icon: ArrowRight },
                ].map(({ label, href, icon: Icon }) => (
                  <CommandItem key={href} onSelect={() => runCommand(() => router.push(href))} className="rounded-xl cursor-pointer hover:bg-primary/10 transition-colors">
                    <Icon className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span>{label}</span>
                    <ArrowRight className="ml-auto h-3 w-3 text-muted-foreground" />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default GlobalSearch;
