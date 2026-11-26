'use client';
import { useEffect, useState } from 'react';
import { ExternalLink, FileText, X } from 'lucide-react';
import type { Certification } from '@/types';

const groups: { key: Certification['category']; title: string }[] = [
  { key: 'tesda', title: 'TESDA certifications' },
  { key: 'cisco', title: 'Cisco Networking Academy certifications' },
  { key: 'industry', title: 'Industry training' },
];

export default function CertGallery({ certs }: { certs: Certification[] }) {
  const [active, setActive] = useState<Certification | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!certs.length) return <p className="mt-8 rounded-md border border-dashed border-line p-6 text-sm text-muted">No certificates have been added yet.</p>;

  return (
    <>
      {groups.map((g) => {
        const items = certs.filter((c) => c.category === g.key);
        if (!items.length) return null;
        return (
          <div key={g.key} className="mt-10">
            <h3 className="font-serif text-xl">{g.title}</h3>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((c) => (
                <li key={c.id} className="flex flex-col overflow-hidden rounded-md border border-line bg-surface">
                  <button onClick={() => setActive(c)} disabled={!c.file_url} aria-label={`View certificate: ${c.title}`}
                    className="flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-line bg-bg">
                    {c.file_type === 'image' && c.file_url ? (
                      <img src={c.file_url} alt={`Certificate: ${c.title}`} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex flex-col items-center gap-2 text-muted"><FileText size={34} /><span className="text-xs">{c.file_url ? 'PDF certificate' : 'File not uploaded yet'}</span></span>
                    )}
                  </button>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="font-medium leading-snug">{c.title}</p>
                    <p className="mt-1 text-sm text-muted">{c.issuer}</p>
                    {c.date_obtained && <p className="mt-1 text-sm text-muted">{c.date_obtained}</p>}
                    <div className="mt-4 flex flex-wrap gap-3 pt-1">
                      {c.file_url && <button onClick={() => setActive(c)} className="text-sm font-medium text-accent hover:underline">View certificate</button>}
                      {c.credential_url && <a href={c.credential_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">Verify <ExternalLink size={13} /></a>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {active && active.file_url && (
        <div role="dialog" aria-modal="true" aria-label={active.title} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setActive(null)}>
          <div className="relative flex h-[88vh] w-full max-w-4xl flex-col rounded-md bg-surface" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
              <p className="truncate text-sm font-medium">{active.title}</p>
              <div className="flex items-center gap-3">
                <a href={active.file_url} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">Open in new tab</a>
                <button onClick={() => setActive(null)} aria-label="Close preview" className="rounded p-1 hover:bg-bg"><X size={18} /></button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto bg-bg">
              {active.file_type === 'pdf'
                ? <iframe src={active.file_url} title={active.title} className="h-full w-full" />
                : <img src={active.file_url} alt={`Certificate: ${active.title}`} className="mx-auto max-h-full max-w-full object-contain" />}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
