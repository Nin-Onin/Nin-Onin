import type { ImageMetadata } from 'astro';

import aiFluency from '../assets/certs/ai-fluency.png';
import ml101 from '../assets/certs/ml-101.png';
import qnlp from '../assets/certs/qnlp.png';
import intermediatePython from '../assets/certs/intermediate-python.png';
import pythonFundamentals from '../assets/certs/python-fundamentals.png';
import mysql from '../assets/certs/mysql-fundamentals.png';
import dict from '../assets/certs/dict-diagnostic.png';
import handa from '../assets/certs/handa-pilipinas.png';
import statistics from '../assets/certs/statistics-excel.png';
import analytics from '../assets/certs/getting-grounded-analytics.png';
import ojt from '../assets/certs/ojt-cvisnet.png';
import linkup from '../assets/certs/linkup-day.png';

export interface Certificate {
  title: string;
  issuer: string;
  date: string;
  note?: string;
  image: ImageMetadata;
}

/** In the order given in the brief. Titles, issuers and dates as printed on each certificate. */
export const certificates: Certificate[] = [
  { title: 'AI Fluency: Framework & Foundations', issuer: 'Anthropic', date: 'Jul 2026', image: aiFluency },
  { title: 'Machine Learning 101: Demystifying the Magic', issuer: 'Xaltius', date: 'Jul 2024', note: 'Workshop, certificate of attendance', image: ml101 },
  {
    title: 'Introduction to Quantum Natural Language Processing',
    issuer: 'Quantum Computing Society of the Philippines',
    date: 'Feb 2025',
    note: 'Lecture series with One Quantum Philippines',
    image: qnlp,
  },
  { title: 'Intermediate Python', issuer: 'DataCamp', date: 'Sep 2024', image: intermediatePython },
  { title: 'Fundamentals of Python Programming', issuer: 'Data Analytics Philippines', date: 'Apr 2025', image: pythonFundamentals },
  { title: 'Querying Fundamentals with MySQL Essentials for Beginners', issuer: 'Data Analytics Philippines', date: 'Oct 2024', image: mysql },
  {
    title: 'DICT Diagnostic Exam (Programming)',
    issuer: 'Department of Information and Communications Technology',
    date: 'Jun 2025',
    note: 'Passed, and qualified for the ICT Proficiency Certification Exam',
    image: dict,
  },
  { title: '2024 Handa Pilipinas: Visayas Leg', issuer: 'Department of Science and Technology', date: 'Jul 2024', note: 'Cebu City', image: handa },
  { title: 'Fundamentals of Statistics with Microsoft Excel', issuer: 'Data Analytics Philippines', date: 'May 2025', image: statistics },
  { title: 'Getting Grounded on Analytics', issuer: 'Development Academy of the Philippines', date: 'Oct 2022', image: analytics },
  { title: 'On-the-Job Training Course', issuer: 'CVISNet Foundation, Inc.', date: 'Aug 2024', note: '224 hours', image: ojt },
  { title: 'LinkUP Day with Full Scale (Career Talk)', issuer: 'Visayas State University', date: 'Nov 2023', image: linkup },
];
