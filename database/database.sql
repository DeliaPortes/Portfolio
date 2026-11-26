-- Portfolio database - FULL VERSION (includes update-1 changes)
-- MySQL 8 / MariaDB 10.4+
-- Safe to import on a fresh OR existing "portfolio" database.
-- It resets the content tables (profile, projects, images, certificates, education,
-- experience, resume, social links). It KEEPS: admins, contact_messages, login_attempts.
-- Any edits you made in the admin dashboard to those content tables will be reset.

CREATE DATABASE IF NOT EXISTS portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE portfolio;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS project_images;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS certifications;
DROP TABLE IF EXISTS education;
DROP TABLE IF EXISTS work_experience;
DROP TABLE IF EXISTS resumes;
DROP TABLE IF EXISTS social_links;
DROP TABLE IF EXISTS profile;
SET FOREIGN_KEY_CHECKS = 1;

-- Portfolio database (MySQL 8 / MariaDB 10.4+)
SET NAMES utf8mb4;
CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS profile (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  full_name VARCHAR(150) NOT NULL,
  title VARCHAR(190) NOT NULL,
  headline TEXT NULL,
  about TEXT NULL,
  location VARCHAR(190) NULL,
  email VARCHAR(190) NULL,
  profile_photo_url VARCHAR(500) NULL,
  uniform_photo_url VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS social_links (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  platform VARCHAR(40) NOT NULL UNIQUE,
  url VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS projects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(150) NOT NULL,
  subtitle VARCHAR(255) NULL,
  description TEXT NOT NULL,
  role VARCHAR(255) NOT NULL,
  technologies TEXT NULL,   -- JSON array stored as text
  features TEXT NULL,       -- JSON array stored as text
  github_url VARCHAR(500) NULL,
  demo_url VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_projects_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS project_images (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  caption VARCHAR(255) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  INDEX idx_pi_project (project_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS certifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category ENUM('tesda','cisco','industry') NOT NULL,
  title VARCHAR(190) NOT NULL,
  issuer VARCHAR(190) NOT NULL,
  date_obtained VARCHAR(60) NULL,
  credential_url VARCHAR(500) NULL,
  file_url VARCHAR(500) NULL,
  file_type ENUM('image','pdf') NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_cert_cat (category, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS education (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  school VARCHAR(190) NOT NULL,
  program VARCHAR(190) NOT NULL,
  period VARCHAR(60) NOT NULL,
  details TEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_edu_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS work_experience (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  job_title VARCHAR(190) NOT NULL,
  organization VARCHAR(190) NOT NULL,
  period VARCHAR(80) NOT NULL,
  location VARCHAR(190) NULL,
  responsibilities TEXT NULL,
  skills_gained VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_exp_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS resumes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  file_url VARCHAR(500) NOT NULL,
  original_name VARCHAR(255) NULL,
  is_current TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_resume_current (is_current)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(190) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  ip_hash CHAR(64) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_msg_read (is_read, created_at),
  INDEX idx_msg_ip (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS login_attempts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ip_hash CHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_la (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Initial content (from your resume; edit later in the admin dashboard) ----------
INSERT INTO profile (id, full_name, title, headline, about, location, email, profile_photo_url, uniform_photo_url) VALUES
(1, 'Delia B. Portes', 'IT Student | Aspiring IT Professional',
 'Currently seeking an On-the-Job Training (OJT) opportunity.',
 'I am a Bachelor of Science in Information Technology student at Bicol University - Polangui. My coursework and projects have given me practical experience in frontend development, database design, PHP and API integration, and project documentation. I am looking for an OJT placement where I can apply what I have learned, work alongside experienced professionals, and gain hands-on industry experience.',
 'Sugcad, Polangui, Albay, Philippines', 'dbp2023-5542-65978@bicol-u.edu.ph',
 '/seed/photo-corporate.png', '/seed/photo-uniform.png');

INSERT INTO social_links (platform, url) VALUES
('github','https://github.com/DeliaPortes'),
('linkedin','https://www.linkedin.com/in/delia-portes-50963344a');

INSERT INTO projects (slug,title,subtitle,description,role,technologies,features,sort_order) VALUES
('tracked','TrackEd','A Digital Academic Monitoring and Communication System',
 'An academic capstone project designed to help teachers and parents monitor students'' academic performance, grades, attendance, and school-related communication.',
 'System Developer (development and documentation)', '["Flutter","Dart","PHP","MySQL"]',
 '["Academic grade monitoring","Attendance monitoring","Student information management","Teacher and parent communication","Academic performance monitoring","Notifications and announcements"]',1),
('sapphire-hotel','Sapphire Hotel','Hotel Booking Management System',
 'An academic project focused on hotel booking management and database-driven operations. I built the frontend interface, designed the database for hotel information, room details, customer records and booking transactions, and connected the two.',
 'Frontend Developer / Database Developer', '["MySQL"]',
 '["Database design and management","Frontend implementation","User interface development","Frontend-to-database integration"]',2),
('syntrack','SynTrack','BU Polangui CSC Financial Tracking System',
 'An academic project developed for financial tracking and management for the BU Polangui CSC. I prepared and organized the project documentation.',
 'Project Documentation', '[]',
 '["System documentation","Project requirements","Documentation of key functionalities"]',3);

INSERT INTO projects (slug,title,subtitle,description,role,technologies,features,sort_order) VALUES
('smart-parking','Smart Parking Space Detector System','Embedded Systems course project',
 'An Embedded Systems course project: a prototype of a smart parking space detector system with entrance, exit and control room areas. I handled the project documentation.',
 'Project Documentation', '[]', '["System documentation"]', 4);

INSERT INTO project_images (project_id,image_url,caption,sort_order)
SELECT id,'/seed/tracked-logo.png','TrackEd logo',1 FROM projects WHERE slug='tracked';
INSERT INTO project_images (project_id,image_url,caption,sort_order)
SELECT id,'/seed/tracked-defense.jpg','TrackEd capstone defense',2 FROM projects WHERE slug='tracked';
INSERT INTO project_images (project_id,image_url,caption,sort_order)
SELECT id,'/seed/sapphire-logo.png','Sapphire Hotel logo',1 FROM projects WHERE slug='sapphire-hotel';
INSERT INTO project_images (project_id,image_url,caption,sort_order)
SELECT id,'/seed/syntrack-logo.jpg','SynTrack logo',1 FROM projects WHERE slug='syntrack';
INSERT INTO project_images (project_id,image_url,caption,sort_order)
SELECT id,'/seed/smart-parking-model.jpg','Prototype model',1 FROM projects WHERE slug='smart-parking';
INSERT INTO project_images (project_id,image_url,caption,sort_order)
SELECT id,'/seed/smart-parking-defense.jpg','Project defense',2 FROM projects WHERE slug='smart-parking';

INSERT INTO certifications (category,title,issuer,date_obtained,file_url,file_type,sort_order) VALUES
('tesda','Programming (Java) NC III','TESDA - NRG Info-Tech Institute Inc.','Dec 2024','/seed/tesda-java-nc3.png','image',1),
('cisco','Data Analytics Essentials','Cisco Networking Academy - DICT-ITU DTC Initiative','29 Mar 2026','/seed/cisco-data-analytics.png','image',1),
('cisco','Digital Safety and Security Awareness','Cisco Networking Academy - DICT-ITU DTC Initiative','21 Mar 2026','/seed/cisco-digital-safety.png','image',2),
('industry','E-Commerce - Certificate of Recognition','Infinitech Advertising Corporation','Feb 2025','/seed/infinitech-ecommerce.jpg','image',1),
('industry','Supervised Industry Learning (SIL) Batch 7 - Certificate of Completion','Infinitech Advertising Corporation','Feb 2025','/seed/infinitech-sil7.jpg','image',2);

INSERT INTO education (school,program,period,sort_order) VALUES
('Bicol University - Polangui','Bachelor of Science in Information Technology','2023 - Present',1),
('San Jose National High School','Senior High School','2021 - 2023',2);

INSERT INTO work_experience (job_title,organization,period,responsibilities,sort_order) VALUES
('Supervised Industry Learning (SIL) Participant - Batch 7','Infinitech Advertising Corporation','Completed Feb 2025',
 'Completed the Supervised Industry Learning program and received a Certificate of Recognition for E-Commerce.',1);

INSERT INTO resumes (file_url, original_name, is_current) VALUES ('/seed/resume.pdf','RESUME.pdf',1);