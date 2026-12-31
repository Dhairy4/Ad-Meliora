'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Footer from '../../components/footer';
import { LIMITS, TIME_SLOTS, validateBookCall } from '../../lib/validation';

export default function BookConsultation() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    notes: '',
    preferredTime: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { valid, errors: validationErrors } = validateBookCall(formData);
    if (!valid) {
      setErrors(validationErrors);
      setStatus('idle');
      return;
    }

    setErrors({});
    setServerError('');
    setStatus('loading');
    try {
      const response = await fetch('/api/book-consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'API request failed');
      }

      setStatus('success');
      setFormData({ name: '', phone: '', notes: '', preferredTime: '' });
    } catch (err) {
      console.error('Error submitting callback request:', err);
      setServerError(err?.message && err.message !== 'API request failed' ? err.message : '');
      setStatus('error');
    }
  };

  return (
    <main className="brut-page min-h-screen relative overflow-x-hidden flex flex-col">
      <div className="brut-grid-bg" aria-hidden="true" />

      <div className="relative z-10 flex-1 max-w-[760px] w-full mx-auto px-5 md:px-8 pt-28 pb-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-brut text-xs font-bold uppercase tracking-wider text-ink no-underline hover:underline mb-6"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Back to Home
        </Link>

        <div className="brut-card p-6 sm:p-8 md:p-10">
          <div className="inline-block bg-brut-cyan-bright border-2 border-ink rounded-full px-3.5 py-1 text-[11px] font-brut font-extrabold uppercase tracking-wider text-ink mb-4">
            Quick Callback
          </div>

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-ink leading-tight">
            Book a call
          </h1>
          <p className="mt-2 font-body text-sm sm:text-base font-semibold text-ink/80">
            Give your number — we will call you back shortly. No endless scheduling links.
          </p>

          {status === 'success' ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="mt-8 p-6 rounded-xl border-[2.5px] border-ink bg-[#FBF3E4] text-center flex flex-col items-center gap-3"
            >
              <div className="w-12 h-12 rounded-full bg-brut-cyan-bright border-2 border-ink flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl text-ink">call</span>
              </div>
              <h2 className="font-brut font-extrabold text-xl uppercase text-ink">
                We&apos;ve got your number!
              </h2>
              <p className="font-body text-sm font-medium text-ink/80 max-w-sm">
                Our team will give you a call soon. Keep your phone handy.
              </p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="brut-btn-rect bg-white text-ink text-xs uppercase px-5 py-2.5 mt-2"
              >
                Request Another Call
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5" noValidate>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="name"
                  className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink"
                >
                  Your Name <span className="text-primary-teal">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  maxLength={LIMITS.name}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-4 py-3 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan"
                />
                {errors.name && (
                  <p className="text-xs font-bold text-red-600">{errors.name}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="phone"
                  className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink"
                >
                  Phone Number <span className="text-primary-teal">*</span>
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  maxLength={LIMITS.phone}
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan"
                />
                {errors.phone && (
                  <p className="text-xs font-bold text-red-600">{errors.phone}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="notes"
                  className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink"
                >
                  Quick note (optional)
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  maxLength={LIMITS.notes}
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="e.g. Looking to automate support..."
                  className="w-full px-4 py-3 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan resize-y"
                />
                {errors.notes && (
                  <p className="text-xs font-bold text-red-600">{errors.notes}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink">
                  Preferred Time (optional)
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Preferred time interval">
                  {TIME_SLOTS.map((slot) => {
                    const selected = formData.preferredTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            preferredTime: selected ? '' : slot,
                          }));
                          if (errors.preferredTime) {
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.preferredTime;
                              return next;
                            });
                          }
                        }}
                        className={`px-3.5 py-2 rounded-xl border-2 border-ink font-brut text-xs font-bold transition-all ${
                          selected
                            ? 'bg-brut-cyan text-ink shadow-[2px_2px_0_#141414]'
                            : 'bg-white text-ink hover:bg-canvas/50'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
                {errors.preferredTime && (
                  <p className="text-xs font-bold text-red-600">{errors.preferredTime}</p>
                )}
              </div>

              {status === 'error' && (
                <p className="text-xs font-bold text-red-600">
                  {serverError || 'Something went wrong while submitting. Please try again.'}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="brut-btn-rect bg-brut-cyan-bright text-ink text-sm uppercase px-6 py-3.5 mt-1 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-lg">phone_in_talk</span>
                {status === 'loading' ? 'Sending...' : 'Call Me Back'}
              </button>
            </form>
          )}
        </div>
      </div>

      <Footer />
    </main>
  );
}
