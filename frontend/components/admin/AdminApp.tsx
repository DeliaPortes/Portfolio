'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Trash2 } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import type { Message, Profile, Project, Certification } from '@/types';
import Crud, { FileUpload } from './Crud';

const tabs = ['Overview', 'Profile', 'Projects', 'Certifications', 'Education', 'Experience', 'Resume', 'Messages'] as const;
type Tab = (typeof tabs)[number];

export default function AdminApp() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('Overview');

  useEffect(() => { api<{ email: string }>('/auth/me').then((d) => setEmail(d.email)).catch(() => router.replace('/admin/login')); }, [router]);
  async function logout() { try { await api('/auth/logout', { method: 'POST' }); } finally { router.replace('/admin/login'); } }

  if (!email) return <p className="p-10 text-sm text-muted">Checking your session</p>;
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div><h1 className="font-serif text-2xl">Portfolio admin</h1><p className="text-sm text-muted">{email}</p></div>
        <div className="flex gap-3"><a href="/" className="btn btn-outline">View site</a><button onClick={logout} className="btn btn-outline">Log out</button></div>
      </div>
      <div role="tablist" className="mt-4 flex flex-wrap gap-1">
        {tabs.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1.5 text-sm ${tab === t ? 'bg-primary text-primary-ink' : 'text-muted hover:text-ink'}`}>{t}</button>
        ))}
      </div>
      <div className="mt-8">
        {tab === 'Overview' && <Overview />}
        {tab === 'Profile' && <ProfileForm />}
        {tab === 'Projects' && <Projects />}
        {tab === 'Certifications' && <Certs />}
        {tab === 'Education' && (
          <Crud endpoint="/education" noun="Education record" label={(r) => r.school} sub={(r) => `${r.program}, ${r.period}`}
            fields={[{ key: 'school', label: 'School or university', required: true }, { key: 'program', label: 'Program', required: true }, { key: 'period', label: 'Period (e.g. 2023 - Present)', required: true }, { key: 'details', label: 'Details', type: 'textarea' }, { key: 'sort_order', label: 'Order (lower shows first)', type: 'number' }]} />
        )}
        {tab === 'Experience' && (
          <Crud endpoint="/experience" noun="Experience" label={(r) => r.job_title} sub={(r) => `${r.organization}, ${r.period}`}
            fields={[{ key: 'job_title', label: 'Job title', required: true }, { key: 'organization', label: 'Company or organization', required: true }, { key: 'period', label: 'Employment period', required: true }, { key: 'location', label: 'Location' }, { key: 'responsibilities', label: 'Responsibilities', type: 'textarea' }, { key: 'skills_gained', label: 'Skills gained' }, { key: 'sort_order', label: 'Order (lower shows first)', type: 'number' }]} />
        )}
        {tab === 'Resume' && <ResumeTab />}
        {tab === 'Messages' && <Messages />}
      </div>
    </div>
  );
}

function Overview() {
  const [s, setS] = useState<any>(null);
  useEffect(() => { api('/stats').then(setS).catch(() => setS({ error: true })); }, []);
  if (!s) return <p className="text-sm text-muted">Loading</p>;
  if (s.error) return <p className="text-sm text-red-600">Could not load the overview.</p>;
  const stat = (l: string, v: number) => <div className="border-l-2 border-accent pl-4"><p className="font-serif text-3xl">{v}</p><p className="text-sm text-muted">{l}</p></div>;
  return (
    <div>
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">{stat('Projects', s.projects)}{stat('Certifications', s.certifications)}{stat('Work experiences', s.experience)}{stat(`Messages (${s.unread} unread)`, s.messages)}</div>
      <h2 className="mt-10 font-serif text-xl">Recent messages</h2>
      {s.recent.length === 0 ? <p className="mt-3 text-sm text-muted">No messages yet.</p> : (
        <ul className="mt-3 divide-y divide-line rounded-md border border-line bg-surface">
          {s.recent.map((m: any) => <li key={m.id} className="flex justify-between gap-4 p-3 text-sm"><span className={m.is_read ? 'text-muted' : 'font-medium'}>{m.subject} <span className="text-muted">from {m.full_name}</span></span><span className="text-muted">{m.created_at}</span></li>)}
        </ul>
      )}
    </div>
  );
}

function ProfileForm() {
  const [f, setF] = useState<any>(null);
  const [photos, setPhotos] = useState<{ p: string | null; u: string | null }>({ p: null, u: null });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function load() {
    const d = await api<{ profile: Profile; links: { platform: string; url: string }[] }>('/profile');
    setF({ ...d.profile, github: d.links.find((l) => l.platform === 'github')?.url || '', linkedin: d.links.find((l) => l.platform === 'linkedin')?.url || '' });
    setPhotos({ p: d.profile.profile_photo_url, u: d.profile.uniform_photo_url });
  }
  useEffect(() => { load().catch(() => setMsg('Could not load the profile.')); }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErrors({}); setMsg(null);
    try { await api('/profile', { method: 'PUT', json: f }); setMsg('Profile saved.'); }
    catch (err) { if (err instanceof ApiError) { setErrors(err.errors); setMsg(err.message); } }
    finally { setBusy(false); }
  }
  if (!f) return <p className="text-sm text-muted">{msg || 'Loading'}</p>;
  const inp = (k: string, label: string, textarea = false) => (
    <div><label className="label" htmlFor={`p-${k}`}>{label}</label>
      {textarea ? <textarea id={`p-${k}`} rows={6} className="input" value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
        : <input id={`p-${k}`} className="input" value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} />}
      {errors[k] && <p className="mt-1 text-sm text-red-600">{errors[k]}</p>}</div>
  );
  return (
    <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
      <form onSubmit={save} className="space-y-4">
        <h2 className="font-serif text-2xl">Profile</h2>
        {inp('full_name', 'Full name')}{inp('title', 'Professional title')}{inp('headline', 'Home headline (shown above your name)')}{inp('about', 'About me', true)}
        {inp('location', 'Location')}{inp('email', 'Email')}{inp('github', 'GitHub URL')}{inp('linkedin', 'LinkedIn URL')}
        <button disabled={busy} className="btn btn-primary">{busy && <Loader2 size={16} className="animate-spin" />}Save changes</button>
        {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
      </form>
      <div className="space-y-6">
        {([['profile', 'Profile photo (Home)', photos.p], ['uniform', 'University uniform photo (About)', photos.u]] as const).map(([which, title, url]) => (
          <div key={which}><p className="label">{title}</p>
            {url && <img src={url} alt="" className="mb-3 aspect-[4/5] w-40 rounded-sm border border-line bg-white object-cover object-top" />}
            <FileUpload endpoint="/profile/photo" extraFields={{ which }} accept="image/jpeg,image/png,image/webp" label="Change photo" onDone={load} /></div>
        ))}
      </div>
    </div>
  );
}

function Projects() {
  return (
    <Crud endpoint="/projects" noun="Project" label={(r) => r.title} sub={(r) => r.role}
      fields={[{ key: 'title', label: 'Title', required: true }, { key: 'subtitle', label: 'Full title / subtitle' }, { key: 'description', label: 'Description', type: 'textarea', required: true }, { key: 'role', label: 'My role', required: true },
        { key: 'technologies', label: 'Technologies', type: 'list', help: 'One per line.' }, { key: 'features', label: 'Key features', type: 'list', help: 'One per line.' },
        { key: 'github_url', label: 'GitHub link' }, { key: 'demo_url', label: 'Live demo link' }, { key: 'sort_order', label: 'Order (lower shows first)', type: 'number' }]}
      extra={(r, reload) => {
        const p = r as unknown as Project;
        return (
          <div>
            <div className="flex flex-wrap gap-3">
              {p.images.map((im) => (
                <div key={im.id} className="relative"><img src={im.image_url} alt="" className="h-20 w-28 rounded-sm border border-line object-cover" />
                  <button aria-label="Remove screenshot" className="absolute right-1 top-1 rounded bg-black/70 p-1 text-white" onClick={async () => { if (confirm('Remove this screenshot?')) { await api(`/projects/images?image_id=${im.id}`, { method: 'DELETE' }); reload(); } }}><Trash2 size={12} /></button></div>
              ))}
            </div>
            <div className="mt-2"><FileUpload endpoint="/projects/images" extraFields={{ project_id: String(p.id) }} accept="image/jpeg,image/png,image/webp" label="Upload screenshot" onDone={reload} /></div>
          </div>
        );
      }} />
  );
}

function Certs() {
  return (
    <Crud endpoint="/certifications" noun="Certificate" label={(r) => r.title} sub={(r) => `${r.category.toUpperCase()}, ${r.issuer}`}
      defaults={{ category: 'tesda' }}
      fields={[{ key: 'category', label: 'Category', type: 'select', required: true, options: [['tesda', 'TESDA'], ['cisco', 'Cisco Networking Academy'], ['industry', 'Industry training']] },
        { key: 'title', label: 'Certificate title', required: true }, { key: 'issuer', label: 'Issuing organization', required: true }, { key: 'date_obtained', label: 'Date obtained' },
        { key: 'credential_url', label: 'Verification link' }, { key: 'sort_order', label: 'Order (lower shows first)', type: 'number' }]}
      extra={(r, reload) => {
        const c = r as unknown as Certification;
        return (
          <div className="flex flex-wrap items-center gap-4">
            <FileUpload endpoint="/certifications/file" extraFields={{ id: String(c.id) }} accept="image/jpeg,image/png,image/webp,application/pdf" label={c.file_url ? 'Replace file' : 'Upload file (PDF or image)'} onDone={reload} />
            {c.file_url ? <a className="text-sm text-accent hover:underline" href={c.file_url} target="_blank" rel="noopener noreferrer">Current file</a> : <span className="text-sm text-muted">No file yet</span>}
          </div>
        );
      }} />
  );
}

function ResumeTab() {
  const [cur, setCur] = useState<{ file_url: string; original_name: string | null; created_at: string } | null | undefined>(undefined);
  const load = () => api<typeof cur>('/resume').then(setCur).catch(() => setCur(null));
  useEffect(() => { load(); }, []);
  return (
    <div>
      <h2 className="font-serif text-2xl">Resume</h2>
      <p className="mt-3 text-sm text-muted">{cur === undefined ? 'Loading' : cur ? `Current file: ${cur.original_name || 'resume.pdf'} (uploaded ${cur.created_at || 'earlier'})` : 'No resume uploaded yet.'}</p>
      {cur && <a href={cur.file_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-accent hover:underline">Open current resume</a>}
      <div className="mt-5"><FileUpload endpoint="/resume" accept="application/pdf" label="Upload new PDF" onDone={load} /></div>
      <p className="mt-3 text-xs text-muted">PDF only, up to 4 MB. The new file replaces the old one on the site immediately.</p>
    </div>
  );
}

function Messages() {
  const [rows, setRows] = useState<Message[] | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const load = () => api<Message[]>('/messages').then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); }, []);
  async function toggleRead(m: Message, v: boolean) { await api(`/messages/${m.id}`, { method: 'PUT', json: { is_read: v } }); load(); }
  if (!rows) return <p className="text-sm text-muted">Loading</p>;
  return (
    <div>
      <h2 className="font-serif text-2xl">Messages</h2>
      {rows.length === 0 ? <p className="mt-6 rounded-md border border-dashed border-line p-6 text-sm text-muted">No messages yet. They will appear here when someone uses the contact form.</p> : (
        <ul className="mt-6 divide-y divide-line rounded-md border border-line bg-surface">
          {rows.map((m) => (
            <li key={m.id} className="p-4">
              <button className="w-full text-left" onClick={() => { setOpen(open === m.id ? null : m.id); if (!m.is_read) toggleRead(m, true); }}>
                <p className={m.is_read ? 'text-muted' : 'font-medium'}>{m.subject}</p>
                <p className="text-sm text-muted">{m.full_name}, {m.email}, {m.created_at}</p>
              </button>
              {open === m.id && (
                <div className="mt-3">
                  <p className="whitespace-pre-wrap text-sm">{m.message}</p>
                  <div className="mt-3 flex gap-3">
                    <a className="btn btn-outline !py-1.5" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}>Reply</a>
                    <button className="btn btn-outline !py-1.5" onClick={() => toggleRead(m, !m.is_read)}>{m.is_read ? 'Mark as unread' : 'Mark as read'}</button>
                    <button className="btn btn-danger !py-1.5" onClick={async () => { if (confirm('Delete this message?')) { await api(`/messages/${m.id}`, { method: 'DELETE' }); load(); } }}>Delete</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
