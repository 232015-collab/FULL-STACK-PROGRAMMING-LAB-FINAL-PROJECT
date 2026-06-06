import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Calendar, Heart, Stethoscope, Shield, Activity, Bell,
  FileText, Pill, Users, CheckCircle2, ArrowRight, Clock, Zap
} from 'lucide-react';

export const metadata = {
  title: 'SecureCare Services — Complete Healthcare Solutions',
  description: 'Explore SecureCare\'s comprehensive healthcare services: appointment booking, treatment tracking, prescriptions, analytics, and more.',
};

const services = [
  {
    icon: Calendar,
    title: 'Smart Appointment Booking',
    description: 'Book consultations with verified specialists in seconds. Choose from available time slots, receive instant confirmations, and get automated reminders.',
    features: ['Real-time availability', 'Instant confirmations', '24-hour reminders', 'Easy rescheduling'],
    color: 'from-blue-500/20 to-blue-600/10',
    iconColor: 'text-blue-500',
    badge: 'Core',
  },
  {
    icon: Heart,
    title: 'Treatment Management',
    description: 'Complete treatment lifecycle management from initial consultation through discharge, with detailed visit logs and outcome tracking.',
    features: ['Visit documentation', 'Progress tracking', 'Status updates', 'Treatment history'],
    color: 'from-rose-500/20 to-rose-600/10',
    iconColor: 'text-rose-500',
    badge: 'Clinical',
  },
  {
    icon: Pill,
    title: 'Digital Prescriptions',
    description: 'Doctors issue verified digital prescriptions instantly. Patients receive PDF receipts, medication schedules, and dosage reminders automatically.',
    features: ['PDF generation', 'Medication schedules', 'Dosage tracking', 'Refill alerts'],
    color: 'from-emerald-500/20 to-emerald-600/10',
    iconColor: 'text-emerald-500',
    badge: 'Premium',
  },
  {
    icon: Activity,
    title: 'Health Analytics',
    description: 'Advanced data visualization for administrators and clinicians. Monitor patient trends, appointment volumes, and treatment outcomes in real-time.',
    features: ['Custom dashboards', 'Trend analysis', 'Export reports', 'KPI monitoring'],
    color: 'from-purple-500/20 to-purple-600/10',
    iconColor: 'text-purple-500',
    badge: 'Admin',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'Military-grade security with JWT authentication, bcrypt encryption, rate limiting, XSS protection, and MongoDB query sanitization.',
    features: ['JWT + Bcrypt', 'Rate limiting', 'XSS protection', 'HIPAA compliant'],
    color: 'from-amber-500/20 to-amber-600/10',
    iconColor: 'text-amber-500',
    badge: 'Security',
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    description: 'Multi-channel notification system with in-app alerts, HTML email notifications, and automated appointment reminders via cron jobs.',
    features: ['In-app notifications', 'HTML email alerts', 'Cron reminders', 'Follow-up pings'],
    color: 'from-cyan-500/20 to-cyan-600/10',
    iconColor: 'text-cyan-500',
    badge: 'Automation',
  },
];

const plans = [
  {
    name: 'Patient Free',
    price: '$0',
    period: '/forever',
    desc: 'Perfect for individuals managing their personal health',
    features: ['Appointment booking', 'Medical card', 'Health timeline', 'Medication tracker', 'Email notifications'],
    cta: 'Get Started',
    href: '/register',
    highlight: false,
  },
  {
    name: 'Clinical Pro',
    price: '$49',
    period: '/month',
    desc: 'Complete suite for doctors and medical practitioners',
    features: ['Everything in Free', 'Patient management', 'Digital prescriptions', 'PDF downloads', 'Calendar view', 'Treatment logging'],
    cta: 'Start Free Trial',
    href: '/register',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'pricing',
    desc: 'For hospitals and multi-specialty clinics at scale',
    features: ['Everything in Pro', 'Admin analytics', 'Activity audit logs', 'Priority support', 'Custom integrations', 'SLA guarantee'],
    cta: 'Contact Us',
    href: '/contact',
    highlight: false,
  },
];

export default function ServicesPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <section className="relative px-4 pt-24 pb-16 text-center overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-radial from-primary/15 to-transparent rounded-full blur-3xl" />
        </div>
        <div className="container max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-8">
            <Zap className="h-4 w-4" /> Our Services
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground mb-6">
            Everything You Need for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-400">
              Modern Healthcare
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            SecureCare delivers a complete healthcare ecosystem — from patient booking to clinical analytics.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 px-4">
        <div className="container max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map(({ icon: Icon, title, description, features, color, iconColor, badge }) => (
              <Card key={title} className="glass-card group hover:border-primary/30 transition-all overflow-hidden">
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${color.replace('/20', '').replace('/10', '')} opacity-60`} />
                <CardContent className="p-8">
                  <div className="flex items-start justify-between mb-5">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${color} group-hover:scale-110 transition-transform`}>
                      <Icon className={`h-6 w-6 ${iconColor}`} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-muted text-muted-foreground border border-border/50">{badge}</span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-5">{description}</p>
                  <ul className="space-y-1.5">
                    {features.map(f => (
                      <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 bg-muted/20 border-y border-border/40">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary font-bold uppercase tracking-widest text-sm mb-3">Simple Pricing</p>
            <h2 className="text-4xl font-extrabold text-foreground tracking-tight">Plans for Every Need</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">Start free, upgrade as you grow.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map(({ name, price, period, desc, features, cta, href, highlight }) => (
              <div
                key={name}
                className={`relative rounded-2xl p-8 border transition-all ${
                  highlight
                    ? 'bg-primary/10 border-primary/40 shadow-xl shadow-primary/10'
                    : 'glass-card border-border/50'
                }`}
              >
                {highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full shadow-lg">
                    Most Popular
                  </div>
                )}
                <p className="font-bold text-foreground text-lg">{name}</p>
                <div className="mt-3 mb-1">
                  <span className="text-4xl font-extrabold text-foreground">{price}</span>
                  <span className="text-muted-foreground text-sm ml-1">{period}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-6">{desc}</p>
                <ul className="space-y-2 mb-8">
                  {features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span className="text-foreground/80">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={href}
                  className={`flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl font-bold text-sm transition-all hover:-translate-y-0.5 ${
                    highlight
                      ? 'bg-primary text-primary-foreground shadow-md hover:shadow-primary/30'
                      : 'bg-muted text-foreground hover:bg-muted/80 border border-border/60'
                  }`}
                >
                  {cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border/50 py-6 px-4 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} SecureCare Healthcare System. All rights reserved.</p>
      </footer>
    </div>
  );
}
