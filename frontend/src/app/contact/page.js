'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Mail, Phone, MapPin, Send, MessageSquare, CheckCircle2, HelpCircle } from 'lucide-react';

const faqs = [
  {
    q: 'How do I book an appointment?',
    a: 'Register as a patient, navigate to your Patient Dashboard, and click on the "Book" tab. Select your preferred doctor, date, and time slot, then submit your request.',
  },
  {
    q: 'How long does appointment confirmation take?',
    a: 'Appointments are reviewed by admins and assigned to doctors within 24 hours. You will receive an email and in-app notification upon confirmation or rejection.',
  },
  {
    q: 'Can I download my prescription?',
    a: 'Yes! Your doctor can generate a digitally verified PDF prescription directly from the platform. You will be able to download it from your treatment history.',
  },
  {
    q: 'Is my medical data secure?',
    a: 'Absolutely. We use JWT authentication, bcrypt password hashing, MongoDB query sanitization, and XSS protection. All data is stored with enterprise-grade encryption.',
  },
  {
    q: 'Can I change my assigned doctor?',
    a: 'Contact your administrator or reach out via this form. Admins can re-assign your primary doctor directly from the admin dashboard.',
  },
  {
    q: 'What browsers and devices are supported?',
    a: 'SecureCare is fully responsive and works on all modern browsers (Chrome, Firefox, Safari, Edge) on both desktop and mobile devices.',
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1200));
    setSubmitted(true);
    setSubmitting(false);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <section className="relative px-4 pt-24 pb-16 text-center overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-radial from-primary/15 to-transparent rounded-full blur-3xl" />
        </div>
        <div className="container max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-8">
            <MessageSquare className="h-4 w-4" /> Contact Us
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground mb-6">
            We&apos;re Here to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-400">Help</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto">
            Have a question or need support? Reach out and our team will get back to you within 24 hours.
          </p>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="container max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Contact Info */}
            <div className="lg:col-span-2 space-y-5">
              {[
                { icon: Mail, title: 'Email Us', value: 'support@securecare.com', sub: 'Response within 24 hours', color: 'text-blue-500 bg-blue-500/10' },
                { icon: Phone, title: 'Call Us', value: '+1 (555) 000-0000', sub: 'Mon–Fri, 9AM – 6PM EST', color: 'text-emerald-500 bg-emerald-500/10' },
                { icon: MapPin, title: 'Visit Us', value: 'SecureCare Medical Plaza', sub: 'Suite 402, London, UK', color: 'text-purple-500 bg-purple-500/10' },
              ].map(({ icon: Icon, title, value, sub, color }) => (
                <Card key={title} className="glass-card">
                  <CardContent className="p-5 flex gap-4">
                    <div className={`p-3 rounded-xl ${color} h-fit`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-foreground">{title}</p>
                      <p className="text-sm font-semibold text-primary mt-0.5">{value}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Contact Form */}
            <Card className="glass-card lg:col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5 text-primary" /> Send a Message
                </CardTitle>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="flex flex-col items-center py-12 text-center">
                    <div className="p-4 bg-emerald-500/10 rounded-2xl mb-4">
                      <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">Message Sent!</h3>
                    <p className="text-muted-foreground max-w-sm">
                      Thank you for reaching out. Our team will review your message and respond within 24 hours.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="form-group !mb-0">
                        <label className="form-label">Your Name</label>
                        <input className="form-input" placeholder="Jane Doe" value={form.name}
                          onChange={e => setForm({ ...form, name: e.target.value })} required />
                      </div>
                      <div className="form-group !mb-0">
                        <label className="form-label">Email Address</label>
                        <input className="form-input" type="email" placeholder="jane@example.com" value={form.email}
                          onChange={e => setForm({ ...form, email: e.target.value })} required />
                      </div>
                    </div>
                    <div className="form-group !mb-0">
                      <label className="form-label">Subject</label>
                      <input className="form-input" placeholder="How can we help you?" value={form.subject}
                        onChange={e => setForm({ ...form, subject: e.target.value })} required />
                    </div>
                    <div className="form-group !mb-0">
                      <label className="form-label">Message</label>
                      <textarea className="form-textarea" rows={5} placeholder="Tell us more about your question or concern..." value={form.message}
                        onChange={e => setForm({ ...form, message: e.target.value })} required />
                    </div>
                    <Button type="submit" className="w-full h-12 rounded-xl gap-2 text-base font-bold shadow-lg hover:shadow-primary/20" disabled={submitting}>
                      {submitting ? 'Sending...' : <><Send className="h-4 w-4" /> Send Message</>}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4 bg-muted/20 border-y border-border/40">
        <div className="container max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6">
              <HelpCircle className="h-4 w-4" /> FAQ
            </div>
            <h2 className="text-4xl font-extrabold text-foreground tracking-tight">Frequently Asked Questions</h2>
          </div>
          <Card className="glass-card">
            <CardContent className="p-6">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, i) => (
                  <AccordionItem key={i} value={`item-${i}`}>
                    <AccordionTrigger className="text-left text-sm font-semibold text-foreground">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent>
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="border-t border-border/50 py-6 px-4 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} SecureCare Healthcare System. All rights reserved.</p>
      </footer>
    </div>
  );
}
