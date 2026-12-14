export interface SocialLink {
  label: string;
  href: string;
  icon: "github" | "linkedin" | "instagram" | "x" | "mail" | "phone" | "globe";
}

export interface PhilosophyItem {
  id: string;
  label: string;
  title: string;
  description: string;
}

export interface TimezoneOption {
  id: "UK" | "India" | "USA";
  label: string;
  flag: string;
  timeZone: string;
  coordinates: [number, number]; // [lat, lng]
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  role?: string;
  summary: string;
  bullets: string[];
  tech: string[];
  repoUrl: string;
  liveUrl: string | null;
  certificateUrl?: string;
  accentColor: string;
  backdropGradient: string;
  mockups: {
    desktop: string | null;
    mobilePrimary: string | null;
    mobileSecondary: string | null;
    isPlaceholder: boolean;
  };
}

export interface SkillChip {
  name: string;
  category: "programming" | "frontend" | "backend" | "tools";
}

export interface TimelineEntry {
  id: string;
  period: string;
  organization: string;
  location: string;
  category: string;
  role: string;
  paragraphs: string[];
  tech: string[];
  certificateUrl?: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  location: string;
}

export interface CertificationEntry {
  id: string;
  title: string;
  badge: string;
  issuer: string;
  period: string;
  details: string;
  undersigned?: string;
  certificateUrl: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatarUrl: string | null;
  isPlaceholder: boolean;
}

export interface BlogPostPreview {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  category: string;
  excerpt: string;
  paragraphs: string[];
  highlights?: string[];
  tags: string[];
  linkedinUrl?: string;
  certificateUrl?: string;
  isPlaceholder: boolean;
}

export interface UsesItem {
  category: string;
  name: string;
  description: string;
  isPlaceholder: boolean;
}

export const siteContent = {
  profile: {
    fullName: "Viraj Thukrul",
    firstName: "Viraj",
    lastName: "Thukrul",
    heroDisplay: "VIRAJ",
    monogram: "VT",
    role: "B.Tech Student",
    taglineTop: "B.TECH STUDENT",
    taglineBottom: "BUILDING REAL-WORLD APPS",
    location: "Mumbai, India",
    locationShort: "MUMBAI, IN",
    timeZone: "Asia/Kolkata",
    email: "virajthukrul0404@gmail.com",
    phone: "+91 8767797581",
    showPhone: true,
    existingPortfolioUrl: "https://viraj-dev-portfolio.vercel.app",
    resumeUrl:
      "https://drive.google.com/file/d/1nBBthBMmvutiihG2vKJ09XsT7iOyY9fi/view?usp=drive_link",
    githubUsername: "virajthukrul0404-stack",
    githubAvatarUrl: "https://avatars.githubusercontent.com/u/255799034?v=4",
    avatarImage: null as string | null, // Supply personal portrait in /public/images/avatar.jpg
    availableForWork: true,
    availabilityText: "Available for work",
    softSkills: ["Team Collaboration", "Communication", "Adaptability"],
  },

  seo: {
    title: "Viraj Thukrul — Full-Stack & AI Developer",
    description:
      "Second-year Computer Engineering student in Mumbai building full-stack and AI-driven applications with React, Next.js, FastAPI, Python, and real-time web technologies.",
    url: "https://viraj-dev-portfolio.vercel.app",
  },

  socials: [
    {
      label: "GitHub",
      href: "https://github.com/virajthukrul0404-stack",
      icon: "github",
    },
    {
      label: "LinkedIn",
      href: "https://linkedin.com/in/virajthukrul",
      icon: "linkedin",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/thk.viraj?evlk=ZDNlZDc0MzIxNw==",
      icon: "instagram",
    },
    {
      label: "X",
      href: "https://x.com/viraj_thuk64094",
      icon: "x",
    },
    {
      label: "Email",
      href: "mailto:virajthukrul0404@gmail.com",
      icon: "mail",
    },
  ] satisfies SocialLink[],

  navigation: {
    primary: [
      { label: "Home", path: "/" },
      { label: "About", path: "/about" },
      { label: "Work", path: "/projects" },
      { label: "Blogs", path: "/blogs" },
    ],
    more: {
      featured: {
        label: "Labs",
        description: "Interactive UI & 3D experiments",
        path: "/projects",
      },
      items: [
        {
          label: "Links",
          subtitle: "Socials & Profiles",
          path: "/links",
          icon: "users" as const,
        },
        {
          label: "Uses",
          subtitle: "My gear & software",
          path: "/uses",
          icon: "laptop" as const,
        },
        {
          label: "Guestbook",
          subtitle: "Sign my wall",
          path: "/guestbook",
          icon: "feather" as const,
        },
      ],
    },
    cta: {
      label: "Book a Call",
      path: "/book-call",
    },
  },

  hero: {
    badge: {
      label: "Top 5 · FixForward 2026",
      href: "/projects",
    },
    headline: "VIRAJ",
    subtitleCaps: "I BUILD FULL-STACK & AI PRODUCTS THAT",
    subtitleItalic: "solve real problems.",
    bottomLeft: {
      line1: "BASED IN MUMBAI,",
      line2: "INDIA",
    },
    bottomRight: {
      line1: "FULL STACK DEV,",
      line2: "& AI BUILDER",
    },
  },

  bento: {
    profileCard: {
      firstName: "Viraj",
      lastName: "Thukrul",
      locationLabel: "MUMBAI, IN",
      randomizeLabel: "Randomize",
      mixingLabel: "Mixing…",
      statusHint: "DRAG TO ROTATE · DRAG A FACE TO TURN",
      statusSolved: "SOLVED ✓",
      cubeAriaLabel:
        "Interactive 3x3 Rubik's cube — drag empty space to rotate, drag a face to turn a layer",
    },
    centerCard: {
      eyebrow: "REAL-TIME SYSTEMS",
      headingRegular: "Built for",
      headingItalic: "real users.",
      description:
        "Second-year Computer Engineering student passionate about building full-stack and AI-driven applications focused on solving real-world problems.",
      philosophyHeading: "PHILOSOPHY",
      philosophies: [
        {
          id: "fullstack",
          label: "Full-Stack",
          title: "End-to-End Ownership",
          description:
            "Designing scalable Prisma & PostgreSQL schemas alongside responsive React and Next.js interfaces.",
        },
        {
          id: "realtime",
          label: "Real-Time",
          title: "Low-Latency Systems",
          description:
            "Connecting users reliably with WebRTC, Socket.io, TURN servers, and server-sent event streams.",
        },
        {
          id: "ai",
          label: "AI",
          title: "Applied Intelligence",
          description:
            "Turning complex workflows into practical tools—from AI session summaries to compliance intelligence.",
        },
        {
          id: "scale",
          label: "Scale",
          title: "Production Ready",
          description:
            "Shipping containerized, tested services with FastAPI, Node.js, Docker, Vercel, and Render.",
        },
      ] satisfies PhilosophyItem[],
    },
    connectCard: {
      eyebrow: "Available for work",
      headingRegular: "LET'S BUILD",
      headingItalic: "something useful.",
      copyPrompt: "TAP TO MAIL DIRECTLY",
      copiedToast: "Email copied to clipboard",
      buttonLabel: "CONNECT NOW",
      buttonPath: "/contact",
    },
    globeCard: {
      eyebrow: "OPEN TO REMOTE",
      heading: "Collaborating across\ntime zones",
      remoteLabel: "REMOTE",
      timezones: [
        {
          id: "UK",
          label: "UK",
          flag: "🇬🇧",
          timeZone: "Europe/London",
          coordinates: [51.5072, -0.1276],
        },
        {
          id: "India",
          label: "India",
          flag: "🇮🇳",
          timeZone: "Asia/Kolkata",
          coordinates: [19.076, 72.8777],
        },
        {
          id: "USA",
          label: "USA",
          flag: "🇺🇸",
          timeZone: "America/New_York",
          coordinates: [40.7128, -74.006],
        },
      ] satisfies TimezoneOption[],
    },
    ventureCard: {
      headingRegular: "Built",
      headingItalic: "Clario",
      tagline: "< Real-Time EdTech Platform />",
      href: "https://clario-blond.vercel.app",
      mockups: [
        {
          title: "Clario Live Call",
          image: null as string | null,
          isPlaceholder: true,
        },
        {
          title: "Clario Workspace",
          image: null as string | null,
          isPlaceholder: true,
        },
        {
          title: "Clario AI Summary",
          image: null as string | null,
          isPlaceholder: true,
        },
      ],
    },
  },

  projects: [
    {
      id: "clario",
      slug: "clario",
      title: "Clario",
      subtitle: "EdTech Platform — Full Stack & Real-Time Communication Developer",
      role: "Full Stack & Real-Time Communication Developer",
      summary:
        "Built Clario as part of FixForward 2026, where the project ranked among the Top 5 out of 1,495+ teams nationwide and received incubation support from the Ratan Tata Innovation Hub. Features live video calling, AI-powered session summaries, and production-ready deployment.",
      bullets: [
        "Ranked Top 5 of 1,495+ teams at FixForward 2026 with Ratan Tata Innovation Hub incubation support",
        "WebRTC, Socket.io, and TURN Server for secure, low-latency real-time audio/video peer-to-peer connectivity",
        "Prisma ORM schema design, scalable backend services, and AI-powered session summaries",
      ],
      tech: [
        "Next.js",
        "React",
        "TypeScript",
        "Prisma ORM",
        "PostgreSQL",
        "WebRTC",
        "Socket.io",
        "TURN Server",
        "Tailwind CSS",
        "Vercel",
      ],
      repoUrl: "https://github.com/virajthukrul0404-stack/Clario",
      liveUrl: "https://clario-blond.vercel.app",
      certificateUrl:
        "https://drive.google.com/file/d/1rilHJPF1shCBMu0YdbdgB1MY4x7QTEP6/view?usp=sharing",
      accentColor: "#DC2626",
      backdropGradient: "linear-gradient(135deg, #991b1b 0%, #dc2626 100%)",
      mockups: {
        desktop: null,
        mobilePrimary: null,
        mobileSecondary: null,
        isPlaceholder: true,
      },
    },
    {
      id: "legalease-ai",
      slug: "legalease-ai",
      title: "LegalEase AI",
      subtitle: "AI-Powered Legal Intelligence Platform for Indian Startups",
      role: "Full-Stack Developer",
      summary:
        "A React (Vite) and FastAPI full-stack platform that turns business ideas into India-specific compliance reports covering required licenses, risk assessments, cost estimates, and action steps—complete with a workspace, document vault, and PDF/Excel exports.",
      bullets: [
        "Converts founder business ideas into structured India-specific compliance reports with licenses, risks, and action steps",
        "Legal intelligence dashboard with feasibility, risk & complexity analysis, workspace tracker, and document vault",
        "Offline-ready PDF (ReportLab) and Excel (OpenPyXL) report exports for sharing and review",
      ],
      tech: [
        "React",
        "Vite",
        "JavaScript",
        "FastAPI",
        "Python",
        "SQLite",
        "Vercel",
      ],
      repoUrl: "https://github.com/virajthukrul0404-stack/Legal-Ease-AI",
      liveUrl: "https://legal-ease-founders.vercel.app/",
      accentColor: "#6D28D9",
      backdropGradient: "linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)",
      mockups: {
        desktop: null,
        mobilePrimary: null,
        mobileSecondary: null,
        isPlaceholder: true,
      },
    },
    {
      id: "campus-complaint-system",
      slug: "campus-complaint-system",
      title: "Campus Complaint System",
      subtitle: "Something broken? Pin it up.",
      role: "Full-Stack Developer",
      summary:
        "A full-stack campus grievance management platform where students file campus issues (hostel, WiFi, canteen, academics) and track them live using unique ticket IDs, featuring isolated student and admin portals, anonymity safeguards, and a public Resolved Cases board.",
      bullets: [
        "Live student issue filing (hostel, WiFi, canteen, academics) and tracking via unique ticket IDs",
        "Isolated student and admin portals with secure login, action notes, and real-time SSE notifications",
        "Public 'Resolved Cases' board and stats dashboard (total complaints, resolved cases, average resolution time), deployed on Render",
      ],
      tech: [
        "Java",
        "Jakarta Servlet",
        "JSP",
        "MySQL",
        "HikariCP",
        "SSE",
        "Docker",
        "Render",
      ],
      repoUrl: "https://github.com/virajthukrul0404-stack/college-complaint-system",
      liveUrl: "https://college-complaint-system-uf8j.onrender.com/",
      accentColor: "#B91C1C",
      backdropGradient: "linear-gradient(135deg, #7f1d1d 0%, #b91c1c 100%)",
      mockups: {
        desktop: null,
        mobilePrimary: null,
        mobileSecondary: null,
        isPlaceholder: true,
      },
    },
    {
      id: "datastraw-covrd",
      slug: "datastraw-covrd",
      title: "Datastraw · COVRD",
      subtitle: "Smart Roster Management System",
      role: "Full-Stack & Systems Developer",
      summary:
        "A deterministic, explainable monochrome roster scheduling and conflict-detection web application for multi-brand customer-experience operations teams—decoupling process operating calendars from employee schedules and recommending coverage-safe backups.",
      bullets: [
        "Pure TypeScript scheduling engine (Vitest unit-tested) with deterministic off-day placement and plain-English decision logs",
        "Incremental constraint validation separating hard ERRORs (zero coverage, >6 consecutive days, over-assigned) from soft WARNINGs",
        "Zustand state store with localStorage persistence, 30-step Undo/Redo history, Command Palette, and ranked backup recommender",
      ],
      tech: [
        "React",
        "TypeScript",
        "Vite",
        "Zustand",
        "Vitest",
        "Vercel",
      ],
      repoUrl: "https://github.com/virajthukrul0404-stack/Datastraw-Project",
      liveUrl: "https://datastraw-ten.vercel.app",
      accentColor: "#0EA5E9",
      backdropGradient: "linear-gradient(135deg, #18181b 0%, #3f3f46 100%)",
      mockups: {
        desktop: null,
        mobilePrimary: null,
        mobileSecondary: null,
        isPlaceholder: true,
      },
    },
  ] satisfies ProjectItem[],

  skills: {
    eyebrow: "MY SKILLSET",
    headingRegular: "The Magic",
    headingItalic: "Behind",
    rows: [
      [
        { name: "Python", category: "programming" },
        { name: "C", category: "programming" },
        { name: "C++", category: "programming" },
        { name: "HTML", category: "frontend" },
        { name: "CSS", category: "frontend" },
        { name: "React", category: "frontend" },
        { name: "Next.js", category: "frontend" },
        { name: "Responsive Design", category: "frontend" },
      ],
      [
        { name: "Node.js", category: "backend" },
        { name: "Express.js", category: "backend" },
        { name: "FastAPI", category: "backend" },
        { name: "Prisma ORM", category: "backend" },
        { name: "PostgreSQL", category: "backend" },
        { name: "WebRTC", category: "backend" },
        { name: "Socket.io", category: "backend" },
        { name: "TURN Server", category: "backend" },
      ],
      [
        { name: "Docker", category: "tools" },
        { name: "Git", category: "tools" },
        { name: "GitHub", category: "tools" },
        { name: "Vercel", category: "tools" },
      ],
    ] satisfies SkillChip[][],
  },

  ribbons: [
    "FULL-STACK",
    "AI-DRIVEN",
    "REAL-TIME",
    "SCALABLE",
    "RESPONSIVE",
    "USER-FRIENDLY",
    "PRODUCTION-READY",
  ],

  quickGlance: {
    eyebrow: "A QUICK GLANCE",
    headingRegular: "Building the bridge between",
    headingItalic: "ideas and impact",
    paragraphs: [
      "Second-year Computer Engineering student passionate about building full-stack and AI-driven applications focused on solving real-world problems. Skilled in React, Next.js, FastAPI, Python, and modern web technologies, with a strong interest in software development and innovative product building.",
      "Recently achieved a Top 5 position out of 1,495+ teams nationwide at FixForward 2026 with Clario, earning incubation support from the Ratan Tata Innovation Hub while engineering low-latency WebRTC, Socket.io, TURN Server, and Prisma ORM systems.",
    ],
    photos: [
      {
        src: "/assets/portraits/portrait-1.jpg",
        alt: "Viraj Thukrul portrait",
        width: 960,
        height: 1280,
        isPlaceholder: false,
      },
      {
        src: "/assets/portraits/portrait-2.jpg",
        alt: "Viraj Thukrul portrait",
        width: 960,
        height: 1280,
        isPlaceholder: false,
      },
      {
        src: "/assets/portraits/portrait-3.jpg",
        alt: "Viraj Thukrul portrait",
        width: 912,
        height: 1621,
        isPlaceholder: false,
      },
      {
        src: "/assets/portraits/portrait-4.jpg",
        alt: "Viraj Thukrul portrait",
        width: 960,
        height: 1280,
        isPlaceholder: false,
      },
    ],
  },

  testimonials: {
    headingRegular: "The Voices",
    headingItalic: "Behind",
    subtitleItalic: "coming soon.",
  },

  curtains: {
    eyebrow: "BEHIND THE CURTAINS",
    headingRegular: "Decoding logic",
    headingItalic: "&& the lyrics",
    spotlightCard: {
      brand: "Open Source",
      headlineRegular: "Code, commits &",
      headlineItalic: "experiments.",
      footerText: "github.com/virajthukrul0404-stack",
      ctaLabel: "View GitHub",
      href: "https://github.com/virajthukrul0404-stack",
    },
    guestbookCard: {
      eyebrow: "VISITORS",
      headingRegular: "Leave your",
      headingItalic: "signature",
      subtitle: "Let me know you were here.",
      caption: "Sign the wall",
      buttonLabel: "Sign Guestbook",
      path: "/guestbook",
    },
    musicCard: {
      heading: "Last Played",
      nowPlayingHeading: "Now Playing",
      trackTitle: "Humraah",
      artist: "Sachet Tandon",
      album: "Malang",
      coverImage: "/images/humraah.webp",
      spotifyUrl: "https://open.spotify.com/search/Humraah%20Sachet%20Tandon%20Malang",
      isPlaceholder: false,
    },
  },

  cta: {
    headingTop: "Let's create",
    headingBottom: "something real.",
  },

  aboutPage: {
    heroTitle: "ABOUT ME",
    heroCaps: "GET TO KNOW MORE ABOUT",
    heroItalic: "who i am.",
    journeyEyebrow: "THE JOURNEY",
    journeyHeadingRegular: "Experience That",
    journeyHeadingItalic: "Drives Impact",
    timeline: [
      {
        id: "fixforward-2026",
        period: "2026",
        organization: "FixForward 2026 · Clario",
        location: "National-Level Ideathon",
        category: "Top 5 of 1,495+ Teams",
        role: "Full Stack & Real-Time Communication Developer",
        paragraphs: [
          "Built Clario as part of FixForward 2026, where the project ranked among the Top 5 out of 1,495+ teams nationwide and received incubation support from the Ratan Tata Innovation Hub.",
          "Managed backend infrastructure using Prisma ORM, designing scalable database schemas and optimizing data modeling for efficient application performance.",
          "Integrated WebRTC, Socket.io, and TURN Server for secure, low-latency real-time audio/video communication alongside live video calling and AI-powered session summaries.",
        ],
        tech: ["Next.js", "Prisma ORM", "WebRTC", "Socket.io", "TURN Server", "PostgreSQL"],
        certificateUrl:
          "https://drive.google.com/file/d/1rilHJPF1shCBMu0YdbdgB1MY4x7QTEP6/view?usp=sharing",
      },
      {
        id: "btech-sigce",
        period: "2025 – 2029",
        organization: "Smt. Indira Gandhi College of Engineering",
        location: "Ghansoli, Navi Mumbai",
        category: "Mumbai University · B.Tech",
        role: "Bachelor of Technology (Computer Engineering)",
        paragraphs: [
          "Second-year Computer Engineering student building full-stack and AI-driven applications focused on solving real-world problems.",
          "Built and shipped LegalEase AI (React + FastAPI) and the Campus Complaint System (Jakarta Servlet, JSP, MySQL, Render) alongside coursework.",
        ],
        tech: ["Python", "C", "C++", "React", "Next.js", "FastAPI", "Docker"],
      },
      {
        id: "hsc-somaiya",
        period: "06/2023 – 05/2024",
        organization: "K J Somaiya Jr. College of Science & Commerce",
        location: "Vidyavihar, Mumbai",
        category: "Higher Secondary Education",
        role: "Science & Commerce Foundation",
        paragraphs: [
          "Completed Higher Secondary Education in Mumbai before pursuing Computer Engineering at Mumbai University.",
        ],
        tech: ["Computer Science", "Mathematics", "Physics"],
      },
    ] satisfies TimelineEntry[],
    education: [
      {
        degree: "Bachelor of Technology (B.Tech)",
        institution: "Smt. Indira Gandhi College of Engineering, Mumbai University",
        period: "2025 – 2029",
        location: "Ghansoli, Navi Mumbai",
      },
      {
        degree: "Higher Secondary Education",
        institution: "K J Somaiya Jr. College of Science & Commerce",
        period: "06/2023 – 05/2024",
        location: "Vidyavihar, Mumbai",
      },
    ] satisfies EducationEntry[],
    certificationsSection: {
      eyebrow: "CERTIFICATIONS",
      headingRegular: "Verified",
      headingItalic: "Credentials",
    },
    certifications: [
      {
        id: "nptel-programming-in-java",
        title: "Programming in Java",
        badge: "Elite",
        issuer: "Indian Institute of Technology Kharagpur · NPTEL (SWAYAM)",
        period: "Jul – Oct 2026 · 12-Week Course",
        details:
          "Completed the 12-week NPTEL Programming in Java course offered by IIT Kharagpur via SWAYAM, earning Elite certification.",
        undersigned: "Prof. Haimanti Banerji · Coordinator, NPTEL, IIT Kharagpur",
        certificateUrl:
          "https://drive.google.com/file/d/1LhppU9TqFKpwsCL4hmsbh9z2vzMzfrh3/view?usp=sharing",
      },
      {
        id: "promptwars-virtual-2026",
        title: "PromptWars Virtual · Build with AI",
        badge: "Top 400 Leaderboard",
        issuer: "Google for Developers · Hack2Skill (H2S)",
        period: "11/08/2026 · Challenge 2",
        details:
          "Earned a definitive position within the Top 400 Leaderboard for Challenge 2 during PromptWars Virtual for creating functional, value-driven Generative AI applications.",
        undersigned: "Certificate ID: 2026H2S05PWVCHL2-AT00238",
        certificateUrl:
          "https://drive.google.com/file/d/1XwgcNx3zOyUkMcrh30eXQ0qGdERkaVsQ/view?usp=drive_link",
      },
      {
        id: "fixforward-2026-clario-cert",
        title: "FixForward 2026 — Top 5 Team (Clario)",
        badge: "Top 5 of 1,495+",
        issuer: "HYRUP · Ratan Tata Innovation Hub",
        period: "2026",
        details:
          "Recognized among the Top 5 out of 1,495+ teams nationwide with Clario and awarded incubation support from the Ratan Tata Innovation Hub.",
        certificateUrl:
          "https://drive.google.com/file/d/1rilHJPF1shCBMu0YdbdgB1MY4x7QTEP6/view?usp=sharing",
      },
      {
        id: "build-with-ai-mumbai-2026",
        title: "Build with AI Bootcamp, Mumbai",
        badge: "Google for Developers",
        issuer: "Google for Developers · Hack2Skill (H2S)",
        period: "04/06/2026",
        details:
          "Hands-on bootcamp demonstrating technical skills to build AI agents, architect workflows, and integrate generative AI into production-ready systems.",
        undersigned: "Certificate ID: 2026H2S04BWAIBMB-P00232",
        certificateUrl:
          "https://drive.google.com/file/d/19FH03iVEseP_wqzGXxhaq6BNb_1rGQCX/view?usp=drive_link",
      },
    ] satisfies CertificationEntry[],
    githubSection: {
      eyebrow: "MY CODE JOURNEY",
      headingRegular: "GitHub Activity",
      headingItalic: "&& Open Source",
    },
  },

  workPage: {
    heroTitle: "MY WORKS",
    heroCaps: "CRAFTING DIGITAL EXPERIENCES",
    heroItalic: "with passion & code.",
  },

  blogsPage: {
    heroTitle: "BLOGS",
    heroCaps: "THOUGHTS & ENGINEERING NOTES",
    heroItalic: "field notes & experiences.",
    posts: [
      {
        slug: "fixforward-2026-building-clario",
        title: "Top 5 at FixForward 2026 — Building Clario",
        date: "2026",
        readTime: "3 min read",
        category: "Ideathon & Architecture",
        excerpt:
          "How Clario ranked among the Top 5 out of 1,495 teams across India at FixForward 2026 by HYRUP and earned incubation support from the Ratan Tata Innovation Hub.",
        paragraphs: [
          "FixForward 2026 by HYRUP brought together 1,495 teams from across India — a national-level ideathon backed by institutions like IIM Jammu & Kashmir, NSUT, Amity Innovation Incubator, and VIT Chennai. Out of that competitive pool, Clario emerged among the Top 5 teams and earned incubation support from the Ratan Tata Innovation Hub.",
          "I primarily worked on the backend and real-time infrastructure — designing scalable backend services, integrating WebRTC signaling for peer-to-peer video calls, configuring TURN servers for reliable connectivity across networks, and structuring and optimizing the Prisma schema for efficient data handling.",
          "Building a real-time system under tight timelines meant solving challenges around latency, connection stability, and seamless user experience — especially during live video interactions. From idea to execution, Clario evolved into an end-to-end platform combining live video calling with AI-powered session summaries, built alongside Sara Wagh, Arnav Yadav, Aayush Patil, and Aditya Aher.",
        ],
        highlights: [
          "Top 5 out of 1,495 teams nationwide at FixForward 2026 (HYRUP)",
          "Incubation support from the Ratan Tata Innovation Hub",
          "WebRTC peer-to-peer video calling, TURN servers & Prisma ORM backend",
        ],
        tags: ["FixForward 2026", "WebRTC", "Prisma ORM", "System Design", "EdTech"],
        linkedinUrl:
          "https://www.linkedin.com/feed/update/urn:li:activity:7455903671990714368/",
        certificateUrl:
          "https://drive.google.com/file/d/1rilHJPF1shCBMu0YdbdgB1MY4x7QTEP6/view?usp=sharing",
        isPlaceholder: false,
      },
      {
        slug: "google-build-with-ai-bootcamp-mumbai",
        title: "Google's Build with AI Bootcamp in Mumbai",
        date: "2026",
        readTime: "2 min read",
        category: "Community & AI Agents",
        excerpt:
          "Key takeaways on AI agents, practical builder workflows, and connecting with the Google for Developers community in Mumbai.",
        paragraphs: [
          "Attended Google's Build with AI Bootcamp in Mumbai — a session centered on AI agents that stood out for being genuinely practical, relevant, and forward-looking.",
          "A major highlight was meeting speaker Akshay Tatikondalwar, whose clarity and approachable style made complex AI agent concepts easy to unpack and apply.",
          "Beyond the technical sessions, connecting with fellow builders and developers in the Mumbai tech community made showing up well worth it.",
        ],
        highlights: [
          "Focused deep-dive on building practical AI agents",
          "Interactive session with speaker Akshay Tatikondalwar",
          "Google for Developers / GDG Mumbai community networking",
        ],
        tags: ["Build with AI", "Google for Developers", "AI Agents", "Mumbai"],
        linkedinUrl:
          "https://www.linkedin.com/feed/update/urn:li:activity:7453342803255816192/",
        certificateUrl:
          "https://drive.google.com/file/d/19FH03iVEseP_wqzGXxhaq6BNb_1rGQCX/view?usp=drive_link",
        isPlaceholder: false,
      },
      {
        slug: "openai-codex-meetup-mumbai",
        title: "OpenAI Codex Meetup in Mumbai — From Building to Shipping",
        date: "2026",
        readTime: "2 min read",
        category: "Meetup & Developer Workflows",
        excerpt:
          "Reflections from the OpenAI Codex meetup in Mumbai on turning ideas into real, shipped products faster than ever before.",
        paragraphs: [
          "Attended the OpenAI Codex meetup in Mumbai alongside builders, developers, and creators actively shaping the future with AI — including Mustafa Yusuf. One takeaway stood out clearly: the focus is shifting from just building to actually shipping real, usable products.",
          "Got an up-close look at how tools like Codex transform engineering workflows, helping developers move from idea to implementation to deployment much faster than before while making development more accessible and creative.",
          "Had insightful conversations with Sankalp Pandey, Om Bhojane, Aarya Pandey, and Nishant Desai — walking away with fresh perspectives on my own projects and stronger momentum to build and ship.",
        ],
        highlights: [
          "Shifting mindset from building prototypes to shipping real products",
          "Faster idea → implementation → deployment workflows with Codex",
          "Discussions with Mumbai AI builders and creators",
        ],
        tags: ["OpenAI", "Codex", "AI", "Build in Public", "Mumbai"],
        isPlaceholder: false,
      },
    ] satisfies BlogPostPreview[],
  },

  usesPage: {
    heroTitle: "USES",
    heroCaps: "SOFTWARE, STACK & WORKFLOW",
    heroItalic: "tools i build with.",
    items: [
      {
        category: "Frontend",
        name: "React, Next.js & Vite",
        description: "Core frontend stack for full-stack web apps and interactive interfaces.",
        isPlaceholder: false,
      },
      {
        category: "Backend & Data",
        name: "FastAPI, Node.js, Express.js & Prisma ORM",
        description: "APIs, schema modeling with PostgreSQL, and real-time servers with Socket.io & WebRTC.",
        isPlaceholder: false,
      },
      {
        category: "DevOps & Deployment",
        name: "Docker, Git, GitHub, Vercel & Render",
        description: "Version control, containerized workflows, and production deployments.",
        isPlaceholder: false,
      },
      {
        category: "Hardware / Gear",
        name: "[PLACEHOLDER] Laptop, Monitor & Peripherals",
        description: "Update with your actual hardware setup.",
        isPlaceholder: true,
      },
    ] satisfies UsesItem[],
  },

  footer: {
    signature: "Viraj Thukrul",
    bio: "Second-year Computer Engineering student in Mumbai building full-stack, real-time, and AI-driven web products that solve real-world problems.",
    copyright: "© 2026 VIRAJ THUKRUL. ALL RIGHTS RESERVED.",
    columns: [
      {
        heading: "General",
        links: [
          { label: "Home", path: "/" },
          { label: "Blogs", path: "/blogs" },
          { label: "Guestbook", path: "/guestbook" },
          { label: "Uses", path: "/uses" },
        ],
      },
      {
        heading: "About",
        links: [
          { label: "About Me", path: "/about" },
          { label: "Projects", path: "/projects" },
          { label: "Contact", path: "/contact" },
        ],
      },
      {
        heading: "Projects",
        links: [
          { label: "Clario", path: "https://clario-blond.vercel.app", external: true },
          {
            label: "LegalEase AI",
            path: "https://legal-ease-founders.vercel.app/",
            external: true,
          },
          {
            label: "Campus Complaint System",
            path: "https://github.com/virajthukrul0404-stack/college-complaint-system",
            external: true,
          },
          {
            label: "Datastraw · COVRD",
            path: "https://datastraw-ten.vercel.app",
            external: true,
          },
        ],
      },
      {
        heading: "Connect",
        links: [
          {
            label: "LinkedIn",
            path: "https://linkedin.com/in/virajthukrul",
            external: true,
          },
          {
            label: "GitHub",
            path: "https://github.com/virajthukrul0404-stack",
            external: true,
          },
          {
            label: "Instagram",
            path: "https://www.instagram.com/thk.viraj?evlk=ZDNlZDc0MzIxNw==",
            external: true,
          },
          {
            label: "X (@viraj_thuk64094)",
            path: "https://x.com/viraj_thuk64094",
            external: true,
          },
          {
            label: "Email",
            path: "mailto:virajthukrul0404@gmail.com",
            external: true,
          },
          {
            label: "+91 8767797581",
            path: "tel:+918767797581",
            external: true,
          },
        ],
      },
      {
        heading: "Legal",
        links: [
          { label: "Privacy Policy", path: "/privacy" },
          { label: "Terms & Conditions", path: "/terms" },
        ],
      },
    ],
  },
} as const;
