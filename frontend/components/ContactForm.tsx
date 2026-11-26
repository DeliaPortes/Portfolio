'use client';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api, ApiError } from '@/lib/api';

const empty = { full_name: '', email: '', subject: '', message: '', website: '' };

export default function ContactForm() {
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  function clientValidate() {
    const e: Record<string, string> = {};
    if (!f.full_name.trim()) e.full_name = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email address.';
    if (!f.subject.trim()) e.subject = 'Enter a subject.';
    if (f.message.trim().length < 10) e.message = 'Write at least 10 characters.';
    return e;
  }
  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setStatus(null);
    const e = clientValidate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await api('/messages', { method: 'POST', json: f });
      setF(empty);
      setStatus({ ok: true, text: 'Message sent. I will reply to your email address.' });
    } catch (err) {
      if (err instanceof ApiError) { setErrors(err.errors); setStatus({ ok: false, text: err.message }); }
      else setStatus({ ok: false, text: 'Something went wrong. Try again.' });
    } finally { setBusy(false); }
  }
  const field = (k: 'full_name' | 'email' | 'subject', label: string, type = 'text') => (
    <div>
      <label htmlFor={k} className="label">{label}</label>
      <input id={k} type={type} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}
        aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined} maxLength={190} />
      {errors[k] && <p id={`${k}-err`} className="mt-1 text-sm text-red-600 dark:text-red-400">{errors[k]}</p>}
    </div>
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {field('full_name', 'Full name')}
      {field('email', 'Email address', 'email')}
      {field('subject', 'Subject')}
      <div>
        <label htmlFor="message" className="label">Message</label>
        <textarea id="message" rows={6} className="input" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} maxLength={3000}
          aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-err' : undefined} />
        {errors.message && <p id="message-err" className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.message}</p>}
      </div>
      {/* Honeypot: hidden from people, bots tend to fill it */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></label>
      </div>
      <button type="submit" disabled={busy} className="btn btn-primary">{busy && <Loader2 size={16} className="animate-spin" />}{busy ? 'Sending' : 'Send message'}</button>
      {status && <p role="status" className={`text-sm ${status.ok ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{status.text}</p>}
    </form>
  );
}
