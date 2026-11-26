'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try { await api('/auth/login', { method: 'POST', json: { email, password } }); router.replace('/admin/dashboard'); }
    catch (err) { setError((err as Error).message); setBusy(false); }
  }
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <h1 className="font-serif text-3xl">Admin sign in</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <div><label htmlFor="email" className="label">Email</label><input id="email" type="email" autoComplete="username" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label htmlFor="pw" className="label">Password</label><input id="pw" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button disabled={busy} className="btn btn-primary w-full">{busy && <Loader2 size={16} className="animate-spin" />}Sign in</button>
      </form>
      <a href="/" className="mt-6 text-sm text-muted hover:text-ink">Back to the site</a>
    </main>
  );
}
