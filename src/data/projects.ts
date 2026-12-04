import type { ImageMetadata } from 'astro';

import phytoCover from '../assets/projects/phytoscan-cover.jpg';
import vanguardCover from '../assets/projects/vanguard-cover.jpg';
import gymCover from '../assets/projects/gymgenius-cover.jpg';
import islaCover from '../assets/projects/islakonek-cover.jpg';
import datasetCover from '../assets/projects/dataset-cover.jpg';

import pHome from '../assets/projects/phytoscan/6a-home_screen_eng.jpg';
import pHomeFil from '../assets/projects/phytoscan/6b-home_screen_fil.jpg';
import pCapture from '../assets/projects/phytoscan/7a-capture_image_eng.jpg';
import pCrop from '../assets/projects/phytoscan/9a-crop_screen_eng.jpg';
import pAnalyze from '../assets/projects/phytoscan/10a_analyze_screen_eng.jpg';
import pHealthy from '../assets/projects/phytoscan/11a_result_healthy_eng.jpg';
import pInfected from '../assets/projects/phytoscan/12a_result_infected_eng.jpg';
import pHealthyFil from '../assets/projects/phytoscan/11b_result_infected_fil.jpg';
import pCurves from '../assets/projects/phytoscan/learning_curves.png';

import gLogin from '../assets/projects/gymgenius/LoginForm.png';
import gDashboard from '../assets/projects/gymgenius/dashboard.png';
import gMember from '../assets/projects/gymgenius/AddNewMember.png';
import gEquipment from '../assets/projects/gymgenius/Equipment1.png';
import gManage from '../assets/projects/gymgenius/ManageMember.png';
import gPayment from '../assets/projects/gymgenius/Payment1.png';
import gReceipt from '../assets/projects/gymgenius/Receipt.png';

export interface ProjectLink {
  label: string;
  href: string;
  kind: 'demo' | 'repo' | 'paper' | 'data' | 'contact';
}

export interface Shot {
  src: ImageMetadata;
  alt: string;
  caption: string;
}

export interface CaseStudy {
  summary: string;
  problem: string;
  built: string[];
  result: string[];
  role: string;
  timeline: string;
  note?: string;
  gallery: Shot[];
  galleryKind: 'phone' | 'wide' | 'none';
}

export interface Project {
  slug: string;
  name: string;
  badge?: string;
  oneLine: string;
  role: string;
  timeline: string;
  tags: string[];
  cover: ImageMetadata;
  coverAlt: string;
  links: ProjectLink[];
  caseStudy?: CaseStudy;
}

const PHYTO_REPO = 'https://github.com/Nin-Onin/PhytoScan';
const PHYTO_APK = 'https://github.com/Nin-Onin/PhytoScan/releases/download/v1.0.0/app-release.apk';
const PHYTO_PAPER = 'https://drive.google.com/file/d/1oqo31XbOFRDcjoHEuZBLGNElOg3wckOD/view?usp=sharing';
const DATASET = 'https://kaggle.com/datasets/5ff69c3ca9c90434d89a545729e901cfcfd73bb4a15279fd82509b2a171977e3';

export const projects: Project[] = [
  {
    slug: 'phytoscan',
    name: 'PhytoScan',
    badge: 'UNDERGRADUATE THESIS',
    oneLine: 'Detects phytoplasma in cassava leaves offline, with 98.13% accuracy on the phone model.',
    role: 'AI/ML engineer and mobile developer',
    timeline: 'Dec 2025 – May 2026',
    tags: ['Python', 'TensorFlow', 'Keras', 'TFLite', 'OpenCV', 'Flutter', 'Dart'],
    cover: phytoCover,
    coverAlt: 'Three PhytoScan screens: the home screen, an infected-leaf result at 99.67% confidence and a healthy-leaf result',
    links: [
      { label: 'Download the Android app', href: PHYTO_APK, kind: 'demo' },
      { label: 'Read the thesis', href: PHYTO_PAPER, kind: 'paper' },
      { label: 'Dataset on Kaggle', href: DATASET, kind: 'data' },
      { label: 'Source on GitHub', href: PHYTO_REPO, kind: 'repo' },
    ],
    caseStudy: {
      summary:
        'An offline Android app that tells cassava farmers whether a leaf has phytoplasma, from a model I trained on a dataset I built.',
      problem:
        'Cassava farmers need to catch phytoplasma early, but confirming it usually takes an expert, and fields often have no internet. I set out to put a reliable check on an ordinary Android phone.',
      built: [
        'An expert-validated dataset of 4,020 cassava leaf images from 4 varieties, healthy and infected, collected at Visayas State University under field and controlled conditions and validated by its Department of Pest Management.',
        'Four convolutional neural networks trained and compared: MobileNetV2, ResNet34, EfficientNetB0 and a simple baseline.',
        'The best model, EfficientNetB0, converted to TensorFlow Lite and built into a bilingual Filipino–English Flutter app that runs fully offline, with disease information and treatment recommendations.',
      ],
      result: [
        'EfficientNetB0 reached 98.51% accuracy, with a Cohen’s kappa of 0.97.',
        'The on-phone TensorFlow Lite model kept 98.13% accuracy at 4.33 MB.',
        'In an ISO/IEC 25010 evaluation with farmers, plant experts and PhilRootcrops researchers, the app scored 4.29 out of 5 (“Very High”).',
      ],
      role: 'AI/ML engineer and mobile developer: undergraduate thesis at Visayas State University',
      timeline: 'December 2025 to May 2026',
      galleryKind: 'phone',
      gallery: [
        { src: pHome, alt: 'PhytoScan home screen in English with a button to scan a leaf', caption: 'Home, English' },
        { src: pHomeFil, alt: 'PhytoScan home screen in Filipino', caption: 'Home, Filipino' },
        { src: pCapture, alt: 'Camera screen framing a cassava leaf', caption: 'Capture' },
        { src: pCrop, alt: 'Crop screen for selecting the leaf area', caption: 'Crop' },
        { src: pAnalyze, alt: 'Analyzing screen with a progress bar over a cassava leaf photo', caption: 'Analyzing' },
        { src: pHealthy, alt: 'Result screen: healthy leaf at 98.73% confidence, with recommendations', caption: 'Healthy result' },
        { src: pInfected, alt: 'Result screen: infected leaf at 99.67% confidence, with treatment recommendations', caption: 'Infected result' },
        { src: pHealthyFil, alt: 'Result screen in Filipino: Malusog (healthy) at 98.73% confidence', caption: 'Healthy result, Filipino' },
      ],
    },
  },
  {
    slug: 'vanguard-ckc',
    name: 'Vanguard CKC',
    oneLine: 'A student-safety app with live GPS, ride checks and SOS, backed by 1,190 automated tests.',
    role: 'Full-stack mobile developer (freelance)',
    timeline: 'Oct – Nov 2026',
    tags: ['Flutter', 'Dart', 'Firebase'],
    cover: vanguardCover,
    coverAlt: 'Two Vanguard CKC screens: sign-in and a student home screen with an SOS button. The school’s name and crest are blurred.',
    links: [{ label: 'Request a walkthrough', href: '/?type=mobile#contact', kind: 'contact' }],
    caseStudy: {
      summary:
        'An Android app for a private high school that lets guardians follow students’ trips, verifies rides and raises an alarm fast.',
      problem:
        'A private high school wanted safer night travel for its students, with guardians able to see trips and the school able to verify rides and respond to emergencies.',
      built: [
        'An Android app for students and guardians in Flutter and Firebase, with 24 feature modules.',
        'Document-verified sign-up, QR guardian linking, live GPS with geofence and off-route alerts, and QR and plate checks to verify rides.',
        'A tiered SOS that works from the lock screen, and incident reports with photo and audio evidence.',
        'I designed 128 screens in Claude Design and built the app with Claude Code against a 26-step roadmap.',
      ],
      result: [
        'Delivered in November 2026.',
        '1,190 automated tests.',
        'Over 1,500 lines of role-based security rules, checked by 834 emulator tests, keep confidential child-protection reports hidden from guardians.',
        'More than 60 defects fixed across two validation passes and a WCAG and TalkBack accessibility pass.',
      ],
      role: 'Full-stack mobile developer, freelance and remote',
      timeline: 'October to November 2026',
      note: 'The app is private to the school, so I show it in a walkthrough with demo data only.',
      galleryKind: 'none',
      gallery: [],
    },
  },
  {
    slug: 'gymgenius',
    name: 'GymGenius',
    oneLine: 'Moves a gym’s memberships, schedules, payments and equipment from paper into one desktop app.',
    role: 'Desktop application developer',
    timeline: 'Jan – May 2023',
    tags: ['C#', '.NET Framework', 'Windows Forms', 'SQL Server', 'Figma'],
    cover: gymCover,
    coverAlt: 'GymGenius windows: the green sign-in screen in front of the new-member form',
    links: [
      { label: 'Read the paper', href: 'https://drive.google.com/file/d/1C4VZLt5vF0qLtCVDgMUcaXwtIPXNMykR/view?usp=sharing', kind: 'paper' },
      { label: 'Source on GitHub', href: 'https://github.com/Nin-Onin/GymGenius', kind: 'repo' },
    ],
    caseStudy: {
      summary: 'A Windows desktop app that replaces a gym’s paper records for members, staff, payments and equipment.',
      problem: 'Gym records for memberships, schedules, payments and equipment were kept on paper.',
      built: [
        'A Windows desktop app in C# (Windows Forms, .NET Framework 4.7.2) on a Microsoft SQL Server database.',
        'Screens to register members and staff, search and manage their records, track equipment, and take payments with a printed receipt.',
        'A sign-in screen, a dashboard and membership plans from a single session up to 12 months.',
      ],
      result: ['Four core operations (membership, scheduling, payments and equipment) moved from paper into one system.'],
      role: 'Desktop application developer: a final project for my Application Development course (CSci 23), built on my own from requirements to working app',
      timeline: 'January to May 2023',
      galleryKind: 'wide',
      gallery: [
        { src: gLogin, alt: 'GymGenius sign-in screen with the green GymGenius logo', caption: 'Sign in' },
        { src: gDashboard, alt: 'GymGenius dashboard with the main menu over a gym photo', caption: 'Dashboard' },
        { src: gMember, alt: 'New member form with personal details, membership plan and trainer fields', caption: 'New member' },
        { src: gManage, alt: 'Manage members screen with a records table, search by ID and delete', caption: 'Manage members' },
        { src: gEquipment, alt: 'Equipment form with name, purpose, muscles used, delivery date and cost', caption: 'Equipment' },
        { src: gPayment, alt: 'Payment form with member details, payment month and amount', caption: 'Payment' },
        { src: gReceipt, alt: 'Printed receipt confirming a new registration', caption: 'Receipt' },
      ],
    },
  },
  {
    slug: 'islakonek',
    name: 'islakonek',
    oneLine: 'A Laravel contact management system with full create, read, update and delete for contacts and island records.',
    role: 'Software engineering intern, CVISNET Foundation',
    timeline: 'Jun – Aug 2024',
    tags: ['Laravel', 'PHP', 'Blade', 'Tailwind CSS', 'MySQL'],
    cover: islaCover,
    coverAlt: 'islakonek Islands screen in a browser: a searchable table of island records with edit and delete buttons',
    links: [{ label: 'Source on GitHub', href: 'https://github.com/Nin-Onin/islakonek', kind: 'repo' }],
  },
  {
    slug: 'cassava-dataset',
    name: 'Phytoplasma Cassava Dataset',
    oneLine: '4,020 expert-validated photos of healthy and infected cassava leaves, public on Kaggle.',
    role: 'Data collection and curation for my thesis',
    timeline: 'Dec 2025',
    tags: ['Image dataset', 'Kaggle'],
    cover: datasetCover,
    coverAlt: 'Grid of cassava leaf photos: healthy leaves on the left, infected leaves on the right',
    links: [{ label: 'View on Kaggle', href: DATASET, kind: 'data' }],
  },
];

export const featured = projects.filter((p) => p.caseStudy);
export const learningCurves: Shot = {
  src: pCurves,
  alt: 'EfficientNetB0 training and validation accuracy and loss curves over the training epochs',
  caption: 'EfficientNetB0 learning curves',
};
