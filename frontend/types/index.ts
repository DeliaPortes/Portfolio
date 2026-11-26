export type Profile = {
  full_name: string; title: string; headline: string | null; about: string | null; location: string | null;
  email: string | null; profile_photo_url: string | null; uniform_photo_url: string | null;
};
export type SocialLink = { platform: string; url: string };
export type ProjectImage = { id: number; image_url: string; caption: string | null };
export type Project = {
  id: number; slug: string; title: string; subtitle: string | null; description: string; role: string;
  technologies: string[]; features: string[]; github_url: string | null; demo_url: string | null;
  sort_order: number; images: ProjectImage[];
};
export type Certification = {
  id: number; category: 'tesda' | 'cisco' | 'industry'; title: string; issuer: string; date_obtained: string | null;
  credential_url: string | null; file_url: string | null; file_type: 'image' | 'pdf' | null;
};
export type Education = { id: number; school: string; program: string; period: string; details: string | null; sort_order: number };
export type Experience = {
  id: number; job_title: string; organization: string; period: string; location: string | null;
  responsibilities: string | null; skills_gained: string | null; sort_order: number;
};
export type Resume = { file_url: string; original_name: string | null; created_at: string } | null;
export type Message = { id: number; full_name: string; email: string; subject: string; message: string; is_read: number; created_at: string };
