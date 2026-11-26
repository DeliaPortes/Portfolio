'use client';
import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

const links = [
  ['Home', '#home'], ['About', '#about'], ['Skills', '#skills'], ['Projects', '#projects'], ['Experience', '#experience'],
  ['Certifications', '#certifications'], ['Education', '#education'], ['Resume', '#resume'], ['Contact', '#contact'],
];

export default function Nav({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch {}
  }
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
        <a href="#home" className="font-serif text-lg font-medium">{name}</a>
        <ul className="hidden items-center gap-5 lg:flex">
          {links.map(([l, h]) => (<li key={h}><a href={h} className="text-sm text-muted hover:text-ink">{l}</a></li>))}
        </ul>
        <div className="flex items-center gap-1">
          <button onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} className="rounded-md p-2 text-muted hover:text-ink">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Toggle menu" className="rounded-md p-2 text-muted hover:text-ink lg:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      {open && (
        <ul id="mobile-menu" className="border-t border-line bg-bg px-5 pb-4 lg:hidden">
          {links.map(([l, h]) => (<li key={h}><a href={h} onClick={() => setOpen(false)} className="block py-2.5 text-sm">{l}</a></li>))}
        </ul>
      )}
    </header>
  );
}
