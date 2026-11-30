'use client';
import { ExternalLink, FileText } from 'lucide-react';
import type { Certification } from '@/types';

const groups: { key: Certification['category']; title: string }[] = [
  { key: 'tesda', title: 'TESDA certifications' },
  { key: 'cisco', title: 'Cisco Networking Academy certifications' },
  { key: 'industry', title: 'Industry training' },
];

export default function CertGallery({ certs }: { certs: Certification[] }) {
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
                  <div className="flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-line bg-white p-2">
                    {c.file_type === 'image' && c.file_url ? (
                      <img src={c.file_url} alt={`Certificate: ${c.title}`} loading="lazy" className="h-full w-full object-contain" />
                    ) : (
                      <span className="flex flex-col items-center gap-2 text-muted"><FileText size={34} /><span className="text-xs">{c.file_url ? 'PDF certificate' : 'File not uploaded yet'}</span></span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="font-medium leading-snug">{c.title}</p>
                    <p className="mt-1 text-sm text-muted">{c.issuer}</p>
                    {c.date_obtained && <p className="mt-1 text-sm text-muted">{c.date_obtained}</p>}
                    <div className="mt-4 flex flex-wrap gap-3 pt-1">
                      {c.file_url && c.file_type === 'pdf' && <a href={c.file_url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-accent hover:underline">View certificate</a>}
                      {c.credential_url && <a href={c.credential_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">Verify <ExternalLink size={13} /></a>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </>
  );
}
