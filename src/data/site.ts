/** Who I am and how to reach me. Every page, email and the assistant's knowledge read from here. */
export const site = {
  name: 'Niño Austria',
  altName: 'Nino Austria',
  jobTitle: 'Software Developer & AI/Machine Learning Engineer',
  heroCaption: 'Freelance Software Developer (Web, Mobile, AI) · Philippines',
  description:
    'I help small businesses and students get custom software, built end to end: web apps, mobile apps and practical AI tools. Freelance software developer based in the Philippines.',
  location: 'Philippines',
  /** Province for the governing-law clause in the Terms. */
  venue: 'Cavite',
  timezone: 'Asia/Manila',
  hours: {
    days: 'Monday to Friday',
    open: '7:00 AM',
    close: '6:00 PM',
    short: 'Mon–Fri, 7:00 AM–6:00 PM PHT',
  },
  /**
   * The one contact address, used by the site, the emails and the assistant.
   * Gmail stays only until the branded address (hello@ your domain) is ready: change it here.
   */
  email: 'oninaustria100@gmail.com',
  emailSubject: 'Project inquiry',
  messenger: 'https://m.me/onen.austria',
  social: {
    facebook: 'https://www.facebook.com/onen.austria/',
    linkedin: 'https://www.linkedin.com/in/nin-austria',
    github: 'https://github.com/Nin-Onin',
    kaggle: 'https://www.kaggle.com/nioaustria',
  },
  education: {
    school: 'Visayas State University',
    degree: 'BS in Computer Science',
    place: 'Baybay City, Leyte',
    graduated: 'July 2026',
    credential: 'DICT Diagnostic Exam Passer',
  },
  reply: 'within one working day',
} as const;

export const mailto = `mailto:${site.email}?subject=${encodeURIComponent(site.emailSubject)}`;

export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'works', label: 'Works' },
  { id: 'contact', label: 'Contact' },
] as const;
