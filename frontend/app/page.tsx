import { ArrowUpRight, Download, Eye, FileText, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import Nav from '@/components/Nav';
import CertGallery from '@/components/CertGallery';
import ContactForm from '@/components/ContactForm';
import { serverApi } from '@/lib/api';
import { skillGroups } from '@/lib/skills';
import type { Certification, Education, Experience, Profile, Project, Resume, SocialLink } from '@/types';

export const revalidate = 60;

export default async function Home() {
  const [pr, projects, exps, certs, edu, resume] = await Promise.all([
    serverApi<{ profile: Profile | null; links: SocialLink[] }>('/profile'),
    serverApi<Project[]>('/projects'),
    serverApi<Experience[]>('/experience'),
    serverApi<Certification[]>('/certifications'),
    serverApi<Education[]>('/education'),
    serverApi<Resume>('/resume'),
  ]);
  const p = pr?.profile;
  if (!p) {
    return (
      <main className="mx-auto max-w-xl px-6 py-32 text-center">
        <h1 className="font-serif text-3xl">The portfolio is temporarily unavailable</h1>
        <p className="mt-3 text-muted">The content server did not respond. Refresh in a minute, or email portesdelia447@gmail.com.</p>
      </main>
    );
  }
  const link = (k: string) => pr?.links.find((l) => l.platform === k)?.url;
  const gh = link('github'), li = link('linkedin');

  return (
    <>
      <Nav name={p.full_name} />
      <main>
        {/* Home */}
        <section id="home" className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.25fr_1fr] md:py-24">
          <div className="hero-in">
            <p className="text-sm text-accent">{p.headline}</p>
            <h1 className="mt-3 font-serif text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">{p.full_name}</h1>
            <p className="mt-4 text-lg text-muted">{p.title}</p>
            <p className="mt-5 max-w-lg text-base leading-relaxed">
              BSIT student at Bicol University - Polangui with hands-on project experience in frontend development, MySQL database design, and PHP and API integration.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#resume" className="btn btn-primary"><FileText size={16} />View resume</a>
              <a href="#projects" className="btn btn-outline">Explore projects</a>
              <a href="#contact" className="btn btn-outline">Contact me</a>
            </div>
            <div className="mt-6 flex gap-4 text-muted">
              {gh && <a href={gh} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="hover:text-ink"><Github size={22} /></a>}
              {li && <a href={li} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="hover:text-ink"><Linkedin size={22} /></a>}
            </div>
          </div>
          {p.profile_photo_url && (
            <div className="relative mx-auto w-full max-w-sm">
              <div aria-hidden className="absolute -bottom-3 -right-3 h-full w-full rounded-sm border border-accent" />
              <img src={p.profile_photo_url} alt={`Portrait of ${p.full_name}`} className="relative aspect-[4/5] w-full rounded-sm bg-white object-cover object-top" />
            </div>
          )}
        </section>

        {/* About */}
        <section id="about" className="border-t border-line">
          <div className="section grid gap-12 md:grid-cols-[1fr_1.4fr]">
            {p.uniform_photo_url && <img src={p.uniform_photo_url} alt={`${p.full_name} in her Bicol University uniform`} loading="lazy" className="aspect-[4/5] w-full max-w-xs rounded-sm bg-white object-cover object-top" />}
            <div>
              <h2 className="h2">About me</h2>
              <p className="mt-5 max-w-prose whitespace-pre-line leading-relaxed">{p.about}</p>
              <dl className="mt-8 grid max-w-prose gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
                <div><dt className="text-muted">Program</dt><dd>BS Information Technology</dd></div>
                <div><dt className="text-muted">University</dt><dd>Bicol University - Polangui</dd></div>
                <div><dt className="text-muted">Status</dt><dd>Seeking OJT placement</dd></div>
                {p.location && <div><dt className="text-muted">Location</dt><dd>{p.location}</dd></div>}
              </dl>
            </div>
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="border-t border-line bg-surface">
          <div className="section">
            <h2 className="h2">Technical skills</h2>
            <p className="mt-3 max-w-prose text-muted">Skills I have used in coursework and projects.</p>
            <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {skillGroups.map((g) => (
                <div key={g.title} className="border-l-2 border-accent pl-5">
                  <div className="flex items-center gap-2"><g.icon size={18} className="text-accent" /><h3 className="font-medium">{g.title}</h3></div>
                  <p className="mt-2 text-muted">{g.items.join(', ')}</p>
                  {g.note && <p className="mt-1 text-sm text-muted">{g.note}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="border-t border-line">
          <div className="section">
            <h2 className="h2">Academic projects</h2>
            {!projects?.length ? <p className="mt-8 rounded-md border border-dashed border-line p-6 text-sm text-muted">No projects to show yet.</p> : (
              <ul className="mt-10 divide-y divide-line border-y border-line">
                {projects.map((pj) => (
                  <li key={pj.id}>
                    <a href={`/projects/${pj.slug}`} className="group grid gap-4 py-7 md:grid-cols-[1fr_1.6fr_auto] md:items-center">
                      <div>
                        <h3 className="font-serif text-2xl group-hover:text-accent">{pj.title}</h3>
                        {pj.subtitle && <p className="mt-1 text-sm text-muted">{pj.subtitle}</p>}
                      </div>
                      <div>
                        <p className="text-sm text-muted">My role</p>
                        <p>{pj.role}</p>
                        {pj.technologies.length > 0 && <p className="mt-2 text-sm text-muted">{pj.technologies.join(', ')}</p>}
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-accent">View details <ArrowUpRight size={16} /></span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="border-t border-line bg-surface">
          <div className="section">
            <h2 className="h2">Work experience</h2>
            {!exps?.length ? <p className="mt-8 rounded-md border border-dashed border-line p-6 text-sm text-muted">No experience has been added yet.</p> : (
              <ol className="mt-10 space-y-8 border-l border-line pl-6">
                {exps.map((x) => (
                  <li key={x.id} className="relative">
                    <span aria-hidden className="absolute -left-[29px] top-2 h-2.5 w-2.5 rounded-full bg-accent" />
                    <p className="text-sm text-muted">{x.period}{x.location ? `, ${x.location}` : ''}</p>
                    <h3 className="mt-1 font-serif text-xl">{x.job_title}</h3>
                    <p className="text-muted">{x.organization}</p>
                    {x.responsibilities && <p className="mt-2 max-w-prose whitespace-pre-line">{x.responsibilities}</p>}
                    {x.skills_gained && <p className="mt-2 text-sm text-muted">Skills gained: {x.skills_gained}</p>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* Certifications */}
        <section id="certifications" className="border-t border-line">
          <div className="section">
            <h2 className="h2">Certifications</h2>
            <CertGallery certs={certs || []} />
          </div>
        </section>

        {/* Education */}
        <section id="education" className="border-t border-line bg-surface">
          <div className="section">
            <h2 className="h2">Education</h2>
            {!edu?.length ? <p className="mt-8 rounded-md border border-dashed border-line p-6 text-sm text-muted">No education records yet.</p> : (
              <ol className="mt-10 space-y-8 border-l border-line pl-6">
                {edu.map((e) => (
                  <li key={e.id} className="relative">
                    <span aria-hidden className="absolute -left-[29px] top-2 h-2.5 w-2.5 rounded-full bg-accent" />
                    <p className="text-sm text-muted">{e.period}</p>
                    <h3 className="mt-1 font-serif text-xl">{e.school}</h3>
                    <p>{e.program}</p>
                    {e.details && <p className="mt-1 text-muted">{e.details}</p>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* Resume */}
        <section id="resume" className="border-t border-line">
          <div className="section">
            <h2 className="h2">Resume</h2>
            {!resume ? <p className="mt-8 rounded-md border border-dashed border-line p-6 text-sm text-muted">The resume will be available soon.</p> : (
              <div className="mt-8 grid gap-8 md:grid-cols-[1fr_1.2fr]">
                <div>
                  <p className="max-w-prose text-muted">Open the PDF in your browser or save a copy.</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href={resume.file_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><Eye size={16} />View resume</a>
                    <a href={resume.file_url} download="Delia-Portes-Resume.pdf" className="btn btn-outline"><Download size={16} />Download PDF</a>
                  </div>
                </div>
                <iframe src={`${resume.file_url}#view=FitH`} title="Resume preview" loading="lazy" className="hidden h-[34rem] w-full rounded-sm border border-line bg-white md:block" />
              </div>
            )}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="border-t border-line bg-surface">
          <div className="section grid gap-12 md:grid-cols-[1fr_1.2fr]">
            <div>
              <h2 className="h2">Contact</h2>
              <p className="mt-4 max-w-prose text-muted">Open to OJT opportunities. Send a message and I will reply by email.</p>
              <ul className="mt-8 space-y-3 text-sm">
                {p.email && <li className="flex items-center gap-3"><Mail size={16} className="text-accent" /><a href={`mailto:${p.email}`} className="hover:underline">{p.email}</a></li>}
                {p.location && <li className="flex items-center gap-3"><MapPin size={16} className="text-accent" />{p.location}</li>}
                {gh && <li className="flex items-center gap-3"><Github size={16} className="text-accent" /><a href={gh} target="_blank" rel="noopener noreferrer" className="hover:underline">GitHub profile</a></li>}
                {li && <li className="flex items-center gap-3"><Linkedin size={16} className="text-accent" /><a href={li} target="_blank" rel="noopener noreferrer" className="hover:underline">LinkedIn profile</a></li>}
              </ul>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <footer className="border-t border-line px-5 py-8 text-center text-sm text-muted">
        {new Date().getFullYear()} {p.full_name}. <a href="/admin/login" className="hover:text-ink">Admin</a>
      </footer>
    </>
  );
}
