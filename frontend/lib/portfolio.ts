import type { Certification, Education, Experience, Profile, Project, Resume, SocialLink } from '@/types';

export const profile: Profile = {
  full_name: 'Delia B. Portes',
  title: 'IT Student | Aspiring IT Professional',
  headline: 'Currently seeking an On-the-Job Training (OJT) opportunity.',
  about:
    'I am a Bachelor of Science in Information Technology student at Bicol University - Polangui. My coursework and projects have given me practical experience in frontend development, database design, PHP and API integration, and project documentation. I am looking for an OJT placement where I can apply what I have learned, work alongside experienced professionals, and gain hands-on industry experience.',
  location: 'Sugcad, Polangui, Albay, Philippines',
  email: 'dbp2023-5542-65978@bicol-u.edu.ph',
  profile_photo_url: '/seed/photo-corporate.png',
  uniform_photo_url: '/seed/photo-uniform.png',
};

export const socialLinks: SocialLink[] = [
  { platform: 'github', url: 'https://github.com/DeliaPortes' },
  { platform: 'linkedin', url: 'https://www.linkedin.com/in/delia-portes-50963344a' },
];

export const projects: Project[] = [
  {
    id: 1,
    slug: 'tracked',
    title: 'TrackEd',
    subtitle: 'A Digital Academic Monitoring and Communication System',
    description:
      "An academic capstone project designed to help teachers and parents monitor students' academic performance, grades, attendance, and school-related communication.",
    role: 'System Developer (contributed to development and documentation)',
    features: [
      'Academic grade monitoring',
      'Attendance monitoring',
      'Student information management',
      'Teacher and parent communication',
      'Academic performance monitoring',
      'Notifications and announcements',
    ],
    github_url: null,
    demo_url: null,
    sort_order: 1,
    images: [
      { id: 1, image_url: '/seed/tracked-logo.png', caption: 'TrackEd logo' },
      { id: 2, image_url: '/seed/tracked-defense.jpg', caption: 'TrackEd capstone defense' },
    ],
  },
  {
    id: 2,
    slug: 'sapphire-hotel',
    title: 'Sapphire Hotel',
    subtitle: 'Hotel Booking Management System',
    description:
      'An academic Hotel Booking Management System project. I contributed to frontend edits, created the database for hotel information, room details, customer records, and booking transactions, and helped test database-related functionality using POST requests.',
    role: 'Frontend and Database Contributor',
    features: [
      'Frontend editing',
      'Database creation for hotel and booking records',
      'POST request testing',
      'Helped test frontend-to-database functionality',
    ],
    github_url: null,
    demo_url: null,
    sort_order: 2,
    images: [{ id: 3, image_url: '/seed/sapphire-logo.png', caption: 'Sapphire Hotel logo' }],
  },
  {
    id: 3,
    slug: 'syntrack',
    title: 'SynTrack',
    subtitle: 'BU Polangui CSC Financial Tracking System',
    description:
      'An academic financial tracking and management system project for the BU Polangui CSC. I helped prepare and organize project documentation, then submitted my contributions to our team leader for review.',
    role: 'Documentation Contributor',
    features: [
      'Contributed to system documentation',
      'Helped document project requirements and key functionalities',
      'Submitted documentation contributions for team-leader review',
    ],
    github_url: null,
    demo_url: null,
    sort_order: 3,
    images: [{ id: 4, image_url: '/seed/syntrack-logo.jpg', caption: 'SynTrack logo' }],
  },
  {
    id: 4,
    slug: 'smart-parking',
    title: 'Smart Parking Space Detector System',
    subtitle: 'Embedded Systems course project',
    description:
      'An Embedded Systems course project featuring a prototype smart parking detector with entrance, exit, and control room areas. I contributed to the project documentation and submitted my work to our team leader for review.',
    role: 'Documentation Contributor',
    features: ['Contributed to system documentation', 'Submitted documentation contributions for team-leader review'],
    github_url: null,
    demo_url: null,
    sort_order: 4,
    images: [
      { id: 5, image_url: '/seed/smart-parking-model.jpg', caption: 'Prototype model' },
      { id: 6, image_url: '/seed/smart-parking-defense.jpg', caption: 'Project defense' },
    ],
  },
];

export const experiences: Experience[] = [
  {
    id: 1,
    job_title: 'Supervised Industry Learning (SIL) Participant - Batch 7',
    organization: 'Infinitech Advertising Corporation',
    period: 'Completed Feb 2025',
    location: null,
    responsibilities:
      'Completed the Supervised Industry Learning program and received a Certificate of Recognition for E-Commerce.',
    skills_gained: null,
    sort_order: 1,
  },
];

export const certifications: Certification[] = [
  {
    id: 1,
    category: 'tesda',
    title: 'Programming (Java) NC III',
    issuer: 'TESDA - NRG Info-Tech Institute Inc.',
    date_obtained: 'Dec 2024',
    credential_url: null,
    file_url: '/seed/tesda-java-nc3.png',
    file_type: 'image',
  },
  {
    id: 2,
    category: 'cisco',
    title: 'Data Analytics Essentials',
    issuer: 'Cisco Networking Academy - DICT-ITU DTC Initiative',
    date_obtained: '29 Mar 2026',
    credential_url: null,
    file_url: '/seed/cisco-data-analytics.png',
    file_type: 'image',
  },
  {
    id: 3,
    category: 'cisco',
    title: 'Digital Safety and Security Awareness',
    issuer: 'Cisco Networking Academy - DICT-ITU DTC Initiative',
    date_obtained: '21 Mar 2026',
    credential_url: null,
    file_url: '/seed/cisco-digital-safety.png',
    file_type: 'image',
  },
  {
    id: 4,
    category: 'industry',
    title: 'E-Commerce - Certificate of Recognition',
    issuer: 'Infinitech Advertising Corporation',
    date_obtained: 'Feb 2025',
    credential_url: null,
    file_url: '/seed/infinitech-ecommerce.jpg',
    file_type: 'image',
  },
  {
    id: 5,
    category: 'industry',
    title: 'Supervised Industry Learning (SIL) Batch 7 - Certificate of Completion',
    issuer: 'Infinitech Advertising Corporation',
    date_obtained: 'Feb 2025',
    credential_url: null,
    file_url: '/seed/infinitech-sil7.jpg',
    file_type: 'image',
  },
];

export const education: Education[] = [
  {
    id: 1,
    school: 'Bicol University - Polangui',
    program: 'Bachelor of Science in Information Technology',
    period: '2023 - Present',
    details: null,
    sort_order: 1,
  },
  {
    id: 2,
    school: 'San Jose National High School',
    program: 'Senior High School',
    period: '2021 - 2023',
    details: null,
    sort_order: 2,
  },
];

export const resume: Resume = {
  file_url: '/seed/resume.pdf',
  original_name: 'Delia-Portes-Resume.pdf',
  created_at: '2026-01-01',
};
