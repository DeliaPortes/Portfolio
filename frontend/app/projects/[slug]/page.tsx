import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, Github } from 'lucide-react';
import { projects } from '@/lib/portfolio';

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = projects.find((project) => project.slug === params.slug);
  return p ? { title: p.title, description: p.subtitle || p.description.slice(0, 150) } : { title: 'Project' };
}

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const p = projects.find((project) => project.slug === params.slug);
  if (!p) notFound();
  return (
    <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <a href="/#projects" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft size={16} />All projects</a>
      <h1 className="mt-8 font-serif text-5xl font-medium tracking-tight">{p.title}</h1>
      {p.subtitle && <p className="mt-2 text-lg text-muted">{p.subtitle}</p>}
      <p className="mt-8 max-w-prose whitespace-pre-line leading-relaxed">{p.description}</p>

      <dl className="mt-10 grid gap-8 border-y border-line py-8 sm:grid-cols-2">
        <div><dt className="text-sm text-muted">My role</dt><dd className="mt-1">{p.role}</dd></div>
        <div>
          <dt className="text-sm text-muted">Technologies</dt>
          <dd className="mt-1">{p.technologies.length ? p.technologies.join(', ') : <span className="text-muted">To be added</span>}</dd>
        </div>
      </dl>

      {p.features.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-2xl">Key features</h2>
          <ul className="mt-4 list-disc space-y-1.5 pl-5">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
      )}

      <section className="mt-10">
        <h2 className="font-serif text-2xl">Screenshots</h2>
        {p.images.length ? (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {p.images.map((im) => (
              <li key={im.id}><img src={im.image_url} alt={im.caption || `${p.title} screenshot`} loading="lazy" className="w-full rounded-sm border border-line" />{im.caption && <p className="mt-1 text-sm text-muted">{im.caption}</p>}</li>
            ))}
          </ul>
        ) : <p className="mt-4 rounded-md border border-dashed border-line p-6 text-sm text-muted">Screenshots will be added soon.</p>}
      </section>

      {(p.github_url || p.demo_url) && (
        <div className="mt-10 flex flex-wrap gap-3">
          {p.github_url && (
            <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <Github size={16} />Source code
            </a>
          )}
          {p.demo_url && (
            <a href={p.demo_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              <ExternalLink size={16} />Live demo
            </a>
          )}
        </div>
      )}
    </main>
  );
}
