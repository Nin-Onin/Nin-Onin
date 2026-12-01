const portfolioData = {

  profile: {
    name: "Niño Austria",
    photo: "assets/profile.jpg",
    location: "Tanza, Cavite, Philippines",
    roles: "SOFTWARE DEVELOPER · AI/MACHINE LEARNING ENGINEER",
    resumeUrl: "assets/Austria_Resume.pdf",
    email: "oninaustria100@gmail.com",
    phone: "+63 938 364 0190",
  },

  about: [
    "Computer Science graduate specializing in Software Development and AI/Machine Learning Engineering, with hands-on experience building end-to-end applications and deploying intelligent systems that solve real-world problems. I bridge the gap between model research and production software, turning data-driven concepts into reliable, user-facing products.",
    "My work spans the full lifecycle — from raw dataset collection, cleaning, and feature extraction to training, optimizing, and evaluating ML/DL models, and integrating them into scalable web and mobile applications. I am currently seeking opportunities as a <strong>Software Developer</strong> or <strong>AI/ML Engineer</strong> where I can engineer robust software, build practical AI solutions, and contribute to a collaborative development team.",
  ],

  education: {
    logo: "assets/vsu_logo.png",
    school: "Visayas State University",
    degree: "BS in Computer Science",
    address: "Pangasugan, Baybay City, Leyte",
    dates: "Graduated at July 2026",
    credential: "DICT Diagnostic Exam Passer",
  },

  techStack: [
    { label: "Languages", items: ["Python", "C", "C++", "C#", "PHP", "Dart"] },
    {
      label: "Frameworks &amp; Libraries",
      items: ["Laravel", "Flutter", "Tailwind CSS", "TensorFlow", "Keras", "OpenCV", "NumPy", "Matplotlib", "Scikit-Learn"],
    },
    { label: "Database", items: ["MySQL", "SQLite", "Firebase"] },
    { label: "Tools &amp; Platforms", items: ["Git & GitHub", "Figma", "VS Code", "Jupyter Notebook", "Google Colab"] },
    { label: "AI &amp; ML", items: ["Deep Learning", "Machine Learning", "Image Processing", "Extract Transform Load (ETL)"] },
    { label: "Concepts", items: ["SDLC", "MVC Architecture", "Object-Oriented Programming"] },
    { label: "AI-Assisted Tools", items: ["Claude Code", "ChatGPT", "Gemini"] },
  ],

  // Listed newest first. `date` renders at the top-right of each project card.
  work: [
    {
      title: "Vanguard CKC",
      date: "Oct 2026 – Nov 2026",
      image: "assets/VanguardCKC_thumbnail.jpg",
      imagePosition: "center 25%",
      alt: "Vanguard CKC app interface",
      desc: "Android application for Student and Guardian views within the Vanguard CKC safety ecosystem — featuring live GPS tracking, SAFE RIDE QR transport verification, and lock-screen SOS response.",
      tags: ["Flutter", "Dart", "Firebase Auth", "Cloud Firestore", "Cloud Storage", "Cloud Messaging", "Cloud Functions"],
      isPrivateRepo: true,
    },
    {
      title: "PhytoScan",
      badge: "Undergraduate Thesis",
      date: "Dec 2025 – May 2026",
      image: "assets/phytoscan.png",
      alt: "PhytoScan app interface",
      desc: "Phytoplasma disease recognition for cassava — offline Android application.",
      tags: ["Python", "OpenCV", "NumPy", "Scikit-Learn", "Pre-Trained Models", "Keras", "TensorFlow", "TFLite", "Flutter", "Dart"],
      repoUrl: "https://github.com/Nin-Onin/PhytoScan",
      paperUrl: "https://drive.google.com/file/d/1oqo31XbOFRDcjoHEuZBLGNElOg3wckOD/view?usp=sharing",
      appUrl: "https://github.com/Nin-Onin/PhytoScan/releases/download/v1.0.0/app-release.apk",
    },
    {
      title: "Phytoplasma Cassava Dataset",
      date: "Dec 2025",
      image: "assets/dataset.png",
      alt: "Phytoplasma cassava dataset sample grid",
      desc: "Expert-validated, raw image dataset of healthy and infected leaves. Images were collected at Visayas State University Germplasm Collection, Baybay City, Leyte, under controlled and uncontrolled environments.",
      tags: ["Expert-Validated"],
      repoUrl: "https://kaggle.com/datasets/5ff69c3ca9c90434d89a545729e901cfcfd73bb4a15279fd82509b2a171977e3",
      isKaggle: true,
    },
    {
      title: "islakonek",
      date: "Jun 2024 – Aug 2024",
      image: "assets/islakonek_thumbnail.jpg",
      imagePosition: "center 25%",
      alt: "islakonek web app dashboard",
      desc: "Web-based contact management system meticulously crafted using the PHP Laravel framework, along with modern CSS frameworks and MySQL as the database.",
      tags: ["Laravel", "PHP", "Blaze", "Tailwind CSS", "MySQL"],
      repoUrl: "https://github.com/Nin-Onin/islakonek",
    },
    {
      title: "GymGenius",
      date: "Jan 2023 – May 2023",
      image: "assets/gymgenius.jpg",
      alt: "GymGenius desktop app interface",
      desc: "Desktop gym management system — automate membership registration, scheduling, payment processing, equipment management, and customer and gym staff database management.",
      tags: ["C#", ".NET Framework", "SQLite", "Figma"],
      paperUrl: "https://drive.google.com/file/d/1C4VZLt5vF0qLtCVDgMUcaXwtIPXNMykR/view?usp=sharing",
      repoUrl: "https://github.com/Nin-Onin/GymGenius",
    },
  ],

  certifications: [
    { name: "DICT Diagnostic Exam Passer", issuer: "Department. of Information and Communication Technology", link: "https://drive.google.com/file/d/1IczJzW62iNytZqSTqLSzLu4etOOGc2wl/view?usp=sharing" },
    { name: "On-The-Job Training Course", issuer: "CVISNET Foundation Inc.", link: "https://drive.google.com/file/d/1dwyV3oXJaFszv1HR9wsErAkTXfsLHIph/view?usp=sharing" },
    { name: "Machine Learning 101: Demystifying the Magic", issuer: "XALTIUS PTE. LTD.", link: "https://drive.google.com/file/d/1kc8jAYkyMF1hv2FaVCJUtjade_Jqy_-i/view?usp=sharing" },
    { name: "Fundamentals of Python Programming", issuer: "Data Analytics Philippines", link: "https://drive.google.com/file/d/1gWLsBF5mzV2TiYo2UJNtExpKvPDwqeqp/view?usp=sharing" },
    { name: "Fundamentals of Statistics with Microsoft Excel", issuer: "Data Analytics Philippines", link: "https://drive.google.com/file/d/11-F-b4hjIkHOhwT0LS-3SCG8S7hDfjll/view?usp=sharing" },
    { name: "Querying Fundamentals with MySQL Essentials for Beginners", issuer: "Data Analytics Philippines", link: "https://drive.google.com/file/d/1J-03SQkn2tDDhfGjPlk7LlvZGlJNuLLZ/view?usp=sharing" },
    { name: "Intro to Quantum Natural Language Processing (QNLP)", issuer: "Quantum Computing Society of the Philippines", link: "https://drive.google.com/file/d/1Emgd2LzzWEH_sR3xjkGz6hLTuP46w28w/view?usp=sharing" },
    { name: "Getting Grounded on Analytics", issuer: "Analytics Association of the Philippines", link: "https://drive.google.com/file/d/15w3_23r7T_28eWaAI4BN44u8h23pUxHI/view?usp=sharing" },
    { name: "2024 Handa Pilipinas: Visayas Leg", issuer: "Department of Science and Technology", link: "https://drive.google.com/file/d/18t3pwP7Y9wd9lC7TDoirnqLiZ6STOROl/view?usp=sharing" },
    { name: "LinkUp Day with Full Scale (Career Talk)", issuer: "Full Scale", link: "https://drive.google.com/file/d/1jYSeYIS3MMM3QdcvN2_1XdMjLV6hlpFg/view?usp=sharing" },
  ],

  social: [
    { platform: "LinkedIn", handle: "/in/nin-austria", url: "https://www.linkedin.com/in/nin-austria", icon: "linkedin" },
    { platform: "GitHub", handle: "/Nin-Onin", url: "https://github.com/Nin-Onin", icon: "github" },
    { platform: "Kaggle", handle: "/nioaustria", url: "https://www.kaggle.com/nioaustria", icon: "kaggle" },
    { platform: "Facebook", handle: "/onen.austria", url: "https://www.facebook.com/onen.austria/", icon: "facebook" },
  ],
};
