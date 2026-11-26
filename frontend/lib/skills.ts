// Skills come straight from the resume. Edit this list to add or remove skills.
import { Code2, Smartphone, Database, Server, Wrench, Coffee, type LucideIcon } from 'lucide-react';

export const skillGroups: { title: string; icon: LucideIcon; items: string[]; note?: string }[] = [
  { title: 'Frontend development', icon: Code2, items: ['HTML', 'CSS', 'Basic JavaScript'] },
  { title: 'Mobile app development', icon: Smartphone, items: ['Flutter', 'Dart'] },
  { title: 'Database management', icon: Database, items: ['MySQL'] },
  { title: 'Backend development', icon: Server, items: ['PHP', 'API integration'] },
  { title: 'Programming', icon: Coffee, items: ['Java'], note: 'Programming (Java) NC III, TESDA' },
  { title: 'Development tools', icon: Wrench, items: ['Visual Studio Code', 'Git', 'GitHub', 'XAMPP'] },
];
