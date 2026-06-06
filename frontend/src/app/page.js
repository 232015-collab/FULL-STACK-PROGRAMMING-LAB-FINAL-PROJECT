'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  Shield, Calendar, Stethoscope, Heart, Activity,
  Clock, Users, Lock, ArrowRight, CheckCircle2,
  Zap, Star, ChevronRight, Quote, HelpCircle
} from 'lucide-react';

const features = [
  {
    icon: Calendar,
    title: 'Smart Scheduling',
    description: 'Book appointments with any specialist in seconds. Real-time availability, instant confirmations.',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    icon: Heart,
    title: 'Medical Records',
    description: 'Your complete health history in one place. Prescriptions, diagnoses, and visit logs securely stored.',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
  },
  {
    icon: Stethoscope,
    title: 'Expert Clinicians',
    description: 'Access a curated network of verified specialists across cardiology, neurology, and more.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: Activity,
    title: 'Treatment Tracking',
    description: 'Monitor ongoing treatment plans, physical checkups, and medication schedules in real time.',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
  },
  {
    icon: Lock,
    title: 'Privacy First',
    description: 'Enterprise-grade encryption, JWT auth, and rate limiting keep your data exclusively yours.',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
  },
  {
    icon: Clock,
    title: 'Follow-Up Reminders',
    description: 'Never miss a checkup. Automated reminders for medication schedules and follow-up appointments.',
    color: 'text-cyan-500',
    bg: 'bg-cyan-500/10',
  },
];

const stats = [
  { value: '10,000+', label: 'Patients Served', icon: Users },
  { value: '500+', label: 'Verified Doctors', icon: Stethoscope },
  { value: '99.9%', label: 'Uptime SLA', icon: Zap },
  { value: '4.9★', label: 'Patient Rating', icon: Star },
];

const specializations = [
  'Cardiology', 'Neurology', 'Oncology', 'Pediatrics',
  'Orthopedics', 'Dermatology', 'Psychiatry', 'General Practice',
];

const testimonials = [
  {
    name: 'Sarah M.',
    role: 'Patient',
    avatar: 'SM',
    rating: 5,
    text: 'SecureCare completely transformed how I manage my health. Booking appointments is effortless, and I always know the status of my treatments in real time.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    name: 'Dr. James Patel',
    role: 'Cardiologist',
    avatar: 'JP',
    rating: 5,
    text: 'As a doctor, I finally have a platform that keeps my patient records organized and my schedule clear. The prescription PDF feature saves me so much time every day.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    name: 'Linda Chen',
    role: 'Patient',
    avatar: 'LC',
    rating: 5,
    text: 'The medication tracker is a game-changer. I never forget a dose, and the medical timeline gives me a clear view of my entire health journey.',
    color: 'from-purple-500 to-violet-500',
  },
  {
    name: 'Dr. Amara Osei',
    role: 'General Practitioner',
    avatar: 'AO',
    rating: 5,
    text: 'The admin dashboard analytics help me identify trends in my patient population instantly. SecureCare is built for modern medicine.',
    color: 'from-amber-500 to-orange-500',
  },
];

const faqs = [
  {
    q: 'Is SecureCare free to use?',
    a: 'Yes! Patients can register and use all core features completely free — appointment booking, medical timeline, and medication tracker. Clinical Pro and Enterprise plans are available for doctors and hospitals.',
  },
  {
    q: 'How do I book my first appointment?',
    a: 'Register as a patient, go to your Patient Dashboard, click the "Book" tab, select your preferred doctor, date, and time slot, then submit. You\'ll receive a confirmation once an admin approves it.',
  },
  {
    q: 'Is my health data secure?',
    a: 'Absolutely. We use JWT authentication, bcrypt password hashing, MongoDB query sanitization, Helmet security headers, and XSS protection. Your data is never shared without your consent.',
  },
  {
    q: 'Can doctors issue digital prescriptions?',
    a: 'Yes! Doctors can log prescriptions directly from the platform and generate a professionally branded PDF prescription that patients can download at any time.',
  },
  {
    q: 'How does the medication tracker work?',
    a: 'Once your doctor prescribes medication, it automatically appears in your Medication Tracker widget on your Patient Dashboard. It shows dosage, frequency, and duration at a glance.',
  },
  {
    q: 'Can I access SecureCare on mobile?',
    a: 'SecureCare is fully responsive and works beautifully on all modern browsers and devices — desktop, tablet, and mobile.',
  },
];

const footerLinks = {
  Product: [
    { label: 'About Us', href: '/about' },
    { label: 'Services', href: '/services' },
    { label: 'Contact', href: '/contact' },
  ],
  Platform: [
    { label: 'Patient Portal', href: '/dashboard/patient' },
    { label: 'Doctor Portal', href: '/dashboard/doctor' },
    { label: 'Admin Portal', href: '/dashboard/admin' },
  ],
  Account: [
    { label: 'Login', href: '/login' },
    { label: 'Register', href: '/register' },
  ],
};

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen overflow-hidden">

      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center text-center px-4 pt-24 pb-32 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-gradient-radial from-primary/20 via-primary/5 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-8 animate-pulse">
          <Shield className="h-4 w-4" />
          Trusted by Healthcare Providers Worldwide
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground max-w-5xl leading-tight mb-6">
          Healthcare Management{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-400 to-purple-500">
            Reimagined
          </span>
        </h1>

        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          SecureCare connects patients with world-class specialists through a secure, intelligent platform.
          Book appointments, track treatments, and manage your health — all in one place.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link href="/register">
            <Button size="lg" className="rounded-full px-8 h-14 text-base font-bold shadow-xl hover:shadow-primary/30 hover:-translate-y-1 transition-all gap-2">
              Get Started Free <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-base font-bold hover:-translate-y-1 transition-all gap-2 border-border/60 hover:border-primary/50">
              Sign In <ChevronRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>

        {/* Trust indicators */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
          {['No credit card required', 'HIPAA compliant', 'End-to-end encrypted', '24/7 support'].map(t => (
            <div key={t} className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              {t}
            </div>
          ))}
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-border/50 bg-muted/20 backdrop-blur-sm py-12">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ value, label, icon: Icon }) => (
              <div key={label} className="flex flex-col items-center text-center gap-2">
                <div className="p-3 bg-primary/10 rounded-xl mb-1">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <p className="text-3xl md:text-4xl font-extrabold text-foreground">{value}</p>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-4">
        <div className="container max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary font-bold uppercase tracking-widest text-sm mb-3">Everything You Need</p>
            <h2 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">
              A Platform Built for <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-400">Modern Healthcare</span>
            </h2>
            <p className="text-lg text-muted-foreground mt-4 max-w-2xl mx-auto">
              Every feature designed to improve patient outcomes and streamline clinical workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description, color, bg }) => (
              <Card key={title} className="glass-card group cursor-default">
                <CardContent className="p-8">
                  <div className={`inline-flex p-3 rounded-xl ${bg} mb-5 transition-transform duration-300 group-hover:scale-110`}>
                    <Icon className={`h-7 w-7 ${color}`} />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Specializations */}
      <section className="py-20 px-4 bg-muted/20 border-y border-border/40">
        <div className="container max-w-5xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
            Specializations Available
          </h2>
          <p className="text-muted-foreground mb-12 max-w-xl mx-auto">
            Our network of board-certified physicians covers all major medical disciplines.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {specializations.map(spec => (
              <div
                key={spec}
                className="px-5 py-2.5 rounded-full bg-card border border-border/60 text-sm font-semibold text-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all cursor-default"
              >
                {spec}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4">
        <div className="container max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary font-bold uppercase tracking-widest text-sm mb-3">Simple Process</p>
            <h2 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">
              Healthcare in 3 Steps
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create Your Profile', desc: 'Register as a patient in under 2 minutes. Your medical card is instantly generated.', icon: Users },
              { step: '02', title: 'Book an Appointment', desc: 'Browse available doctors, pick a time slot, and submit your consultation request.', icon: Calendar },
              { step: '03', title: 'Get Expert Care', desc: 'Your doctor reviews your case, manages your treatment, and keeps your records updated.', icon: Heart },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="flex flex-col items-center text-center">
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <Icon className="h-9 w-9 text-primary" />
                  </div>
                  <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-black flex items-center justify-center shadow-lg">
                    {step}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{title}</h3>
                <p className="text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 bg-muted/20 border-y border-border/40">
        <div className="container max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary font-bold uppercase tracking-widest text-sm mb-3">What People Say</p>
            <h2 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">
              Loved by Patients &amp; Clinicians
            </h2>
            <p className="text-lg text-muted-foreground mt-4 max-w-xl mx-auto">
              Real feedback from the people who use SecureCare every day.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((t) => (
              <Card key={t.name} className="glass-card group hover:border-primary/20 transition-all duration-300">
                <CardContent className="p-8">
                  <div className="flex items-start gap-4 mb-5">
                    {/* Avatar */}
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-bold text-sm shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                      {t.avatar}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-foreground">{t.name}</p>
                      <p className="text-sm text-primary font-medium">{t.role}</p>
                      {/* Stars */}
                      <div className="flex gap-0.5 mt-1">
                        {Array.from({ length: t.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <Quote className="h-6 w-6 text-primary/30 shrink-0" />
                  </div>
                  <p className="text-muted-foreground leading-relaxed italic">&ldquo;{t.text}&rdquo;</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 px-4">
        <div className="container max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6">
              <HelpCircle className="h-4 w-4" /> FAQ
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-muted-foreground mt-4">
              Everything you need to know about SecureCare.
            </p>
          </div>
          <Card className="glass-card">
            <CardContent className="p-6">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, i) => (
                  <AccordionItem key={i} value={`faq-${i}`}>
                    <AccordionTrigger className="text-left text-sm font-semibold text-foreground">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-sm leading-relaxed">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4 bg-muted/20 border-t border-border/40">
        <div className="container max-w-4xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden p-12 text-center bg-gradient-to-br from-primary/20 via-cyan-500/10 to-purple-500/20 border border-primary/20 shadow-2xl">
            <div className="absolute inset-0 -z-10 bg-card/50 backdrop-blur-xl" />
            <Shield className="h-12 w-12 text-primary mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
              Your Health, Secured.
            </h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-xl mx-auto">
              Join thousands of patients and clinicians already using SecureCare to transform healthcare delivery.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="rounded-full px-10 h-14 text-base font-bold shadow-xl hover:shadow-primary/30 hover:-translate-y-1 transition-all gap-2">
                  Start for Free <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/services">
                <Button size="lg" variant="outline" className="rounded-full px-10 h-14 text-base font-bold hover:-translate-y-1 transition-all gap-2">
                  Explore Services
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12 px-4">
        <div className="container max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-primary/10 rounded-lg">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <span className="font-bold text-lg text-foreground">SecureCare</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Premium healthcare management platform connecting patients with world-class specialists.
              </p>
            </div>

            {/* Link columns */}
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category}>
                <p className="font-bold text-foreground text-sm uppercase tracking-wider mb-4">{category}</p>
                <ul className="space-y-2.5">
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="text-sm text-muted-foreground hover:text-foreground hover:text-primary transition-colors"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-border/50 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} SecureCare Healthcare System. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
              <Link href="/services" className="hover:text-foreground transition-colors">Services</Link>
              <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
