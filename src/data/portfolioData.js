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
    linkedin: "https://www.linkedin.com/feed/foryou/",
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
    id: "bazar-dor",
    title: "BazarDor",
    subtitle: "Online Market Price Tracker",
    description:
      "A modern online market price tracker for exploring essential daily commodity prices in Bangladesh — browse products by category, compare price movements, and view market-wise pricing in a clean, responsive interface.",
    technologies: [
      "Next.js",
      "React",
      "JavaScript",
      "Tailwind CSS",
      "Better Auth",
      "MongoDB",
      "REST API",
    ],
    features: [
      "Track products with rising and falling prices",
      "Browse essential commodities by category with sorting",
      "Product details with units and market-wise prices",
      "Authentication and user accounts powered by Better Auth",
      "Responsive, API-driven interface with loading and error states",
    ],
    liveUrl: "https://bazar-dor-five-neon.vercel.app/",
    githubUrl: "https://github.com/Atik-Hassan-Abddula/bazar-dor",
    gradient: "from-indigo-600 via-blue-600 to-cyan-500",
    badge: "Market Price Tracker",
    previewType: "bazar",
    screenshot: "/screenshots/bazar-dor.png",
  },
  {
    id: "booknook",
    title: "BookNook",
    subtitle: "Online Library Management Platform",
    description:
      "A full-stack online library where readers can discover books, view detailed information, add new titles, borrow books, manage their borrows, and return them when finished.",
    technologies: [
      "Next.js",
      "React",
      "JavaScript",
      "Tailwind CSS",
      "Better Auth",
      "Node.js",
      "Express.js",
      "MongoDB",
    ],
    features: [
      "Discover books and view detailed book information",
      "Add new books to the shared library catalog",
      "Borrow books and return them from a personal dashboard",
      "Secure authentication with email and Google sign-in",
      "Dark/light theme toggle with a fully responsive layout",
    ],
    liveUrl: "https://book-libary-client.vercel.app/",
    clientGithubUrl:
      "https://github.com/Atik-Hassan-Abddula/book-libary-client",
    serverGithubUrl:
      "https://github.com/Atik-Hassan-Abddula/book-libary-server",
    gradient: "from-emerald-600 via-teal-600 to-green-700",
    badge: "Online Library",
    screenshot: "/screenshots/booknook.png",
  },
  {
    id: "mentorlagbe",
    title: "MentorLagbe",
    subtitle: "Tuition & Tutor Finding Platform",
    description:
      "A full-stack tuition management platform that connects students with qualified tutors — students can find and apply for tuitions, while tutors can publish tuition posts and manage applications from role-based dashboards.",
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
      "Explore detailed tuition opportunities and apply as a student",
      "Tutors publish and manage tuition posts and review applicants",
      "Track application statuses and manage teaching profiles",
      "Role-based dashboards for students, tutors, and admins",
      "Student reviews and ratings for accepted tutors",
      "Premium subscription plans with Stripe payment integration",
    ],
    liveUrl: "https://mentor-teal-nine.vercel.app/tuitions",
    clientGithubUrl:
      "https://github.com/Atik-Hassan-Abddula/mentorlagbe-client",
    serverGithubUrl:
      "https://github.com/Atik-Hassan-Abddula/mentorlagbe-server",
    gradient: "from-blue-600 via-indigo-600 to-violet-700",
    badge: "Tuition Management",
    screenshot: "/images/projects/mentorlagbe.png",
  },
  {
    id: "pixelmart",
    title: "PixelMart",
    subtitle: "Digital Marketplace",
    description:
      "A full-stack digital marketplace where buyers discover, compare, and purchase digital products, sellers manage listings and orders, and admins oversee users, seller verification, and platform activity.",
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Better Auth",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Stripe",
    ],
    features: [
      "Search, browse, and compare up to three digital products",
      "Cart, wishlist, and Stripe-powered checkout flow",
      "Buyer, seller, and admin dashboards with role-based access",
      "Seller verification workflow with admin approval",
      "AI-powered product recommendations and chat assistant",
    ],
    liveUrl: "https://pixel-client-jade.vercel.app/",
    clientGithubUrl:
      "https://github.com/Atik-Hassan-Abddula/PixelMart-Client",
    serverGithubUrl:
      "https://github.com/Atik-Hassan-Abddula/PixelMart-Server",
    gradient: "from-fuchsia-600 via-purple-600 to-indigo-700",
    badge: "Digital Marketplace",
    screenshot: "/screenshots/pixelmart.png",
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
