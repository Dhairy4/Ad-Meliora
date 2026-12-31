'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CONTACT_CHANNELS } from '../lib/contact';
import { LIMITS, TIME_SLOTS, validateBookCall, validateStartProject } from '../lib/validation';

function BookCallForm({ onClose }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    notes: '',
    preferredTime: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [status, setStatus] = useState('idle');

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

  const handleNext = () => {
    const { errors: validationErrors } = validateBookCall(formData);
    if (step === 1) {
      if (validationErrors.name) {
        setErrors({ name: validationErrors.name });
        return;
      }
      setErrors({});
      setStep(2);
      return;
    }
    if (step === 2) {
      if (validationErrors.phone) {
        setErrors({ phone: validationErrors.phone });
        return;
      }
      setErrors({});
      setStep(3);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { valid, errors: validationErrors } = validateBookCall(formData);
    if (!valid) {
      setErrors(validationErrors);
      if (validationErrors.name) setStep(1);
      else if (validationErrors.phone) setStep(2);
      else setStep(3);
      return;
    }
    setErrors({});
    setServerError('');
    setStatus('loading');
    try {
      const res = await fetch('/api/book-consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed');
      }
      setStatus('success');
      setFormData({ name: '', phone: '', notes: '', preferredTime: '' });
      setStep(1);
    } catch (err) {
      setServerError(err?.message && err.message !== 'Failed' ? err.message : '');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="p-6 rounded-xl border-[2.5px] border-ink bg-[#FBF3E4] text-center flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-brut-cyan-bright border-2 border-ink flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl text-ink">call</span>
        </div>
        <h3 className="font-brut font-extrabold text-xl uppercase text-ink">
          We&apos;ve got your number!
        </h3>
        <p className="font-body text-sm font-medium text-ink/80 max-w-xs">
          Our team will give you a call soon. Keep your phone handy.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="brut-btn-rect bg-brut-cyan-bright text-ink text-xs uppercase px-5 py-2.5 mt-2"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-1">
        {[1, 2, 3].map((s) => (
          <span
            key={s}
            className={`h-2 flex-1 rounded-full border border-ink ${
              step >= s ? 'bg-brut-cyan-bright' : 'bg-white'
            }`}
          />
        ))}
        <span className="font-brut text-[11px] font-extrabold uppercase text-ink/70 ml-1">
          Step {step} / 3
        </span>
      </div>

      {step === 1 && (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="modal-call-name" className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink">
              Your Name <span className="text-primary-teal">*</span>
            </label>
            <input
              id="modal-call-name"
              name="name"
              type="text"
              maxLength={LIMITS.name}
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Aarav Sharma"
              className="w-full px-3.5 py-2.5 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan"
            />
            {errors.name && <p className="text-xs font-bold text-red-600">{errors.name}</p>}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="brut-btn-rect bg-brut-cyan-bright text-ink text-xs uppercase px-5 py-3 mt-1"
          >
            Next
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="modal-call-phone" className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink">
              Phone Number <span className="text-primary-teal">*</span>
            </label>
            <input
              id="modal-call-phone"
              name="phone"
              type="tel"
              maxLength={LIMITS.phone}
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan"
            />
            {errors.phone && <p className="text-xs font-bold text-red-600">{errors.phone}</p>}
          </div>

          <div className="flex gap-3 mt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="brut-btn-rect bg-white text-ink text-xs uppercase px-4 py-3"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="brut-btn-rect flex-1 bg-brut-cyan-bright text-ink text-xs uppercase px-5 py-3"
            >
              Next
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <div className="p-3 rounded-xl border-2 border-ink bg-[#FBF3E4] text-xs font-body font-semibold text-ink">
            Calling <span className="font-extrabold">{formData.name}</span> at{' '}
            <span className="font-extrabold">{formData.phone}</span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="modal-call-notes" className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink">
              Quick note (optional)
            </label>
            <textarea
              id="modal-call-notes"
              name="notes"
              rows={3}
              maxLength={LIMITS.notes}
              value={formData.notes}
              onChange={handleChange}
              placeholder="e.g. Looking to automate support..."
              className="w-full px-3.5 py-2.5 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan resize-y"
            />
            {errors.notes && <p className="text-xs font-bold text-red-600">{errors.notes}</p>}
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
                    className={`px-3 py-2 rounded-xl border-2 border-ink font-brut text-xs font-bold transition-all ${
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
            {errors.preferredTime && <p className="text-xs font-bold text-red-600">{errors.preferredTime}</p>}
          </div>

          {status === 'error' && (
            <p className="text-xs font-bold text-red-600">{serverError || 'Something went wrong. Please try again.'}</p>
          )}

          <div className="flex gap-3 mt-1">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="brut-btn-rect bg-white text-ink text-xs uppercase px-4 py-3"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={status === 'loading'}
              className="brut-btn-rect flex-1 bg-brut-cyan-bright text-ink text-xs uppercase px-5 py-3 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-base">phone_in_talk</span>
              {status === 'loading' ? 'Sending...' : 'Call Me Back'}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

function StartProjectForm({ onClose }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    lookingFor: '',
    phone: '',
    email: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [status, setStatus] = useState('idle');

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

  const handleNext = () => {
    const { errors: validationErrors } = validateStartProject(formData);
    if (step === 1 && validationErrors.name) {
      setErrors({ name: validationErrors.name });
      return;
    }
    if (step === 2 && validationErrors.lookingFor) {
      setErrors({ lookingFor: validationErrors.lookingFor });
      return;
    }
    if (step === 3 && validationErrors.phone) {
      setErrors({ phone: validationErrors.phone });
      return;
    }
    setErrors({});
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { valid, errors: validationErrors } = validateStartProject(formData);
    if (!valid) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setServerError('');
    setStatus('loading');
    try {
      const res = await fetch('/api/start-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed');
      }
      setStatus('success');
      setFormData({ name: '', lookingFor: '', phone: '', email: '' });
      setStep(1);
    } catch (err) {
      setServerError(err?.message && err.message !== 'Failed' ? err.message : '');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="p-6 rounded-xl border-[2.5px] border-ink bg-[#FBF3E4] text-center flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-brut-cyan-bright border-2 border-ink flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl text-ink">check</span>
        </div>
        <h3 className="font-brut font-extrabold text-xl uppercase text-ink">
          Brief Received!
        </h3>
        <p className="font-body text-sm font-medium text-ink/80 max-w-xs">
          Thanks for sharing your project details. We&apos;ll reach out via phone or email shortly.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="brut-btn-rect bg-brut-cyan-bright text-ink text-xs uppercase px-5 py-2.5 mt-2"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-1">
        {[1, 2, 3, 4].map((s) => (
          <span
            key={s}
            className={`h-2 flex-1 rounded-full border border-ink ${
              step >= s ? 'bg-brut-cyan-bright' : 'bg-white'
            }`}
          />
        ))}
        <span className="font-brut text-[11px] font-extrabold uppercase text-ink/70 ml-1">
          Step {step} / 4
        </span>
      </div>

      {step === 1 && (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="modal-proj-name" className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink">
              Your Name <span className="text-primary-teal">*</span>
            </label>
            <input
              id="modal-proj-name"
              name="name"
              type="text"
              maxLength={LIMITS.name}
              value={formData.name}
              onChange={handleChange}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan"
            />
            {errors.name && <p className="text-xs font-bold text-red-600">{errors.name}</p>}
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="brut-btn-rect bg-brut-cyan-bright text-ink text-xs uppercase px-5 py-3 mt-1"
          >
            Next
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="modal-proj-looking" className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink">
              What are you looking for? <span className="text-primary-teal">*</span>
            </label>
            <textarea
              id="modal-proj-looking"
              name="lookingFor"
              rows={3}
              maxLength={LIMITS.lookingFor}
              value={formData.lookingFor}
              onChange={handleChange}
              placeholder="e.g. Custom website, AI support assistant, automation..."
              className="w-full px-3.5 py-2.5 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan resize-y"
            />
            {errors.lookingFor && <p className="text-xs font-bold text-red-600">{errors.lookingFor}</p>}
          </div>
          <div className="flex gap-3 mt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="brut-btn-rect bg-white text-ink text-xs uppercase px-4 py-3"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="brut-btn-rect flex-1 bg-brut-cyan-bright text-ink text-xs uppercase px-5 py-3"
            >
              Next
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="modal-proj-phone" className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink">
              Phone Number <span className="text-primary-teal">*</span>
            </label>
            <input
              id="modal-proj-phone"
              name="phone"
              type="tel"
              maxLength={LIMITS.phone}
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan"
            />
            {errors.phone && <p className="text-xs font-bold text-red-600">{errors.phone}</p>}
          </div>
          <div className="flex gap-3 mt-1">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="brut-btn-rect bg-white text-ink text-xs uppercase px-4 py-3"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="brut-btn-rect flex-1 bg-brut-cyan-bright text-ink text-xs uppercase px-5 py-3"
            >
              Next
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
        </>
      )}

      {step === 4 && (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="modal-proj-email" className="font-brut text-xs font-extrabold uppercase tracking-wider text-ink">
              Email Address <span className="text-primary-teal">*</span>
            </label>
            <input
              id="modal-proj-email"
              name="email"
              type="email"
              maxLength={LIMITS.email}
              value={formData.email}
              onChange={handleChange}
              placeholder="you@company.com"
              className="w-full px-3.5 py-2.5 rounded-xl border-[2.5px] border-ink bg-white font-body text-sm font-semibold text-ink placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-brut-cyan"
            />
            {errors.email && <p className="text-xs font-bold text-red-600">{errors.email}</p>}
          </div>

          {status === 'error' && (
            <p className="text-xs font-bold text-red-600">{serverError || 'Something went wrong. Please try again.'}</p>
          )}

          <div className="flex gap-3 mt-1">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="brut-btn-rect bg-white text-ink text-xs uppercase px-4 py-3"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={status === 'loading'}
              className="brut-btn-rect flex-1 bg-brut-cyan-bright text-ink text-xs uppercase px-5 py-3 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-base">rocket_launch</span>
              {status === 'loading' ? 'Submitting...' : 'Submit Project'}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

export default function ActionModals({ activeModal, onClose }) {
  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, onClose]);

  return (
    <AnimatePresence>
      {activeModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="brut-card w-full max-w-lg p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full border-2 border-ink bg-white flex items-center justify-center text-ink hover:bg-brut-cyan transition-colors"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>

            {activeModal === 'contact' ? (
              <>
                <span className="inline-block bg-brut-cyan-bright border-2 border-ink rounded-full px-3 py-0.5 text-[10px] font-brut font-extrabold uppercase tracking-wider text-ink mb-2">
                  Get in Touch
                </span>
                <h2 className="font-display text-2xl sm:text-3xl text-ink leading-tight">
                  Contact us
                </h2>
                <p className="mt-1 mb-5 font-body text-xs sm:text-sm font-semibold text-ink/75">
                  Reach out directly on your preferred channel — we reply fast.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {CONTACT_CHANNELS.map((ch) => (
                    <a
                      key={ch.id}
                      href={ch.href}
                      target={ch.external ? '_blank' : undefined}
                      rel={ch.external ? 'noopener noreferrer' : undefined}
                      className="brut-btn-rect bg-white hover:bg-brut-cyan text-ink text-xs uppercase px-4 py-3.5 justify-between no-underline"
                    >
                      <span className="font-extrabold">{ch.label}</span>
                      <span className="material-symbols-outlined text-base">arrow_outward</span>
                    </a>
                  ))}
                </div>
              </>
            ) : activeModal === 'book-call' ? (
              <>
                <span className="inline-block bg-brut-cyan-bright border-2 border-ink rounded-full px-3 py-0.5 text-[10px] font-brut font-extrabold uppercase tracking-wider text-ink mb-2">
                  Quick Callback
                </span>
                <h2 className="font-display text-2xl sm:text-3xl text-ink leading-tight">
                  Book a call
                </h2>
                <p className="mt-1 mb-5 font-body text-xs sm:text-sm font-semibold text-ink/75">
                  Give your number — we will call you back shortly.
                </p>
                <BookCallForm onClose={onClose} />
              </>
            ) : (
              <>
                <span className="inline-block bg-brut-cyan-bright border-2 border-ink rounded-full px-3 py-0.5 text-[10px] font-brut font-extrabold uppercase tracking-wider text-ink mb-2">
                  Project Brief
                </span>
                <h2 className="font-display text-2xl sm:text-3xl text-ink leading-tight">
                  Start a project
                </h2>
                <p className="mt-1 mb-5 font-body text-xs sm:text-sm font-semibold text-ink/75">
                  Tell us what you&apos;re looking for and how to reach you.
                </p>
                <StartProjectForm onClose={onClose} />
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
