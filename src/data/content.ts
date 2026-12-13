export interface SocialLink {
  label: string;
  href: string;
  icon: "github" | "linkedin" | "mail" | "phone" | "globe";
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
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  location: string;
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
  excerpt: string;
  tags: string[];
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
    showPhone: false, // Stored behind showPhone = false (off by default per user instructions)
    existingPortfolioUrl: "https://viraj-dev-portfolio.vercel.app",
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
      copyPrompt: "TAP TO COPY EMAIL",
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
      liveUrl: null, // Deployed on Render per resume; exact URL needed in MISSING.md
      accentColor: "#B91C1C",
      backdropGradient: "linear-gradient(135deg, #7f1d1d 0%, #b91c1c 100%)",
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
        src: null as string | null,
        alt: "Portrait placeholder 1 — Viraj Thukrul",
        isPlaceholder: true,
      },
      {
        src: null as string | null,
        alt: "Portrait placeholder 2 — Viraj Thukrul",
        isPlaceholder: true,
      },
      {
        src: null as string | null,
        alt: "Portrait placeholder 3 — Viraj Thukrul",
        isPlaceholder: true,
      },
    ],
  },

  testimonials: {
    headingRegular: "The Voices",
    headingItalic: "Behind",
    items: [
      {
        id: "placeholder-1",
        name: "PLACEHOLDER · Collaborator",
        role: "TEAMMATE / PEER ENGINEER (PLACEHOLDER)",
        quote:
          "\"[PLACEHOLDER QUOTE] Replace with real collaborator feedback on Viraj's full-stack and WebRTC engineering work.\"",
        avatarUrl: null,
        isPlaceholder: true,
      },
      {
        id: "placeholder-2",
        name: "PLACEHOLDER · Mentor",
        role: "HACKATHON MENTOR (PLACEHOLDER)",
        quote:
          "\"[PLACEHOLDER QUOTE] Replace with real mentor feedback from FixForward 2026 or Ratan Tata Innovation Hub.\"",
        avatarUrl: null,
        isPlaceholder: true,
      },
      {
        id: "placeholder-3",
        name: "PLACEHOLDER · Reviewer",
        role: "PROJECT REVIEWER (PLACEHOLDER)",
        quote:
          "\"[PLACEHOLDER QUOTE] Replace with real feedback on LegalEase AI or Campus Complaint System.\"",
        avatarUrl: null,
        isPlaceholder: true,
      },
      {
        id: "placeholder-4",
        name: "PLACEHOLDER · Peer",
        role: "COMPUTER ENGINEERING PEER (PLACEHOLDER)",
        quote:
          "\"[PLACEHOLDER QUOTE] Replace with genuine testimonial from a teammate or classmate.\"",
        avatarUrl: null,
        isPlaceholder: true,
      },
    ] satisfies TestimonialItem[],
  },

  curtains: {
    eyebrow: "BEHIND THE CURTAINS",
    headingRegular: "Decoding logic",
    headingItalic: "&& the lyrics",
    spotlightCard: {
      brand: "Clario",
      headlineRegular: "Live sessions &",
      headlineItalic: "AI summaries.",
      footerText: "clario-blond.vercel.app",
      ctaLabel: "Explore",
      href: "https://clario-blond.vercel.app",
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
      trackTitle: "Placeholder Track",
      artist: "Placeholder Artist",
      album: "Update in content.ts",
      coverImage: null as string | null,
      isPlaceholder: true,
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
    heroItalic: "coming soon.",
    posts: [
      {
        slug: "building-clario-webrtc",
        title: "[PLACEHOLDER] Engineering Low-Latency Video Rooms with WebRTC & TURN",
        date: "2026",
        readTime: "Draft",
        excerpt:
          "Placeholder engineering note — replace with your own write-up on building Clario for FixForward 2026.",
        tags: ["WebRTC", "Socket.io", "Prisma"],
        isPlaceholder: true,
      },
      {
        slug: "legalease-ai-compliance",
        title: "[PLACEHOLDER] Turning Startup Ideas into Compliance Reports with FastAPI",
        date: "2026",
        readTime: "Draft",
        excerpt:
          "Placeholder engineering note — replace with your own article on LegalEase AI.",
        tags: ["React", "FastAPI", "AI"],
        isPlaceholder: true,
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
            label: "Email",
            path: "mailto:virajthukrul0404@gmail.com",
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
