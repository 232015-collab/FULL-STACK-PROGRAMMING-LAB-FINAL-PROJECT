import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import {
  Shield, Heart, Users, Zap, Lock, Award, CheckCircle2,
  Stethoscope, Activity, ArrowRight, Globe, Database, Code2
} from 'lucide-react';

export const metadata = {
  title: 'About SecureCare — Our Mission & Team',
  description: 'Learn about SecureCare, the premier healthcare management platform connecting patients with world-class specialists through secure, intelligent technology.',
};

const team = [
  { role: 'Chief Medical Officer', name: 'Dr. Sarah Chen', spec: 'Cardiology', yrs: '15+ years' },
  { role: 'Chief Technology Officer', name: 'James Patel', spec: 'Healthcare IT', yrs: '12+ years' },
  { role: 'Head of Patient Experience', name: 'Dr. Amara Osei', spec: 'Internal Medicine', yrs: '10+ years' },
  { role: 'Lead Security Engineer', name: 'Riya Sharma', spec: 'Cybersecurity', yrs: '8+ years' },
];

const techStack = [
  { name: 'Next.js 16', desc: 'Server-side rendering & edge optimization', icon: Code2, color: 'text-blue-500' },
  { name: 'MongoDB Atlas', desc: 'Distributed, HIPAA-compliant data storage', icon: Database, color: 'text-emerald-500' },
  { name: 'JWT + Bcrypt', desc: 'Military-grade authentication & encryption', icon: Lock, color: 'text-amber-500' },
  { name: 'Node.js Express', desc: 'High-performance RESTful API backend', icon: Zap, color: 'text-purple-500' },
  { name: 'Vercel Edge', desc: 'Global CDN with 99.99% uptime SLA', icon: Globe, color: 'text-cyan-500' },
  { name: 'React Query', desc: 'Real-time data synchronization & caching', icon: Activity, color: 'text-rose-500' },
];

const values = [
  { icon: Shield, title: 'Security First', desc: 'Every feature is built with HIPAA compliance and end-to-end encryption as the foundation.' },
  { icon: Heart, title: 'Patient-Centered', desc: 'We design every workflow around the patient experience — making healthcare simple and stress-free.' },
  { icon: Zap, title: 'Innovation Driven', desc: 'We continuously push the boundaries of healthcare technology to deliver the most advanced features.' },
  { icon: Award, title: 'Clinical Excellence', desc: 'Our network of verified specialists maintains the highest standards of medical practice and ethics.' },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <section className="relative px-4 pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-radial from-primary/15 via-primary/5 to-transparent rounded-full blur-3xl" />
        </div>
        <div className="container max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-8">
            <Shield className="h-4 w-4" /> About SecureCare
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground mb-6">
            Healthcare Technology{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-400 to-purple-500">
              Reimagined
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            SecureCare was founded with a singular mission: to make premium healthcare accessible, transparent, and secure for every patient and clinician.
          </p>
        </div>
      </section>

      {/* Mission Stats */}
      <section className="border-y border-border/50 bg-muted/20 py-12 px-4">
        <div className="container max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '2021', label: 'Founded' },
              { value: '50K+', label: 'Patients Served' },
              { value: '500+', label: 'Verified Doctors' },
              { value: '99.9%', label: 'System Uptime' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-3xl md:text-4xl font-extrabold text-foreground">{value}</p>
                <p className="text-sm font-medium text-muted-foreground mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-24 px-4">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary font-bold uppercase tracking-widest text-sm mb-3">Our Principles</p>
            <h2 className="text-4xl font-extrabold text-foreground tracking-tight">What Drives Us</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {values.map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="glass-card group">
                <CardContent className="p-8 flex gap-5">
                  <div className="p-3 bg-primary/10 rounded-xl h-fit group-hover:scale-110 transition-transform">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-20 px-4 bg-muted/20 border-y border-border/40">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary font-bold uppercase tracking-widest text-sm mb-3">Built on Modern Infrastructure</p>
            <h2 className="text-4xl font-extrabold text-foreground tracking-tight">Our Technology Stack</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {techStack.map(({ name, desc, icon: Icon, color }) => (
              <div key={name} className="glass-card p-6 rounded-2xl flex items-start gap-4 group hover:border-primary/30 transition-all">
                <div className="p-2.5 bg-card rounded-xl border border-border/50 group-hover:scale-110 transition-transform">
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <div>
                  <p className="font-bold text-foreground">{name}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="py-24 px-4">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary font-bold uppercase tracking-widest text-sm mb-3">The People Behind It</p>
            <h2 className="text-4xl font-extrabold text-foreground tracking-tight">Leadership Team</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {team.map((member) => (
              <Card key={member.name} className="glass-card group text-center">
                <CardContent className="p-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-cyan-500 mx-auto mb-4 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Stethoscope className="h-8 w-8 text-white" />
                  </div>
                  <p className="font-bold text-foreground">{member.name}</p>
                  <p className="text-sm text-primary font-medium mt-0.5">{member.role}</p>
                  <p className="text-xs text-muted-foreground mt-1">{member.spec} · {member.yrs}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="container max-w-4xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden p-10 text-center bg-gradient-to-br from-primary/20 via-cyan-500/10 to-purple-500/20 border border-primary/20">
            <div className="absolute inset-0 -z-10 bg-card/50 backdrop-blur-xl" />
            <Shield className="h-10 w-10 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-extrabold text-foreground mb-3">Join the SecureCare Family</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Experience healthcare management that truly puts you first.</p>
            <Link href="/register"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 rounded-full font-bold text-base hover:bg-primary/90 hover:-translate-y-0.5 transition-all shadow-lg hover:shadow-primary/30">
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/50 py-6 px-4 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} SecureCare Healthcare System. All rights reserved.</p>
      </footer>
    </div>
  );
}
