'use client';
import { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, ApiError } from '@/lib/api';

export type Field = { key: string; label: string; type?: 'text' | 'textarea' | 'select' | 'number' | 'list'; options?: [string, string][]; required?: boolean; help?: string };
type Row = Record<string, any> & { id: number };

export default function Crud({ endpoint, noun, fields, label, sub, extra, defaults = {} }: {
  endpoint: string; noun: string; fields: Field[]; label: (r: Row) => string; sub?: (r: Row) => string;
  extra?: (r: Row, reload: () => void) => React.ReactNode; defaults?: Record<string, any>;
}) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setRows(await api<Row[]>(endpoint)); } catch (e) { setMsg((e as Error).message); setRows([]); }
  }, [endpoint]);
  useEffect(() => { load(); }, [load]);

  function open(r: Row | 'new') {
    setErrors({}); setMsg(null); setEditing(r);
    const base: Record<string, any> = r === 'new' ? { ...defaults } : { ...r };
    for (const f of fields) if (f.type === 'list') base[f.key] = Array.isArray(base[f.key]) ? base[f.key].join('\n') : '';
    setForm(base);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErrors({}); setMsg(null);
    try {
      if (editing === 'new') await api(endpoint, { method: 'POST', json: form });
      else await api(`${endpoint}/${(editing as Row).id}`, { method: 'PUT', json: form });
      setEditing(null); setMsg(`${noun} saved.`); await load();
    } catch (err) {
      if (err instanceof ApiError) { setErrors(err.errors); setMsg(err.message); } else setMsg('Could not save.');
    } finally { setBusy(false); }
  }
  async function remove(r: Row) {
    if (!confirm(`Delete "${label(r)}"? This cannot be undone.`)) return;
    try { await api(`${endpoint}/${r.id}`, { method: 'DELETE' }); setMsg(`${noun} deleted.`); await load(); } catch (e) { setMsg((e as Error).message); }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl">{noun}s</h2>
        <button className="btn btn-primary" onClick={() => open('new')}><Plus size={16} />Add {noun.toLowerCase()}</button>
      </div>
      {msg && <p role="status" className="mt-3 text-sm text-muted">{msg}</p>}
      {rows === null ? <p className="mt-6 text-sm text-muted">Loading</p> : rows.length === 0 ? (
        <p className="mt-6 rounded-md border border-dashed border-line p-6 text-sm text-muted">Nothing here yet. Add your first {noun.toLowerCase()}.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-md border border-line bg-surface">
          {rows.map((r) => (
            <li key={r.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0"><p className="font-medium">{label(r)}</p>{sub && <p className="text-sm text-muted">{sub(r)}</p>}</div>
                <div className="flex shrink-0 gap-2">
                  <button className="btn btn-outline !px-3 !py-1.5" onClick={() => open(r)} aria-label={`Edit ${label(r)}`}><Pencil size={14} /></button>
                  <button className="btn btn-danger !px-3 !py-1.5" onClick={() => remove(r)} aria-label={`Delete ${label(r)}`}><Trash2 size={14} /></button>
                </div>
              </div>
              {extra && <div className="mt-3">{extra(r, load)}</div>}
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <div role="dialog" aria-modal="true" aria-label={`${editing === 'new' ? 'Add' : 'Edit'} ${noun}`} className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/60 p-4">
          <form onSubmit={save} className="my-8 w-full max-w-xl space-y-4 rounded-md bg-surface p-6">
            <h3 className="font-serif text-xl">{editing === 'new' ? 'Add' : 'Edit'} {noun.toLowerCase()}</h3>
            {fields.map((f) => (
              <div key={f.key}>
                <label className="label" htmlFor={`f-${f.key}`}>{f.label}{f.required && ' *'}</label>
                {f.type === 'textarea' || f.type === 'list' ? (
                  <textarea id={`f-${f.key}`} rows={f.type === 'list' ? 5 : 4} className="input" value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                ) : f.type === 'select' ? (
                  <select id={`f-${f.key}`} className="input" value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                    <option value="">Choose</option>{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                ) : (
                  <input id={`f-${f.key}`} type={f.type === 'number' ? 'number' : 'text'} className="input" value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                )}
                {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
                {errors[f.key] && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors[f.key]}</p>}
              </div>
            ))}
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" disabled={busy} className="btn btn-primary">{busy && <Loader2 size={16} className="animate-spin" />}Save changes</button>
            </div>
            {msg && <p className="text-sm text-red-600 dark:text-red-400">{msg}</p>}
          </form>
        </div>
      )}
    </div>
  );
}

export function FileUpload({ endpoint, extraFields = {}, accept, label, onDone }: { endpoint: string; extraFields?: Record<string, string>; accept: string; label: string; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true); setErr(null);
    const fd = new FormData(); fd.append('file', file);
    Object.entries(extraFields).forEach(([k, v]) => fd.append(k, v));
    try { await api(endpoint, { method: 'POST', body: fd }); onDone(); } catch (e2) { setErr((e2 as Error).message); }
    finally { setBusy(false); e.target.value = ''; }
  }
  return (
    <div className="text-sm">
      <label className="btn btn-outline cursor-pointer !py-1.5">{busy ? <Loader2 size={14} className="animate-spin" /> : null}{busy ? 'Uploading' : label}
        <input type="file" accept={accept} className="sr-only" onChange={pick} disabled={busy} />
      </label>
      {err && <span className="ml-3 text-red-600 dark:text-red-400">{err}</span>}
    </div>
  );
}
