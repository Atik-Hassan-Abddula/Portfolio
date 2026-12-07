export const personalInfo = {
  name: "Atik Hassan",
  role: "Full Stack Developer",
  tagline: "I Build Modern Web Experiences",
  profileImage: "/file_00000000d4688246bc73f1a5ab8b9b4c.png",

  shortBio:
    "Full Stack Developer specializing in building high-performance, accessible, and responsive web applications with Next.js, React, JavaScript, and Tailwind CSS.",

  fullBio: [
    "I am a passionate Full Stack Developer with an eye for UI/UX detail, scalable web architecture, and clean code. My journey began with learning core web fundamentals, which developed into engineering full-featured, interactive modern web applications.",

    "I specialize in the modern JavaScript ecosystem, component-driven client and server architectures using React and Next.js, responsive layouts with Tailwind CSS, and collaborative version control using Git and GitHub. I prioritize performance, accessibility, and intuitive user experience.",

    "My goal is to continue creating robust, human-centric web applications and collaborating with forward-thinking teams on impactful digital solutions.",
  ],

  status: "Available for new opportunities",
  location: "Gazipur, Bangladesh",
  email: "atik508030@gmail.com",

  socials: {
    github: "https://github.com/Atik-Hassan-Abddula",
    linkedin: "https://www.linkedin.com/in/atik-hassan-2932a844b/",
    // TODO: replace with your real Facebook profile URL
    facebook: "https://www.facebook.com/atik.hasan.218336",
    // TODO: replace with your real WhatsApp link, e.g. https://wa.me/8801XXXXXXXXX
    whatsapp: "https://wa.me/8801600176795",
    twitter: null,
  },

  resumeUrl: "#resume-preview",
};

export const aboutHighlights = [
  {
    title: "Full Stack Architecture",
    description:
      "Component-driven design systems, clean state management, and modern client-server architecture.",
    icon: "Layout",
  },
  {
    title: "Pixel-Perfect UI/UX",
    description:
      "Building responsive, intuitive, and accessible user interfaces with clean responsive breakpoints.",
    icon: "Palette",
  },
  {
    title: "High Performance",
    description:
      "Optimizing performance, asset delivery, and fast rendering across devices.",
    icon: "Zap",
  },
  {
    title: "Version Control & Git Flow",
    description:
      "Using Git and GitHub for version control and collaborative development.",
    icon: "GitBranch",
  },
];

export const stats = [
  { label: "Core Stack", value: "Next.js" },
  { label: "Component Model", value: "React 19" },
  { label: "Styling System", value: "Tailwind CSS" },
  { label: "Design Fidelity", value: "100%" },
];

export const projectsData = [
  {
    id: "bangla-news-24",
    title: "Bangla News 24",
    subtitle: "Bangla News & Breaking News Platform",
    description:
      "A modern Bengali news platform built with Next.js, featuring category filtering, breaking news ticker, most-read articles, dynamic article pages, and authentication.",
    technologies: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "MongoDB",
      "Better Auth",
      "REST API",
    ],
    features: [
      "Real-time breaking news ticker & category filtering",
      "Dynamic article pages with Bengali typography",
      "Authentication system powered by Better Auth",
      "Scalable MongoDB backend with REST API",
    ],
    liveUrl: "https://bangla-news-24-rho-six.vercel.app/",
    githubUrl: "https://github.com/Atik-Hassan-Abddula/bangla-news-24-",
    gradient: "from-red-600 via-rose-600 to-orange-500",
    badge: "News Platform",
    previewType: "news",
    screenshot: "/screenshots/bangla-news-24.png",
  },
  {
    id: "fit-logs",
    title: "Fit-Logs",
    subtitle: "Fitness & Workout Tracking App",
    description:
      "A comprehensive fitness tracking web application built with Next.js for exploring targeted exercises, structuring workout routines, and monitoring progress.",
    technologies: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "JavaScript",
      "REST API",
    ],
    features: [
      "Explore targeted exercises by muscle group",
      "Structure custom workout routines",
      "Track and monitor fitness progress",
      "Responsive design for on-the-go use",
    ],
    liveUrl: "https://fit-logs-atik-hasan.netlify.app/Card",
    githubUrl: "https://github.com/Atik-Hassan-Abddula/Fit-Logs",
    gradient: "from-emerald-500 via-teal-600 to-cyan-600",
    badge: "Fitness Tracker",
    previewType: "fitness",
    screenshot: "/screenshots/fit-logs.png",
  },
  {
    id: "bazar-dor",
    title: "Bazar-Dor",
    subtitle: "Learning & Building New Experiences",
    description:
      "An interactive web platform focused on real-time market insights and dynamic price tracking, continuously refined to sharpen full-stack development skills.",
    technologies: [
      "Next.js",
      "React",
      "JavaScript",
      "Tailwind CSS",
    ],
    features: [
      "Real-time commodity price tracking",
      "Dynamic market insight dashboards",
      "Interactive data visualization",
      "Continuously refined full-stack architecture",
    ],
    liveUrl: "https://bazar-dor-five-neon.vercel.app/",
    githubUrl: "https://github.com/Atik-Hassan-Abddula/bazar-dor",
    gradient: "from-indigo-600 via-blue-600 to-cyan-500",
    badge: "Web Platform",
    previewType: "bazar",
    screenshot: "/screenshots/bazar-dor.png",
  },
  {
    id: "booknook",
    title: "BookNook",
    subtitle: "Online Library Platform",
    description:
      "An online library where users can browse and explore books, add new books, borrow titles, view borrowed books, and return them once finished reading.",
    technologies: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "Lucide Icons",
    ],
    features: [
      "Browse and explore a curated book collection",
      "Add new books to the library catalog",
      "Borrow and return books seamlessly",
      "Track your borrowed book history",
    ],
    liveUrl: "https://book-libary-client.vercel.app/",
    githubUrl: "https://github.com/Atik-Hassan-Abddula/book-libary-client",
    gradient: "from-emerald-600 via-teal-600 to-green-700",
    badge: "Online Library",
    screenshot: "/screenshots/booknook.png",
  },
  {
  id: "mentorlagbe",
  title: "MentorLagbe",
  subtitle: "Online Tuition & Tutor Finding Platform",
  description:
    "A full-stack tuition management platform where students can find tutors, explore tuition opportunities, post tuition requirements, apply for tuition jobs, and manage their learning experience. Tutors can discover opportunities, submit applications, and manage their profiles.",
  technologies: [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Node.js",
    "Express.js",
    "MongoDB",
    "Stripe",
  ],
  features: [
    "Explore and search tuition opportunities",
    "Filter tuitions by subject, class level, and mode",
    "Students can post and manage tuition listings",
    "Tutors can apply for available tuition opportunities",
    "Role-based dashboards for students, tutors, and admins",
    "Subscription plans with Stripe payment integration",
  ],
  liveUrl: "https://mentor-teal-nine.vercel.app/",
  githubUrl: "https://github.com/Atik-Hassan-Abddula/mentorlagbe-client",
  gradient: "from-blue-600 via-indigo-600 to-violet-700",
  badge: "Tuition Management",
  screenshot: "/images/projects/mentorlagbe.png",
},
];

export const educationData = [
  {
    id: "diploma-cse",
    degree: "Diploma in Computer Science & Engineering (CSE)",
    institution: "Computer Science & Engineering",
    period: "Present",
    status: "Currently Studying",
    badgeColor: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400",
    description:
      "Acquiring strong computer science foundations including algorithms, data structures, software engineering methodologies, web development, and database architecture.",
  },
  {
    id: "ssc",
    degree: "Secondary School Certificate (SSC)",
    institution: "Secondary Education",
    period: "Completed",
    status: "Passed",
    badgeColor: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400",
    description:
      "Completed secondary education with focused studies in sciences, analytical reasoning, and mathematics.",
  },
];

export const certificationsData = [
  {
    id: "computer-operation",
    title: "Computer Operation — Level 3",
    type: "Professional Certification",
    level: "National Skill Standard Level 3",
    badgeColor: "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-400",
    description:
      "Certified competency in advanced computer operation, system utilities, digital workflows, and information management.",
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing — Level 3",
    type: "Professional Certification",
    level: "National Skill Standard Level 3",
    badgeColor: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
    description:
      "Certified knowledge in digital brand positioning, online engagement, web analytics, and content distribution strategies.",
  },
];
